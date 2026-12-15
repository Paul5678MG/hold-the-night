# Evidence register · audit/booth

## Gameplay · 2026-12-14
Codex captured [approach](m9.8.png), [window traversal](m14.26.png) and [interior](m16.3.png) in a real-time unattended Sprint using Playwright and Chrome at 1100×650. Times in filenames are approximate seconds after capture of the pointer. This is browser QA only. These earlier browser captures predate the IDE work.

2026-12-14 · Codex, Playwright Chrome at 1100×650. [Free Move](free-move.png) and [placement in progress](wood.png) were captured from /?roam during keyboard and mouse checks. These are gameplay screenshots only.

## 2026-12-14 · Codex-operated sessions

| Task | Tool | Result | Commit |
|---|---|---|---|
| M5 and movement captures above | Playwright Chrome | Historical gameplay | 70997fa import |
| Booth preview at 1280×720 | Playwright Chrome | [Lobby](booth-lobby.png), [Sprint](booth-sprint.png), [unattended loss](booth-result.png) before final warning handling | 7a4a155 |
| J07 scope | WebStorm 2026.3.1, Air, Junie Chat v4289.3.0 | [Request before submission](air-j07-prompt.jpg) | 90d5b64 |
| J07 plan | Same IDE session | [Natural break sequence proposed](air-j07-plan.jpg) | 90d5b64 |
| J07 start | Same IDE session | [Approved plan and two work items](air-j07-start.jpg) | 90d5b64 |

The IDE screenshots come directly from the application. The project pane and trust details were collapsed to keep private paths out of captures. No player record or human playtest is inferred from automation.

### J07 implementation · 2026-12-14 · c0ae3bb

WebStorm 2026.3.1 with integrated Air and Junie Chat v4289.3.0, operated by Codex on audit/booth. [First three cases](air-j07-progress.jpg), [five cases and checks](air-j07-checks.jpg), [format issue](air-j07-format.jpg), [review draft](air-j07-review.jpg), [sent revision](air-j07-followup.jpg) and [bounded loops with five passing cases reported](air-j07-verified.jpg). The unrelated Figma connection warning had no role in the tests. See [test source](../../tests/unit/incidents.test.ts) and the [log](../DEVELOPMENT_LOG.md) for independent validation.

### Cross-review · 2026-12-14 · 8e120a2

[Junie findings](air-review-findings.jpg) in the same WebStorm Air session. Codex operated the IDE, reviewed J01–J06 and J08 and implemented the blur fix. See [English summary](../JUNIE_TASKS.md). The Git identity on local commits identifies the configured account. The development log records the actual agent operators.

### Alpha · 2026-12-14

Codex operated Junie Chat through Air in WebStorm for [J11 planning](air-j11-plan.jpg) and [audio implementation](air-j11-result.jpg), tracked in c4c5dc8. The browser captures show the [lobby](alpha-0.png), [window climb](alpha-14100.png) and [interior pursuit](alpha-17000.png) in local Chrome at 1280 × 720. Playwright started Sprint and left the player idle. These are automated captures.
