# HOLD THE NIGHT
**Four windows. One record. Hold until dawn.**

A mouse-only 3D arcade survival game for the Cloud9 event booth. Turn through 360° to defend four high windows in a forest cabin. Every second spent replacing a plank gives the other three sides time to fall. A second screen shows the local top ten so spectators can follow the next attempt.

![Event Sprint in the cabin](docs/evidence/alpha-14100.png)

[Entrance](docs/evidence/alpha-0.png) · [Results](docs/evidence/booth-result.png) · [Inside the cabin](docs/evidence/alpha-17000.png) · [Free Move](docs/evidence/free-move.png)

**Alpha — Work in Progress** · Active development for Category 3. YouTube walkthrough pending. The team needs human playtests and a two-monitor rehearsal before submission. [Audit](docs/AUDIT_RESOLUTION.md) · [Submission checklist](docs/HACKATHON_COMPLIANCE.md)

## Run locally

Use Node.js 24 LTS with npm 11, desktop Chrome, WebGL 2 and a mouse. From the repository root run

```sh
npm ci
npm run dev
```

Open the Vite URL. For production and offline checks run

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 4190 --strictPort
```

Open [the cabin](http://127.0.0.1:4190/) and follow **Live board** in the same browser profile. [Operator view](http://127.0.0.1:4190/?operator) provides duration, export and merge controls. Use a dedicated profile. Warm both pages before disconnecting. Review the [booth guide](docs/BOOTH_SETUP.md) before an event.

## Play

| Action | Control |
|---|---|
| Start and capture the pointer | Click Start Sprint |
| Look around | Move the mouse |
| Fire or collect a gold crate | Left click. Reload is automatic |
| Replace wood | Aim at a damaged window and hold right until the plank lands |
| Release pointer | Esc. Time continues. Resume promptly or abandon |
| Register a run | Use the arrows to choose three initials, then save |
| Walk inside the lodge | WASD in Free Move only |

Event Sprint gives you 100 HP and five waves in 135 seconds by default. Watch A–D for board loss. A broken pane lets a zombie climb inside, even if you repair during the climb. Survive the clock or lose all health to see results. Endless continues until defeat. Free Move runs for 170 seconds and starts with two boards per window. Modes and Sprint durations have separate standings.

Normal, runner and brute kills give 100, 150 and 250 points. Earn bonuses for head finishes, combos, cleared waves and survival. [Scoring and skill metrics](docs/SCORING_SYSTEM.md) explains ties, Aim, Reaction and Awareness. Each visit tracks its own best across replays. Identical initials can belong to different visitors.

## Engineering and verification

Strict TypeScript and Vite build a Babylon.js scene. A fixed 60 Hz simulation owns play. HTML, CSS and Web Audio provide feedback. Local storage, BroadcastChannel and a production service worker support a single PC without a backend. [Architecture](docs/ARCHITECTURE.md) · [Test matrix](docs/TEST_PLAN.md)

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
npm run build:pages
npm run test:pages
```

Playwright uses installed Chrome locally. CI uses Playwright Chromium. The Pages build targets /hold-the-night/ and emits dist-pages. Hosting is deferred during development. Keep the manual deployment workflow inactive.

## Team and process

Caleb and Paul · HOLD THE NIGHT Development Team. Codex built the initial prototype. [Workflow evidence](AI_SHOWCASE.md) distinguishes Codex development and actual JetBrains activity. [Methodology](METHODOLOGY.md) · [Decisions](docs/DECISIONS.md) · [Contributing instructions](AGENTS.md)

Original project work uses the [MIT license](LICENSE). See [asset credits and third-party notices](docs/ASSET_LICENSES.md). Independent competition entry with original artwork.

## Category 3 at a glance

| Goal | Implementation | Verification |
|---|---|---|
| Short event game | Start, defend four sides, finish, initials, replay | [Browser tests](tests/e2e/booth.spec.ts) |
| Stable turnover | Reset simulation, input and visit after handoff | [Accelerated rehearsal](tests/e2e/soak.spec.ts), booth validation pending |
| Shared spectator experience | Same-profile live board and offline reload | [Pages test](tests/e2e/pages.spec.ts) |
| JetBrains contribution | WebStorm project, Air session with Junie for J07 | [Evidence register](docs/evidence/README.md), review outstanding |
