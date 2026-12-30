# DynoTable for VS Code

Write SQL, PartiQL and OpenSearch queries in VS Code. The [DynoTable](https://dynotable.com)
desktop app provides completion and other language features and runs your queries.

![DynoTable for VS Code: a SQL JOIN across a DynamoDB table and an OpenSearch index](media/screenshot.png)

- Get completions from your table schemas and index mappings.
- Check diagnostics, apply quick fixes, inspect query plans above statements, and see details on
  hover. You can format queries and rename table aliases.
- Click **Run** to see a statement's rows in the results panel.
- Browse the tables and indices in your DynoTable profile in the explorer.
- **Open in DynoTable** opens the app at the statement's table or index.

Full guide: [dynotable.com/docs/editors](https://dynotable.com/docs/editors).

This repository also holds [`dynotable-cli`](#command-line-dynotable-cli), a command line tool for AI
agents, the [Claude Code plugin](#claude-code-plugin), and the
[`dynotable-lsp`](#other-editors-dynotable-lsp) bridge for Neovim and other editors.

## Examples

A SQL JOIN, in `orders.dynotable.sql`:

```sql
SELECT o.orderId, o.status, c.country FROM "orders" o JOIN "customers" c ON o.customerId = c.customerId
```

A DynamoDB PartiQL query, in `orders.partiql`:

```sql
SELECT * FROM "orders" WHERE customerId = 'CUST010'
```

An OpenSearch query DSL search, in `orders.opensearch`. The first line names the index:

```
// dynotable: index=orders
{"query": {"match": {"status": "shipped"}}}
```

## Requirements

- The DynoTable desktop app, version 1.19.0 or later, installed on the same computer as VS Code. For
  a project in a container or on an SSH host, see [Remote projects](#remote-projects).
- The Editor integration switched on in the app. **It is off by default.**
- VS Code 1.91 or later, in a trusted workspace.

### Switch on the Editor integration

1. Open DynoTable.
2. Go to **Settings → Editor integration**.
3. Switch on **Editor integration**.

After setup, the extension starts DynoTable when it needs the app.

## Query files

| File              | Language                                 |
| ----------------- | ---------------------------------------- |
| `*.dtsql`         | DynoTable SQL (tables and indices)       |
| `*.dynotable.sql` | DynoTable SQL (tables and indices)       |
| `*.partiql`       | DynamoDB PartiQL                         |
| `*.opensearch`    | One OpenSearch query: JSON DSL or Lucene |

A `*.dtsql` file always attaches. **DynoTable: New Query** creates one. DynoTable does not attach
to other `.sql` files. To attach one, open it and run **DynoTable: Attach SQL File**. The command
adds the file to the `dynotable.sqlFiles` setting of its workspace folder. Each folder's own
`dynotable.sqlFiles` decides which of its `.sql` files attach. In a window with no folder, name the
file `*.dtsql` or `*.dynotable.sql`. In a window with folders, a `.sql` file outside them does not
attach.

An OpenSearch query names its index on its first line:

```
// dynotable: index=orders
{"query": {"match": {"status": "shipped"}}}
```

When two OpenSearch targets have an index with the same name, add `target=<target name>`. Also add
it when DynoTable could not list the indices of all targets. **Pick Index** and the explorer's New
Query do this for you. A target name that contains a space cannot be written there.

## Use it

- **New query.** Run **DynoTable: New Query** and choose SQL, PartiQL or OpenSearch. In the
  explorer, click a table or an index, or its New Query button, to open a query for it. Save writes
  the query to the first folder of your workspace, or to your home directory when no folder is open.
  In a remote window, open a folder first.
- Click the **Run** lens above a statement, press Cmd+Enter (Ctrl+Enter on Windows and Linux), or
  run **DynoTable: Run**. The command runs your selection if you have one. Otherwise, it runs
  the statement at the cursor or the whole file. In an OpenSearch file, it runs the selection
  or the whole file.
- **Results.** One panel shows the rows of the last run in a grid. It shows the total only when
  DynoTable knows it. A run returns up to 500 rows. Click a header to sort. Press Cmd+F (Ctrl+F) to
  find: the cells that match are highlighted, and **Filter rows** hides the other rows. The filter
  icon in a header filters the column by its values. Drag a header edge to resize a column, or drag
  a header to move it. Click, Shift-click or Cmd-click (Ctrl-click) to select cells. Cmd+C (Ctrl+C)
  copies them as tab-separated text. Right-click a cell to copy the selection as CSV, JSON or
  Markdown, or to open **Record View**. Right-click a header to sort, pin or hide its column.
  Double-click a cell to see its full value. When you select two or more rows, the line under the
  grid shows the count, sum, average, minimum and maximum of the selected cells in the focused
  cell's column. **Copy CSV** and **Copy JSON** copy all rows. **Export…** asks for CSV, JSON or
  Markdown and saves all rows to a file. **Cancel** stops the run. Closing the panel also stops it.
  You can run one statement at a time.
- **Open in DynoTable.** Click the **Open in DynoTable** lens, or press Cmd+Shift+Enter
  (Ctrl+Shift+Enter) with the cursor in the statement. SQL and PartiQL only.
- Open the explorer with the DynoTable icon in the activity bar. It shows your DynamoDB tables
  and the indices for each OpenSearch target. **Refresh** reads the lists again.
- In an OpenSearch query, run **DynoTable: Pick Index** to write the index line.
- In an OpenSearch JSON query, use **Validate against the index** to check the query without
  running it.
- For a PartiQL write, use **Stage in DynoTable** to open the statement's table in the app.
  The editor keeps the statement open and does not execute it.
- Run **DynoTable: Open Documentation** to open the full guide.

## Profiles

A connection uses one DynoTable profile.

- When DynoTable has one profile, the extension uses it.
- When it has more, run **DynoTable: Select Profile**. While no profile is selected, a click on the
  status bar also offers it. VS Code keeps your choice for this workspace. When you reopen a local
  project in a container, VS Code sees a new workspace: select the profile again there, one time.

The status bar shows the profile you selected. If the connection drops, click the status bar for
help or run **DynoTable: Reconnect**.

## DynoTable runs in the background

When DynoTable is not running, the extension starts it with no window. The app then keeps running
after you close VS Code, and the next VS Code window uses it again.

- **Get a window back:** open DynoTable as usual (Dock, Start menu or app launcher), or click
  **Open DynoTable** in a DynoTable message.
- Some actions need an app window: signing in to DynoTable, an expired AWS sign-in, and **Open in
  DynoTable** on a profile with no open window.
- **macOS:** a permission prompt from DynoTable can name Visual Studio Code. This is because VS Code
  started the app.
- **Linux:** the extension cannot read the app version before it starts the app. An app that is too
  old opens a window one time. An AppImage install needs `dynotable.appPath`. When the deb and the
  snap are both installed, the extension uses the deb.
- If you updated DynoTable but did not restart it, the old app can open a window one time. Restart
  DynoTable.

## Free and paid

The extension is free. What runs depends on your DynoTable licence, as in the app:

- **Free (signed in):** completion, diagnostics, PartiQL `SELECT`, and OpenSearch queries.
- **Trial or paid:** running SQL statements, as in the SQL Workbench. This includes SQL that
  reads an OpenSearch index and a JOIN across DynamoDB and OpenSearch.
- Sign in to DynoTable to use the extension.

See [Activation](https://dynotable.com/docs/activation) for the licence states.

## Settings

| Setting                 | Default                  | Description                                                                         |
| ----------------------- | ------------------------ | ----------------------------------------------------------------------------------- |
| `dynotable.sqlFiles`    | `["**/*.dynotable.sql"]` | Glob patterns of the `.sql` files that DynoTable serves.                            |
| `dynotable.appPath`     | empty                    | The path of the DynoTable app. Set it when the app is not in its standard location. |
| `dynotable.userDataDir` | empty                    | The app's user data directory. When set, the extension does not start the app.      |

VS Code reads `dynotable.appPath` and `dynotable.userDataDir` only from the user settings on your
computer. They apply to all VS Code profiles and do not sync to other computers.

## Privacy

The extension connects only to the DynoTable app on your computer (`127.0.0.1`). It reads the
connection token from the app's port file and does not store it.

## Platforms

Tested on macOS. On Linux, only remote projects are tested, on Ubuntu 26.04 (x64). There, starting
DynoTable from VS Code and **Open in DynoTable** are not verified yet. Windows is not verified yet. A
Flatpak install of VS Code is not supported.

### Remote projects

The extension serves the files of a remote project when VS Code and DynoTable run on the same
computer. This needs version 0.4.0 or later of the extension. Do not install DynoTable in the
container or on the SSH host.

| Remote project                                | Status                                                                  |
| --------------------------------------------- | ----------------------------------------------------------------------- |
| Dev Containers                                | Tested with VS Code on Linux. Not verified on macOS and Windows.        |
| SSH                                           | Tested with VS Code on Linux, to a Linux host. Others are not verified. |
| WSL                                           | Should work. Not verified.                                              |
| Codespaces in desktop VS Code, Remote Tunnels | Not verified.                                                           |
| Codespaces in a browser                       | Not supported.                                                          |

- Install the extension on your computer. If only `devcontainer.json` lists it, VS Code installs it in
  the container and disables it there. Then open the Extensions view and click **Install Locally**.
- With a folder open, Export and Save write the file to the remote project.
- OpenSearch files in a remote project are not verified yet.

## Command line: dynotable-cli

`dynotable-cli` reads DynamoDB and OpenSearch through the DynoTable app. It is for AI agents, such
as Claude Code, Codex and Cursor, and for scripts. It only reads, and its output is JSON.

### Requirements

- The DynoTable desktop app, version 1.20.0 or later, on the same computer.
- The Editor integration switched on in the app (see
  [Switch on the Editor integration](#switch-on-the-editor-integration)).
- One or more profiles **available to agents**. In DynoTable, switch on **Available to agents** for
  each profile that agents can read. `dynotable-cli` cannot see the other profiles.

Apps older than 1.20.0 ignore agent sessions. `dynotable-cli` returns `update-app` after the older
app answers `initialize` and signs in to the named profile. The agent receives no data.

### Install

- **npm:** `npm install -g dynotable-cli`. This also installs `dynotable-lsp`.
- **GitHub Releases:** download `dynotable-cli-<version>-<os>-<arch>.tar.gz` from
  [Releases](https://github.com/dynotable/vscode-dynotable/releases). Extract it with
  `tar -xzf <file>`, and put `dynotable-cli` and `dynotable-lsp` on your `PATH`.
- **Windows:** use the Releases archive and put the folder that holds `dynotable-cli.exe` on your
  `PATH`. The Claude Code plugin cannot start the command that npm installs on Windows.

Binaries are available for macOS on Apple silicon and Intel, Linux x64 and Windows x64. The Apple
silicon binary is tested on each build, and the Linux x64 binary was run in a container. The Intel
binary was run only under Rosetta on Apple silicon. The Windows binary has not been run yet.

### Commands

```sh
dynotable-cli profiles                  # the profiles available to agents
dynotable-cli tables --profile dev      # the DynamoDB tables of a profile
dynotable-cli indices --profile dev     # the OpenSearch indices of a profile
dynotable-cli run orders.dtsql          # run the statement in a file
dynotable-cli run -e "SELECT * FROM \"orders\" WHERE customerId = 'C1'" --lang partiql
printf '// dynotable: index=orders\n{"query": {"match_all": {}}}' | dynotable-cli run - --lang opensearch
dynotable-cli lsp --no-launch           # the stdio language server bridge for Claude Code
```

- `run` reads one input: a file, stdin (`-`), or the text after `-e`. Give **one statement per
  input**.
- A file must end in `.dtsql`, `.dynotable.sql`, `.partiql` or `.opensearch`. The file name gives
  the language. The CLI refuses all other files.
- Stdin and `-e` need `--lang sql`, `--lang partiql` or `--lang opensearch`.
- `--row-cap <n>` sets the most rows that `run` returns. The default is 500, and the maximum is 1000. `truncated: true` in the result means that more rows exist.
- Writes do not run. A PartiQL write fails with `stage-in-app`. Stage writes in DynoTable.
- `dynotable-cli --help` shows all options.

When DynoTable is not running, `dynotable-cli` starts it with no window. The app keeps running
after the command ends. `--no-launch` stops this: the command then fails with `launcher-off`.

### Profiles and `.dynotable.json`

A command uses the first profile it finds:

1. `--profile <id or slug>`.
2. The `profile` key of `.dynotable.json` in the current directory.
3. The only profile available to agents, when there is exactly one.

```json
{"profile": "dev"}
```

`dynotable-cli` reads only the `profile` key. A `.dynotable.json` that is not valid fails with
`usage`. A profile that is not found and a profile that is not
available to agents both fail with `profile-not-exposed`.

### Output and exit codes

Stdout holds one JSON document: DynoTable's answer to the request, as the protocol defines it
(see [PROTOCOL.md](PROTOCOL.md)). `profiles` prints the array of `dynotable/listProfiles`, `tables`
and `indices` print the answer of `dynotable/listTables` and `dynotable/listIndices`, and `run`
prints the result of `dynotable.runStatement`. On failure, stderr holds one JSON line:

```json
{
  "code": "profile-not-exposed",
  "message": "The profile is not found, or it is not available to agents. Make the profile available to agents in DynoTable."
}
```

`detail`, when present, gives more data, such as the text that DynoTable sent.

| Exit code | Meaning                                            |
| --------- | -------------------------------------------------- |
| `0`       | Success.                                           |
| `1`       | Failure. Read `code` on stderr.                    |
| `2`       | The command line is not valid (`code` is `usage`). |
| `130`     | Interrupted with Ctrl+C. Stdout is empty.          |

| `code`                            | What to do                                                    |
| --------------------------------- | ------------------------------------------------------------- |
| `profile-not-exposed`             | Make the profile available to agents in DynoTable.            |
| `profile-required`                | Give `--profile`. `dynotable-cli profiles` lists the choices. |
| `stage-in-app`                    | The CLI only reads. Make writes in DynoTable.                 |
| `reauth-required`, `signed-out`   | Open DynoTable and sign in.                                   |
| `launcher-off`, `integration-off` | Start DynoTable, or switch on the Editor integration.         |
| `agent-refused`                   | The request is not available to agents. Do it in DynoTable.   |
| `update-app`                      | Update DynoTable.                                             |
| `listing-failed`                  | The listing is not complete. Stdout holds the rows it read.   |

Every other `code` comes with a `message` that tells what to do.

### Audit log

Each `tables`, `indices` and `run` request adds an entry to the profile's audit log in DynoTable.
The entry contains the statement. Returned rows stay out of the audit log. If DynoTable cannot
write the entry, the request fails and returns no data. `profiles` adds no entry.

`dynotable-cli lsp` logs the same requests. Completion, diagnostics and code actions return
table, index and field names. They return no stored values and add no audit entries.

### Environment variables

| Variable                  | Use                                                                         |
| ------------------------- | --------------------------------------------------------------------------- |
| `DYNOTABLE_APP_PATH`      | The path of the DynoTable app, when it is not in its standard location.     |
| `DYNOTABLE_USER_DATA_DIR` | The app's user data directory. When set, `dynotable-cli` does not start it. |

### Claude Code permissions

`dynotable-cli` always opens an agent session: every command, `dynotable-cli lsp` included. An
agent that can run only `dynotable-cli` can read only the profiles available to agents. A process
that can run any command as you can also read DynoTable's files, so do not give an agent more than
`dynotable-cli`. Never allow an agent `dynotable-lsp`: `dynotable-lsp run --zed` runs a statement
in an editor session, on any profile, also one that is not available to agents, and writes no
audit row. Add this rule to your Claude Code settings:

```json
{
  "permissions": {
    "allow": ["Bash(dynotable-cli:*)"],
    "deny": [
      "Bash(dynotable-lsp:*)",
      "Read(~/Library/Application Support/DynoTable/**)",
      "Read(~/.config/DynoTable/**)",
      "Read(~/snap/dynotable/**)",
      "Read(~/AppData/Roaming/DynoTable/**)"
    ]
  }
}
```

The `Read` paths are the DynoTable user data directories on macOS, Linux (deb and snap) and Windows.
Keep the ones for your platform.

## Claude Code plugin

The plugin gives Claude Code a `dynotable` skill that uses `dynotable-cli`. It also gives
diagnostics and hover in `.dtsql`, `.partiql` and `.opensearch` files. It does not map `.sql` files.

1. Install `dynotable-cli` (see [Install](#install)).
2. In Claude Code, add the marketplace and install the plugin:

   ```
   /plugin marketplace add dynotable/claude-plugins
   /plugin install dynotable@dynotable
   ```

   From a shell: `claude plugin marketplace add dynotable/claude-plugins`, then
   `claude plugin install dynotable@dynotable`.

The plugin's language server does not start DynoTable. When DynoTable is not running, the server
waits up to 20 s for the app, and then stops. When you quit DynoTable, the server stops. It does not
start the app again with no window.

**Known limitation (unverified).** Claude Code restarts a stopped server at most twice in a session
(`maxRestarts: 2`). Each quit or update of DynoTable, and each 20 s wait that ends with no app, can
use one restart. When DynoTable stays closed for more than about 40 s, the plugin's diagnostics may
stop for the rest of the Claude Code session. Start a new Claude Code session to get them back.

## Other editors: dynotable-lsp

`dynotable-lsp` connects editors to DynoTable through the Language Server Protocol over stdio.
It requires DynoTable 1.20.0 or later with Editor integration on. It is the same program as
`dynotable-cli` and opens an editor session with access to every profile. Editor sessions do not
add audit entries. If the app is closed, the bridge starts it in the background. Use the bridge
only with editors.

- The language server bridge takes `--profile <id or slug>` and `--no-launch`.
- With no `--profile`, it uses the `profile` of the editor's `initializationOptions`, then
  `.dynotable.json` in the workspace root.
- The editor must send the language ids `sql`, `partiql` and `opensearch`.

`dynotable-lsp run --zed` runs one statement and prints its rows as a table. The Zed client's Run
task uses it. It reads the file from `ZED_FILE` and the line from `ZED_ROW`, and runs the statement
on that line. It takes no flag. It uses the `profile` of `.dynotable.json` in the current directory,
else the only profile. It prints plain text and opens an editor session.
On failure, stderr holds one plain sentence. Exit 0 on success, 1 on a failure, 2 on a bad command
line, a bad `ZED_FILE` or a bad `.dynotable.json`, and 130 on Ctrl+C. On a terminal, the table has a
bold header and dim borders. Set `NO_COLOR` to turn colour off. Wide characters, for example CJK,
can misalign the table.

Zed and Sublime Text have their own clients. Each one uses `dynotable-lsp` from your `PATH`, or
installs `dynotable-cli` from npm. Both clients run statements: Sublime Text shows the rows in a
panel, and Zed prints them as a table in its terminal panel. Zed's Run needs `dynotable-cli` 0.1.2
or later. Both clients are pending store review.

- **Zed:** `dynotable/zed-dynotable`, for DynoTable SQL and PartiQL files.
- **Sublime Text 4:** `dynotable/LSP-dynotable`, for DynoTable SQL, PartiQL and OpenSearch files.
  It needs the LSP package.

Neovim 0.10 or later:

```lua
vim.filetype.add({
  extension = { dtsql = 'sql', partiql = 'partiql', opensearch = 'opensearch' },
})

vim.api.nvim_create_autocmd('FileType', {
  pattern = { 'sql', 'partiql', 'opensearch' },
  callback = function(args)
    local name = vim.api.nvim_buf_get_name(args.buf)
    -- Serve only DynoTable's own SQL files, not every .sql file.
    if vim.bo[args.buf].filetype == 'sql'
      and not (name:match('%.dtsql$') or name:match('%.dynotable%.sql$')) then
      return
    end
    vim.lsp.start({
      name = 'dynotable',
      cmd = { 'dynotable-lsp' },
      root_dir = vim.fs.root(args.buf, { '.dynotable.json', '.git' }),
    }, { bufnr = args.buf })
  end,
})
```

## For client authors

[PROTOCOL.md](PROTOCOL.md) describes the wire protocol of the DynoTable language server.
[CONTRIBUTING.md](CONTRIBUTING.md) tells how to build and test this extension.

## License

[MIT](LICENSE)
