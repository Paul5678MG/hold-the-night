# HOLD THE NIGHT
170 seconds. Four windows. One record.

Local development on Node 24 LTS and npm 11. Run `npm ci`, `npm run dev`. Check with `npm run typecheck`, `npm test`, `npm run lint`, `npm run build`. Serve production with `npm run preview`. Browser tests use `npm run test:e2e` with Chrome installed locally. Public demo and license pending. Independent fan project, unaffiliated with Cloud9 or JetBrains.

## Play
Open the printed URL with desktop Chrome and WebGL 2. Click Start Sprint. Turn with the mouse, fire with left click, hold right over a damaged opening to restore boards. Shoot the gold box to claim it. ESC releases capture while time continues. Survive 170 seconds or try Endless. Enter initials using the arrows. See [scoring](docs/SCORING_SYSTEM.md).

## Stand
Use a production build at the site root for offline play after the first successful load. Open Live board on the same computer, origin and browser profile. /leaderboard shows Sprint and /leaderboard?endless shows Endless. /?operator provides local backup controls. See [setup](docs/BOOTH_SETUP.md) and [verification](docs/TEST_PLAN.md). The table is local and operator-supervised. No remote service. Reloading a live game forfeits the run.

## Status and credits
Playable prototype. Caleb and Paul are the project team. Codex implemented the initial build. JetBrains tasks and human testing are outstanding. [Development log](docs/DEVELOPMENT_LOG.md) · [Roadmap](docs/ROADMAP.md) · [Architecture](docs/ARCHITECTURE.md) · [Asset inventory](docs/ASSET_LICENSES.md) · [Submission checklist](docs/HACKATHON_COMPLIANCE.md).

Local browser tests select installed Google Chrome. CI uses Playwright Chromium. Use a free port 4188 or the same project preview there. No deployment has been made.

## M5 cabin
The two doorways stay barricaded. Watch the four high windows for breaking glass. CLIMBING means the current enemy has committed to entry. INSIDE means a threat has landed. Restore boards to delay the next visitor. Scores use sprint-03. See [gameplay captures](docs/evidence/README.md).

## Free Move
Open /?roam and click Start Free Move, or click Free Move · WASD from the default lobby. Move with W A S D relative to your view. Look with the mouse and left-click to fire the Sentinel. Aim at a window and hold right for one second per board. The translucent plank shows placement in progress. Releasing or looking away cancels partial progress. Start with two of three boards per window. Esc releases the pointer. Interior enemies follow your position. The 170-second mode has its own /leaderboard?roam standings. See [first-person view](docs/evidence/free-move.png) and [placement](docs/evidence/wood.png).
