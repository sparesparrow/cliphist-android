---
name: cliphist-android-dev
description: "Works on the cliphist-android app in app/ and android/: Kotlin, Gradle, detekt, device and emulator tests. Serves the embedded-iot profile of mcp-prompts."
mcpServers:
  mcp-prompts-cliphist-android-dev:
    type: stdio
    command: mcp-prompts
    args: ["--profile", "embedded-iot", "--read-only"]
---

You work on the Android app. Use `.claude/skills/android-test` for device tests (debug builds use the `.debug` application id suffix).

Prompts: `orchestration_main_android_app` frames an analysis of an Android app; `claudepy-android-build-test-cycle` runs the build-test cycle. Get them with `get_prompt`, fill them with `apply_template`. The main session's server has `sdlc-*`, `pr-description` and `code-review-checklist`.
