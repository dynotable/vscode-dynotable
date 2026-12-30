import {strict as assert} from 'node:assert';
import {after, before, describe, it} from 'mocha';
import * as vscode from 'vscode';
import {api, fakeServer, MemoryFiles, quickPicks, saveDialogs, toasts, waitFor} from './harness';

/** The launcher opens this file's window on a workspace file with the `other-remote` folder only. */
describe('remote files', () => {
  const fake = fakeServer();
  /** The scheme of the files in Dev Containers, SSH and WSL windows. */
  const remote = new MemoryFiles('vscode-remote');
  const unsupported = new MemoryFiles('other-remote');

  before(async () => {
    // The folder comes before the server: no session with an earlier selector receives a file.
    const changed = new Promise((resolve) => vscode.workspace.onDidChangeWorkspaceFolders(resolve));
    assert.ok(vscode.workspace.updateWorkspaceFolders(1, 0, {uri: remote.uri('/p')}));
    await changed;
    await fake.start();
  });
  after(() => fake.stop());

  const opened = (uri: vscode.Uri) =>
    waitFor(`didOpen of ${uri.path}`, () => fake.opened(uri.toString()));

  /** didOpen goes out in open order: a match for `uri` arrives before the one for `later`. */
  async function assertNotAttached(uri: vscode.Uri): Promise<void> {
    const document = await vscode.workspace.openTextDocument(uri);
    assert.equal(document.languageId, 'sql');
    const later = remote.write(`${uri.path}.dtsql`, 'SELECT 1');
    await vscode.workspace.openTextDocument(later);
    await opened(later);
    assert.ok(!fake.opened(uri.toString()), `${uri} attached`);
  }

  it('.partiql and .dtsql files get didOpen', async () => {
    for (const name of ['query.partiql', 'query.dtsql']) {
      const uri = remote.write(`/p/${name}`, 'SELECT 1');
      await vscode.workspace.openTextDocument(uri);
      await opened(uri);
    }
  });

  it('a .sql file attaches only after Attach SQL File, which writes the remote folder settings', async () => {
    const uri = remote.write('/p/db/report.sql', 'SELECT 1');
    await assertNotAttached(uri);

    await vscode.window.showTextDocument(uri);
    await vscode.commands.executeCommand('dynotable.attachSqlFile');
    const settings = JSON.parse(remote.read('/p/.vscode/settings.json'));
    assert.deepEqual(settings['dynotable.sqlFiles'], ['**/*.dynotable.sql', 'db/report.sql']);
    await opened(uri);
  });

  // `.partiql` and `.dtsql` do not attach there, so the folder's `sqlFiles` must not either.
  it('a *.dynotable.sql file in a folder on another scheme does not attach', async () => {
    const uri = unsupported.write('/p/query.dynotable.sql', 'SELECT 1');
    assert.equal(vscode.workspace.getWorkspaceFolder(uri)?.uri.scheme, 'other-remote');
    await assertNotAttached(uri);

    await vscode.window.showTextDocument(uri);
    toasts.length = 0;
    await vscode.commands.executeCommand('dynotable.attachSqlFile');
    assert.deepEqual(toasts, [
      {kind: 'information', message: 'Open a SQL file to attach it to DynoTable.'}
    ]);
    assert.equal(unsupported.read('/p/.vscode/settings.json'), '');
  });

  // Not saved here: only a real remote window saves an untitled document to the remote computer.
  it('New Query gets a free name in the remote folder', async () => {
    remote.write('/p/Query-1.dtsql', 'SELECT 1');
    quickPicks.answer = 'SQL';
    await vscode.commands.executeCommand('dynotable.newQuery');
    const uri = vscode.window.activeTextEditor?.document.uri;
    assert.equal(
      uri?.toString(),
      remote.uri('/p/Query-2.dtsql').with({scheme: 'untitled'}).toString()
    );
  });

  // A local path would put the rows on the wrong computer.
  it('Export writes to the remote computer', async () => {
    await vscode.window.showTextDocument(remote.write('/p/export.dtsql', 'SELECT 1'));
    await vscode.commands.executeCommand('dynotable.run');
    const {panel} = await api();
    const view = panel.view();
    assert.equal(view.kind, 'result');
    toasts.length = 0;
    quickPicks.answer = 'CSV';
    saveDialogs.answer = remote.uri('/p/rows.csv');
    await panel.receive({type: 'export', resultId: view.resultId});
    assert.deepEqual(toasts, []);
    assert.match(remote.read('/p/rows.csv'), /ORD2024056001/);
  });
});
