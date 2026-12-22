# 0002: Run as a local stdio server that calls the user's Playdate SDK

- Status: Accepted
- Date: 2026-12-21
- Supersedes: None
- Superseded by: None

## Context

playdate-mcp gives coding agents five tools: compile a Playdate project with `pdc`, return its compiler errors, open a `.pdx` bundle in the Playdate Simulator, run desktop Lua tests and read a project's `pdxinfo`. Every one of them works on the developer's own project files and toolchain.

The initial scaffold, [`04463f1`](https://github.com/wintermuted/playdate-mcp/commit/04463f181b0e6b9e5cfc535223df08c0fa326154) (2026-05-02), connected the server with the MCP SDK's `StdioServerTransport` and ran `pdc`, the simulator and `lua` as local processes. The [README](../../README.md), rewritten in [#3](https://github.com/wintermuted/playdate-mcp/pull/3) (merged 2026-12-19), states the result: "The server runs on your machine over stdio and calls your local Playdate SDK. It is not a hosted service, and it does not include the SDK or the simulator."

Why stdio was chosen over another transport is not recorded. Reconstructed: the tools need the user's project files, SDK and screen, which only a process on the same machine can reach.

## Decision

We will run playdate-mcp as a local process that an MCP client starts and talks to over stdio, and that calls the toolchain already installed on the user's machine.

- The server uses `StdioServerTransport`. It opens no network port and has no hosted deployment.
- It runs `pdc` and the Playdate Simulator from the user's Playdate SDK, found from a tool's `sdkPath` input, then `PLAYDATE_SDK_PATH`, then `Developer/PlaydateSDK` in the home folder. It runs `lua` from the user's `PATH`. It doesn't bundle or download the SDK, the simulator or Lua.
- It starts these programs directly with `execFile` and `spawn`, without a shell. The simulator is started detached, so the tool returns without waiting for it to close.
- Tool inputs are paths on the user's machine, resolved against the server's working directory. Results are JSON text, and expected failures, such as a missing SDK or file, are reported in the result instead of being thrown.

## Alternatives considered

Reconstructed; no record shows these were considered.

- A hosted server over HTTP would need its own copy of the SDK, couldn't read the user's project or open the simulator on their screen, and would have to authenticate clients.
- Bundling the SDK would tie each release to one SDK version and make the package far larger.

## Consequences

- There is nothing to host. Each MCP client starts its own server process, and nothing is shared between them.
- The server is only as capable as the machine it runs on: building needs the Playdate SDK, `run_simulator` only finds the simulator's macOS app bundle, and `run_lua_tests` needs `lua` on the `PATH`.
- Relative paths depend on the working directory the MCP client gives the server, so the README tells agents to pass absolute paths.
- The MCP client and the agent driving it are trusted. The server acts with the user's permissions: it runs `bin/pdc` from whatever SDK folder it is given, runs any Lua file it is pointed at and reads `pdxinfo` from any folder, with no restriction to a project folder. Narrowing that, for example to an allowed project root, would change this decision.
- Offering the server over a network transport, or running it anywhere but the user's machine, needs a superseding ADR.
