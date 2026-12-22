# Playdate MCP

Give a coding agent access to the local Playdate build, simulator and test tools.

Playdate MCP is a [Model Context Protocol](https://modelcontextprotocol.io/) (MCP) server. Configure it in VS Code or Claude Desktop, and a coding agent can compile a Playdate game with `pdc`, inspect structured build errors and launch the Playdate Simulator. It can also run desktop Lua unit tests without starting the simulator.

The server runs on your machine over stdio and calls your local [Playdate SDK](https://play.date/dev/). It is not a hosted service, and it does not include the SDK or the simulator.

Read the [case study](https://www.jnyeholt.dev/projects/playdate-mcp/) for background.

## Tools

Every input is optional. Paths default to the server's working directory, which depends on your MCP client, so ask the agent to pass absolute paths.

| Tool               | Inputs                   | What it does                                                                                                                 | Returns                                                                  |
| ------------------ | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `build_game`       | `projectPath`, `sdkPath` | Compiles `<projectPath>/src` with `pdc` into `<projectPath>/build/game.pdx`.                                                 | `success`, compiler `output`, `pdxPath`                                  |
| `get_build_errors` | `projectPath`, `sdkPath` | Runs the same build and parses compiler lines in the form `file.lua:line: message`.                                          | `errors` with `file`, `line`, `message` and `severity`, plus `rawOutput` |
| `run_simulator`    | `pdxPath`, `sdkPath`     | Opens a `.pdx` bundle in the Playdate Simulator and returns without waiting for it to close. Defaults to `build/game.pdx`.   | `launched`, `simulatorPath`, `pdxPath` or `error`                        |
| `run_lua_tests`    | `testDir`, `testFile`    | Runs each `*_test.lua` file in `tests/`, or one file, with the `lua` interpreter. A file passes when it exits with status 0. | `passed`, `failed`, `output`                                             |
| `read_pdxinfo`     | `projectPath`            | Reads and parses the `pdxinfo` file in the project root.                                                                     | Key-value metadata or `error`                                            |

`get_build_errors` marks an error as a warning when its message contains "warning". Lines in another format appear only in `rawOutput`.

## Requirements

- Node.js 24 or later. Development uses the line in `.nvmrc`.
- Git, to clone this repository
- The [Playdate SDK](https://play.date/dev/)
- `PLAYDATE_SDK_PATH` set to your SDK folder. If it is not set, the server tries `~/Developer/PlaydateSDK`. A tool's `sdkPath` input overrides both.
- macOS, to use `run_simulator`. It looks for the simulator at `bin/Playdate Simulator.app` inside the SDK.
- A `lua` executable on your `PATH`, to use `run_lua_tests`. Tests run in plain Lua, so they cannot call the Playdate runtime APIs.

## Setup

The package is not published to npm. Build the server from source:

```bash
git clone https://github.com/wintermuted/playdate-mcp.git
cd playdate-mcp
npm install
npm run build
```

`npm run build` compiles `src/index.ts` to `dist/index.js`. Point your MCP client at that file with an absolute path. Replace the example paths below with your own.

### VS Code

Add the server to `.vscode/mcp.json` in your game's workspace:

```json
{
  "servers": {
    "playdate": {
      "type": "stdio",
      "command": "node",
      "args": ["/Users/you/code/playdate-mcp/dist/index.js"],
      "env": {
        "PLAYDATE_SDK_PATH": "/Users/you/Developer/PlaydateSDK"
      }
    }
  }
}
```

### Claude Desktop

Add the server to `claude_desktop_config.json`, which is in `~/Library/Application Support/Claude/` on macOS, then restart Claude Desktop:

```json
{
  "mcpServers": {
    "playdate": {
      "command": "node",
      "args": ["/Users/you/code/playdate-mcp/dist/index.js"],
      "env": {
        "PLAYDATE_SDK_PATH": "/Users/you/Developer/PlaydateSDK"
      }
    }
  }
}
```

## Example workflow

With a Playdate project at `/Users/you/games/my-game`, ask your agent:

> Build /Users/you/games/my-game, fix any compiler errors, then open it in the simulator.

A typical sequence of tool calls:

1. `get_build_errors` with `projectPath` set to `/Users/you/games/my-game`.
2. The agent opens each reported file at its line, edits the Lua source and repeats step 1.
3. `build_game`. When `success` is `true`, the response includes `pdxPath`.
4. `run_simulator` with that `pdxPath`.

`get_build_errors` returns JSON in this shape. The values below are placeholders:

```json
{
  "errors": [
    {
      "file": "<path to the .lua file>",
      "line": 12,
      "message": "<compiler message>",
      "severity": "error"
    }
  ],
  "rawOutput": "<full pdc output>"
}
```

## Development

```bash
npm install
npm run build         # compile src/ to dist/ with tsc
npm run dev           # recompile when files change
npm start             # start the stdio server (node dist/index.js)
npm run lint          # lint with oxlint, including the JSDoc rules
npm run format:check  # check formatting with oxfmt; npm run format fixes it
npm run typecheck     # type-check with tsc
npm test              # start the server from source and check its tool list, and test the JSDoc lint rules
```

`npm start` waits for MCP messages on stdin, so it prints nothing on its own. To call the tools by hand, use the MCP Inspector:

```bash
npx @modelcontextprotocol/inspector node dist/index.js
```

CI runs `lint`, `format:check`, `typecheck`, `test`, `build` and `lockfile:check` on every pull request, on the Node line in `.nvmrc` and on Node 24. `package-lock.json` must resolve from the public npm registry. If your npm config uses another registry, run `npm run lockfile:normalize` after changing dependencies.

TypeScript code follows the [wintermuted JSDoc standard](https://github.com/wintermuted/corpo/blob/main/jsdoc/STANDARD.md). `npm run lint` fails when a declaration the standard covers has no doc comment. `.oxlintrc.jsdoc.json` and `tools/jsdoc-scope-plugin.mjs` are copies of corpo's files, so change them in corpo and copy them again.

`.npmrc` sets `strict-allow-scripts=true`, so installing a dependency with an install script fails until it's reviewed. Approve it by name with `npm install-scripts approve --no-allow-scripts-pin <name>` if the build needs it, or deny it with `npm install-scripts deny <name>`. Either records the decision in `allowScripts` in `package.json`.

## Related

- [playdate-skills](https://github.com/wintermuted/playdate-skills): agent skills for Playdate SDK conventions

## License

[MIT](LICENSE)
