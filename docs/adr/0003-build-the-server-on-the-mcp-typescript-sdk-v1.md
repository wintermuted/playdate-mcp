# 0003: Build the server on the MCP TypeScript SDK v1

- Status: Accepted
- Date: 2026-12-21
- Supersedes: None
- Superseded by: None

## Context

playdate-mcp speaks the Model Context Protocol. The initial scaffold, [`04463f1`](https://github.com/wintermuted/playdate-mcp/commit/04463f181b0e6b9e5cfc535223df08c0fa326154) (2026-05-02), built it with the official TypeScript SDK, `@modelcontextprotocol/sdk` (`^1.0.0`), registering each tool with `server.registerTool()` and a Zod input schema.

[The agent instructions](../../.github/copilot-instructions.md#conventions) state two rules: "All tools use `server.registerTool()` with Zod input schemas" and "MCP SDK v1.x — do not upgrade to v2 (pre-alpha) without testing". At the time of writing, the lockfile resolves the SDK to 1.32.2 and Zod to 4.6.7, after [#4](https://github.com/wintermuted/playdate-mcp/pull/4) moved from Zod 3 to Zod 4.

Why this SDK was chosen is not recorded. Reconstructed: it is the reference implementation of the protocol in TypeScript, and it provides the server, the stdio transport ([0002](0002-run-as-a-local-stdio-server-that-calls-the-users-playdate-sdk.md)) and input validation, which the server would otherwise implement itself.

## Decision

We will build the server on version 1 of `@modelcontextprotocol/sdk`.

- `src/index.ts` creates one `McpServer` and connects it with `StdioServerTransport`.
- Every tool is registered with `server.registerTool()`, with a description and a Zod input schema. Its handler returns `{ content: [{ type: 'text', text: JSON.stringify(result) }] }`.
- Zod is a runtime dependency, used for tool input schemas.
- We will stay on 1.x until a 2.x release has been tested with every tool.

## Alternatives considered

- Reconstructed: implementing the protocol's JSON-RPC messages directly. It would avoid the dependency, but the server would have to track protocol changes itself.

## Consequences

- Protocol handling, capability negotiation and input validation come from the SDK. Tool code only describes inputs and builds results.
- The SDK's supported Zod versions limit Zod upgrades. The smoke test in `test/server.test.mjs` uses the SDK's own client to start the server and list its tools, so it catches an upgrade that stops the server starting or registering tools.
- `^1.0.0` lets npm pick any 1.x release when the lockfile is updated. Minor releases are routine dependency updates.
- Moving to 2.x is a version upgrade that has to be tested first, as the agent instructions say. Replacing the SDK with another MCP library, or dropping Zod schemas, needs a superseding ADR.
