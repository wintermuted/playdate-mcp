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

<!-- Begin ADR instruction snippet -->

## Architecture Decision Records

This repository records significant architecture decisions as ADRs in `docs/adr/`, following the [wintermuted ADR standard](https://github.com/wintermuted/corpo/blob/main/adr/STANDARD.md).

- Before making an architectural change, read `docs/adr/README.md` and the relevant ADRs. Follow decisions with status `Accepted`. If a change would contradict an accepted ADR, say so and propose a superseding ADR instead of silently diverging.
- Propose a new ADR, in the same pull request as the change, when the change:
  - introduces a new runtime, infrastructure or hosting choice;
  - changes the data ownership or persistence model;
  - changes authentication, authorization or trust boundaries;
  - changes package or module boundaries;
  - adopts or removes a significant dependency or framework;
  - is otherwise expensive to reverse.
- Routine refactors, bug fixes, dependency version bumps and per-feature plans do not need an ADR.
- To write an ADR, copy `docs/adr/template.md` if this repository has one, otherwise the [corpo ADR template](https://github.com/wintermuted/corpo/blob/main/adr/template.md), to `docs/adr/NNNN-kebab-case-title.md` using the next unused four-digit number, and add it to the index in `docs/adr/README.md`. Set `Status: Proposed` unless the repository owner has already made the decision, in which case use `Accepted`. Proposed ADRs are not in force.
- Use the four statuses only (`Proposed`, `Accepted`, `Superseded`, `Deprecated`); put extra detail such as partial implementation in an optional `Status note:` bullet. `Status note` and repository-specific metadata bullets may be updated on accepted ADRs without changing `Date`.
- Link to ADR files or headings, not line anchors such as `#L13`.
- Do not rewrite accepted ADRs. To change direction, add a new ADR that supersedes the old one, and update the old ADR's `Status`, `Date` and `Superseded by` metadata and the index.
- Exception: when conforming existing ADRs to the standard during adoption, you may change their location, file name, title format, metadata and section order, but never the decision text, and keep their original `Date`. See [Conforming existing ADRs](https://github.com/wintermuted/corpo/blob/main/adr/STANDARD.md#conforming-existing-adrs).

<!-- End ADR instruction snippet -->
