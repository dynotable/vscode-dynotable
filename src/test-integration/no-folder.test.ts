import {strict as assert} from 'node:assert';
import {writeFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {after, before, describe, it} from 'mocha';
import * as vscode from 'vscode';
import {fakeServer, harnessEnv, MemoryFiles, quickPicks, waitFor} from './harness';

// The launcher opens this file's window with no folder.
describe('no folder', () => {
  const fake = fakeServer();
  before(() => fake.start());
  after(() => fake.stop());

  it('a *.dynotable.sql file gets didOpen', async () => {
    const path = join(harnessEnv('DYNOTABLE_HARNESS_DIR'), 'query.dynotable.sql');
    writeFileSync(path, 'SELECT * FROM "orders"');
    const document = await vscode.workspace.openTextDocument(vscode.Uri.file(path));
    await waitFor('didOpen', () => fake.opened(document.uri.toString()));
  });

  it('a *.dynotable.sql file of a remote computer gets didOpen', async () => {
    const uri = new MemoryFiles('vscode-remote').write('/p/query.dynotable.sql', 'SELECT 1');
    await vscode.workspace.openTextDocument(uri);
    await waitFor('didOpen', () => fake.opened(uri.toString()));
  });

  // Not saved here: on a developer's computer, this is their own home directory.
  it('New query gets a path in the home directory, not in the root of the disk', async () => {
    quickPicks.answer = 'SQL';
    await vscode.commands.executeCommand('dynotable.newQuery');
    const path = vscode.window.activeTextEditor?.document.uri.path ?? '';
    assert.equal(path.slice(0, path.lastIndexOf('/')), vscode.Uri.file(homedir()).path);
  });
});
