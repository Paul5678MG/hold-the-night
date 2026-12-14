# Verification matrix
The unit suite is in tests/unit. Chrome tests run against a built preview with isolated storage. DEMO data is confined to those contexts. Run the optional soak using PowerShell `$env:HTN_SOAK='1'; npm run test:e2e -- soak` in a separate shell. Use the booth guide for manual checks.

| ID | Check | Coverage |
|---|---|---|
| T01 | Browser starts, first click captures without firing | Chrome |
| T02 | Left hit, right repair, resume and abandon | Chrome. Manual 360°, ESC and OS focus |
| T03 | Repeatable 45/25/10 distribution | Unit |
| T04 | 170 seconds, carry-over and cap queue | Unit |
| T05 | Board limits, cancellation, concurrent attack, entry | Unit |
| T06 | Reload, hit, no double kill | Unit + Chrome |
| T07 | 235 example, timeout and unique bonuses | Unit |
| T08 | Loss, win, abandonment and Endless rest | Unit |
| T09 | Box and pellet aggregation | Unit. Manual pickup readability |
| T10 | Incident responses and empty metrics | Unit. Additional Junie task pending |
| T11 | Initials, repeated IDs, ties and mode separation | Unit + Chrome |
| T12 | Live second tab, offline and refresh | Chrome. Physical monitor pending |
| T13 | Backup validation, merge and export | Chrome. Confirm quota denial and interrupted writes manually |
| T14 | 30 accelerated resets | Chrome optional. Real-time memory profile and worker upgrade pending |
| T15 | Preferences and performance | Chrome sample. Manual audio, reduced effects, monitor, Edge and Firefox pending |

Keep Breach disabled. Add tests before enabling it. Also rehearse graphics context loss, interrupted pointer recovery at timeout and live booth operation with volunteer feedback.

M5 extends T02/T05. Check opening rays at the sill and edges, a single climber per lane, repair mid-entry, and landing. Chrome advances the test clock through the first breach, checks CLIMBING and INSIDE even during another alert, and verifies the first indoor damage. For profiling, run npm run build and npm run preview -- --host 127.0.0.1 --port 4188 in one shell, then node tests/perf.mjs in another. Count WebGL calls during seconds 5.5–10.5 and compare matching Chrome runs.

Free Move regression checks include diagonal speed, boundary clamping, pursuit from all four sides, off-center sightlines and scoreboard isolation. Chrome verifies strafing off and back onto a window, placement preview, completed barricade, firing and monitor link.
