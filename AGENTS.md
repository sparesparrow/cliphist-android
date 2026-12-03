# AGENTS.md

cliphist-android: a clipboard-history Android app (`app/`, `android/`), its MCP server (`mcp-server/`) and tooling. `assistant/` is only a compatibility symlink to the `android-assistant` repo; work on phone control there, not here.

## Prompts and profiles

`.mcp.json` installs the `mcp-prompts` server with profiles `software-dev,agent-workflow`. The server is the global `@sparesparrow/mcp-prompts` package (>= 4.5.0, where the `sdlc` templates are in `software-dev`, `agent-workflow` and the retro also in `learning-loop`). `mcp-prompts profiles` lists the profiles; `mcp-prompts catalog --profile <a,b>` shows exactly what an install serves. Profiles are views: a profile only hides prompts, it never copies them.

| Area | Subagent | Profile it adds |
|---|---|---|
| `app/`, `android/` (Kotlin, Gradle, device tests) | `cliphist-android-dev` | `embedded-iot` (Android orchestrator, build-test cycle) |
| `mcp-server/` | none: the main session's `software-dev` is enough | |

| When | Prompt |
|---|---|
| Starting a change | `sdlc-slice-brief` |
| Before opening a PR | `checkpoint-review` (trigger `pull-request`), `pr-description` |
| Reviewing | `sdlc-review-brief`, `code-review-checklist` |
| Before merging | `sdlc-local-gate` |
| After every merged PR | `sdlc-retro` |

The device-test skill `.claude/skills/android-test` has its profile in `.claude/skills/android-test/profiles/cliphist-android.env`.
