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
