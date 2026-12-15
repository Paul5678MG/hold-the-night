# WebStorm and Air review queue

Codex implemented the prototype, duration partitions, booth timing, Pages support and draw-call improvements. Reserve these follow-ups for Junie with team review. Each task needs a scoped plan, reviewed diff, test output, evidence and an owner before merge.

| ID | Task | Acceptance |
|---|---|---|
| J07 | Barricade incident tests | Two losses produce one incident. Another kill cannot resolve it. Entry counts as missed. Check time from first loss and empty metrics. |
| J01 | Concurrent repair | Reproduce final board and repair on the same tick and document priority. |
| J02 | Pursuit | Test corner movement and lane handoff while a climber lands. |
| J03 | Waves | Compare queue peaks at all four durations before proposing balance changes. |
| J04 | Score | Prove combo expiration at adjacent ticks with multiple pellet hits. |
| J05 | Metrics | Review units, hit aggregation and rounding with known input traces. |
| J06 | Focus | Reproduce window blur during placement and test a clean next run. |
| J08 | Rendering | Profile heap and render calls at the 24 enemy cap across ten resets. |
| J09 | Ranking | Test a denied storage write and two open monitors. |
| J10 | Accessibility | Check contrast, text scaling and whether silent play communicates each alert. |

Use isolated test data only. Keep review and operator attribution in [the workflow story](../AI_SHOWCASE.md).

## Review outcome · 2026-12-14

Junie implemented J07 via Air in WebStorm. Codex reviewed the changes and committed c0ae3bb. Junie then reviewed the remaining J01–J08 topics without editing them. [Findings](evidence/air-review-findings.jpg) are in Spanish. The English summary follows.

- J01 and J02 flagged adjacent-tick repair and corner pursuit. Codex added checks for a board lost one tick before repair, and runner/brute attack interruption at a corner. Verify exact lane handoff separately.
- J03 and J04 identified missing saturated queue checks for different presets and an inclusive combo boundary. Codex tested FIFO handoff at capacity across all four presets and 300 versus 301 ticks. Additional multi-kill and queue peak comparisons remain useful.
- J05 highlighted rounding. Codex added one-third Aim, two-thirds Awareness and multi-hit coverage.
- J06 identified the gap between blur and lock release. Codex added immediate input cleanup and a controlled delayed-release test.
- J08 identified a tradeoff at the pool cap. Active models take priority and a fall animation can be cut short. The optional lobby heap profile covers turnover only. Measure peak rendering separately before increasing the pool.
- J09 has quota-denial coverage from Codex. Dual-monitor hardware review and J10 remain open.

## J11 · Complete in c4c5dc8

Junie owned src/audio/effects.ts through WebStorm Air. Codex reviewed the result and tested playback lifetimes and mute. See the [prompt and evidence](../AI_SHOWCASE.md). Human listening remains open.
