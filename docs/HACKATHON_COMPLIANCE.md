# Category 3 review · 14 December 2026

Use the [rules](https://cloud9.devpost.com/rules) for eligibility and deadlines. Check the [brief](https://cloud9.devpost.com/), [resources](https://cloud9.devpost.com/resources) and [submission specifics](https://cloud9.devpost.com/details/submission-specifics) again before filing. Source labels below refer to those links.

| Requirement | Source | Current implementation | Evidence | Status | Remaining work |
|---|---|---|---|---|---|
| Eligible entrants, authorized representative and submission by Jan 12 2027, 11 am PST (2 pm Lima) | Rules | Team identified | LICENSE | Open | Owners verify eligibility, registration and submit |
| Working event mini game, significant development during competition | Rules, brief | Five-wave game, loss, win, initials, replay | [History](DEVELOPMENT_LOG.md), [gameplay](evidence/booth-sprint.png) | Local | Verify timeline and demonstrate complete loop |
| Reliable resets and responsiveness | Brief, submission specifics | Reusable scene, per-run simulation | [Soak](../tests/e2e/soak.spec.ts) | Partial | Real equipment and extended session |
| Effective eligible JetBrains use and explanation | Rules, resources | WebStorm with Air and Junie task J07 | [Story](../AI_SHOWCASE.md) | Partial | Five tests in c0ae3bb verified locally. Owners review and publish evidence |
| Public reproducible repository with source, assets, instructions and visible open license | Rules | Lockfile, procedural assets, README, MIT | [Rights](ASSET_LICENSES.md), [license](../LICENSE) | Local | Publish with permission and check logged out |
| Working web demo with free unrestricted judging access through Feb 3 2027, 3 pm PT | Rules | Manual static workflow | [Pages smoke](../tests/e2e/pages.spec.ts) | Pending | Deferred by the team during development. Keep hosting disabled |
| English or translated materials, description and methodology | Rules, submission specifics | English UI and drafts | [Pitch](DEVPOST.md), [method](../METHODOLOGY.md) | Draft | Review submission text and translate any included historical excerpts |
| Public YouTube demonstration with permitted material | Rules | 2 min 45 s plan | [Shot list](DEVPOST.md) | Pending | Record current build, verify rights, publish and check playback |
| Optional workflow story with direct link | Submission specifics | Local draft | [Story](../AI_SHOWCASE.md) | Pending | Review, publish and provide direct link only with evidence |

## Guidance and internal targets

Rider is recommended. GRID is optional. Share relevant IDE files after privacy review. Mouse-only play, a local spectator screen and a short turn support event use. The 135 s preset, 30-run soak and 60 FPS goal are internal choices. See the [organizer response on AI-assisted development](https://cloud9.devpost.com/forum_topics/46059-can-an-entry-be-built-mostly-by-an-ai-coding-agent-if-i-choose-the-idea-direct-it-and-review-every-build). Keep team direction and actual tool contributions explicit. The [branding question](https://cloud9.devpost.com/forum_topics/46084-cat-3-may-the-game-and-video-use-cloud9-jetbrains-names-logos-junie-and-air) was listed but its answer could not be verified. Use original art and avoid claims of endorsement.

Stage one depends on fit and genuine tool use. For the equally weighted judging criteria show deterministic offline operation for technical implementation (first tiebreak), controls for design, measured turnover for impact, the four-way repair dilemma for idea and a reproducible demo for presentation.
