# Designing for the next person in line

## Research and problem

The [event brief](https://cloud9.devpost.com/) puts a playable booth experience first. A visitor needs to understand the goal quickly, spectators need a result to follow and staff need a clean handoff even if venue Wi-Fi drops. We used [Junie's Arcade](https://devpost.com/software/junie-s-arcade) and its [repository](https://github.com/ajitonelsonn/Junie_Arcade) as examples of how to present evidence. The cabin, rules, models and sound were developed for this project.

## From prototype to booth candidate

1. **M0–M1** · Codex built a TypeScript prototype with four cardinal openings, a fixed camera and pointer capture. The first click starts a round without spending a shot.
2. **M2** · Board damage and repairs introduced a choice between watching an approaching enemy and protecting another side. A committed climb reserves a lane. The wooden preview follows progress and disappears on cancellation.
3. **M3** · Fixed 60 Hz rules isolate time, damage and scoring from render cadence. Five blocks schedule the same 80 enemies. Shorter blocks compress arrivals, which may change difficulty. Test each duration separately.
4. **M4** · Initials, a per-run ID and a local read-only monitor avoid accounts. Isolated browser contexts test corrupt inputs, repeated imports, disconnects and a new run after a loss.
5. **M5** · A larger lodge, high windows, glass, articulated walkers, positional tones and separate WASD play made entry easier to observe. That design intent still needs confirmation by visitors. A 135 s trial leaves 45 s within a three-minute target for instructions and results. A stopwatch captures the parts outside the app.

## Technical experiment on 14 December 2026

Codex compared the imported 882551f source to the audit build using node tests/perf.mjs, local production preview, Chrome 159.0.8154.59 headless, AMD Radeon 780M, 1280×720. The sample spans seconds 5.5–10.5 and one or two active walkers.

| Measurement | Before | After |
|---|---:|---:|
| Mean WebGL draw calls per animation callback | 73 | 54 |
| Callbacks per second | 180.14 | 180.03 |
| p95 callback interval, ms | 6.2 | 6.1 |
| Navigation to available start, ms | 795 | 687 |
| Main chunk minified, kB | 1183.79 | 1185.46 |
| Main chunk gzip, kB | 289.39 | 290.99 |

Batching rigid geometry by material and starting the walker pool at four reduced observed draw calls by about 26%. The pool grows to 24. The scene reuses effects and avoids per-run scene allocation. Vite splits the game from the monitor and uses modular Babylon imports. The main chunk grew slightly and still triggers a warning. Further splitting needs cold-start measurements since the worker precaches the game. Single samples cannot establish faster startup, displayed FPS or memory stability. Repeat at peak load and inspect heap, callbacks, materials and listeners across real-time resets.

## Validation and attribution

Codex ran the [verification matrix](docs/TEST_PLAN.md) and coordinated [JetBrains work](AI_SHOWCASE.md). Keep fixed-step tests independent of GPU speed. The accelerated soak advances the game clock and exercises handoffs. A separate [volunteer protocol](docs/PLAYTEST_RESULTS.md) will measure comprehension, difficulty, enjoyment and total time. Rehearse on the [event equipment](docs/BOOTH_SETUP.md) before locking the release. See [development history](docs/DEVELOPMENT_LOG.md) for actual runs and gaps.

## Accelerated turnover sample

Codex instrumented Playwright's Chromium session at the lobby, explicitly collecting garbage before each reading. The 30 accelerated Chrome runs finished with one document, 79 nodes and 53 JavaScript listeners at each checkpoint. Used heap in bytes was 16,056,336 after turn 1, 16,638,476 after 10, 16,737,036 after 20 and 16,758,468 after 30. Growth slowed over the sample. Long-term retention and GPU memory still require a venue test. Maximum start click through HUD assertion was 130 ms in this sample, excluding the 2.2 s dwell.

## Alpha rendering sample · 14 December 2026

Codex reran `node tests/perf.mjs` at 1280 × 720 in Chrome 159.0.8154.59 on Radeon 780M after grouping colored details by joint. From 5.5 to 10.5 seconds after starting, the sampled scene averaged 42 WebGL draws per animation callback, down from 54 in the previous booth build. The p95 callback interval was 5.9 ms, with 179.64 callbacks/s and 761 ms from navigation to the start control. These measure a lightly populated view. The main minified chunk now measures 1194.07 kB. Test cold start, peak occupancy and sustained load separately.

## Synthetic peak test

Run `node tests/perf.mjs --peak` with Chrome installed and local port 4318 free. The test builds a temporary copy, places 24 actors of three types in eight rows outside A, and checks occupancy on each sampled callback. The ordinary build contains no test hook. After 600 ms of warmup it samples five seconds. Each run leaves its disposable build in the OS temporary folder.

On the same Radeon 780M the peak test recorded 426 draws per callback, 179.76 callbacks/s and 6.6 ms p95. The ordinary test rerun recorded 42 draws, 179.73 callbacks/s and 5.9 ms p95. Crowd alignment, warmup and view differ. The draw count warrants profiling on the booth machine. These measurements do not establish a displayed frame rate or typical player experience.
