# 0001: Record architecture decisions

- Status: Accepted
- Date: 2026-12-21
- Supersedes: None
- Superseded by: None

## Context

playdate-mcp has no Architecture Decision Records. The reasons behind its design are spread across the [README](../../README.md), the conventions in [the agent instructions](../../.github/copilot-instructions.md) and commit and pull request messages, which say what the server does but mostly not why.

Copilot agents make code changes here, guided by the agent instructions. Without a recorded decision to check, an agent can't tell whether a change it is about to make reverses an earlier choice on purpose or by accident.

wintermuted is adopting one ADR standard across all active projects ([wintermuted/corpo#1](https://github.com/wintermuted/corpo/issues/1)). This repository's adoption is tracked in [#1](https://github.com/wintermuted/playdate-mcp/issues/1).

## Decision

We will record significant architecture decisions as ADRs in `docs/adr/`, following the [wintermuted ADR standard](https://github.com/wintermuted/corpo/blob/main/adr/STANDARD.md).

- We will start each ADR from the [corpo ADR template](https://github.com/wintermuted/corpo/blob/main/adr/template.md), name it `NNNN-kebab-case-title.md`, and list it with its status in the [index](README.md).
- We will write an ADR for the kinds of decisions the standard lists, such as the transport, the trust boundary and adopting a significant dependency, in the same pull request as the change.
- We will not rewrite accepted ADRs. A change of direction gets a new ADR that supersedes the old one.
- The agent instructions in `.github/copilot-instructions.md` will carry the standard's ADR instruction snippet, so agents read the relevant ADRs before architectural changes and propose new ones.

## Consequences

- The reasoning behind a design sits next to the code and is reviewed in the pull request that makes the change.
- Agents have a fixed place to check before they change how the server runs, what it can execute or which MCP library it uses.
- Every ADR change also updates the index. Accepted ADRs can't be edited in place, so a change of direction costs a new ADR.
- Decisions already in force are backfilled where they are expensive to reverse: [0002](0002-run-as-a-local-stdio-server-that-calls-the-users-playdate-sdk.md) records how the server runs and what it trusts, and [0003](0003-build-the-server-on-the-mcp-typescript-sdk-v1.md) records the MCP library it is built on.
