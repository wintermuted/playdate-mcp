# Copilot Instructions — playdate-mcp

MCP server for Playdate SDK development. TypeScript + `@modelcontextprotocol/sdk` v1.x, stdio transport.

## Stack

- **Runtime:** Node.js 24+ (`engines.node`), developed on the `.nvmrc` line, ESM (`"type": "module"`)
- **MCP SDK:** `@modelcontextprotocol/sdk` v1.x
- **Input validation:** Zod
- **Build:** `tsc` → `dist/`

## Commands

| Task    | Command                                                  |
| ------- | -------------------------------------------------------- |
| Install | `npm install`                                            |
| Build   | `npm run build`                                          |
| Start   | `node dist/index.js`                                     |
| Inspect | `npx @modelcontextprotocol/inspector node dist/index.js` |

CI runs `lint`, `format:check`, `typecheck`, `test`, `build` and `lockfile:check` on every pull request and ends in the `CI` job. Run `npm run format` to fix formatting. After changing dependencies, run `npm run lockfile:normalize` so `package-lock.json` resolves from the public npm registry.

`.npmrc` sets `strict-allow-scripts=true`: a dependency with an install script fails `npm install` until it's approved by name (`npm install-scripts approve --no-allow-scripts-pin <name>`) or denied (`npm install-scripts deny <name>`). Approve only build tools the package needs. Keep `@types/node` on the lowest line `engines.node` allows (`^24`).

## Project Structure

```
src/
  index.ts    # Entry point — McpServer init, tool registration, transport connect
test/         # node --test tests; server.test.mjs starts the server and checks its tool list
dist/         # Compiled output (do not edit manually)
```

## Conventions

- All tools use `server.registerTool()` with Zod input schemas
- Handlers return `{ content: [{ type: 'text', text: JSON.stringify(result) }] }`
- SDK path resolution order: explicit arg → `PLAYDATE_SDK_PATH` env var → `~/Developer/PlaydateSDK`
- All file paths must be resolved to absolute paths before use
- MCP SDK v1.x — do not upgrade to v2 (pre-alpha) without testing

## Adding a New Tool

1. Add `server.registerTool('tool_name', { description, inputSchema }, handler)` in `src/index.ts`
2. Handler must return `{ content: ContentBlock[] }` (use `type: 'text'` with JSON-serialized result)
3. Validate and resolve all input paths before use; return structured errors rather than throwing
