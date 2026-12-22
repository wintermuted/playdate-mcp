# Architecture Decision Records

This directory records playdate-mcp's significant architecture decisions, following the [wintermuted ADR standard](https://github.com/wintermuted/corpo/blob/main/adr/STANDARD.md). Start a new ADR from the [corpo ADR template](https://github.com/wintermuted/corpo/blob/main/adr/template.md), using the next unused number, and add it to this index in the same pull request.

The standard is kept in a private repository. In short: each ADR is a file `docs/adr/NNNN-kebab-case-title.md`, numbered in order and never renumbered. It starts with the title `# NNNN: Title` and the metadata `Status` (`Proposed`, `Accepted`, `Superseded` or `Deprecated`), `Date`, `Supersedes`, `Superseded by` and an optional `Status note`, followed by the sections Context, Decision, Alternatives considered (optional) and Consequences. An accepted ADR isn't rewritten: a new ADR supersedes it.

| ADR                                                                           | Title                                                          | Status   |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------- | -------- |
| [0001](0001-record-architecture-decisions.md)                                 | Record architecture decisions                                  | Accepted |
| [0002](0002-run-as-a-local-stdio-server-that-calls-the-users-playdate-sdk.md) | Run as a local stdio server that calls the user's Playdate SDK | Accepted |
| [0003](0003-build-the-server-on-the-mcp-typescript-sdk-v1.md)                 | Build the server on the MCP TypeScript SDK v1                  | Accepted |
