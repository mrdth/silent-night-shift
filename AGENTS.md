# Silent Night Shift

Silent Night Shift is aChristmas Eve stealth platformer. Santa delivers gifts to every stocking, takes the house treat, and carries its effects into the next house. Each house offers three stars for correct gifts, clearing it on the first try, and beating an optional time target. See [README.md](README.md) for controls and scoring.

## Run and verify

- Run `npm start` and open [http://127.0.0.1:4173](http://127.0.0.1:4173). Set `PORT` to use another port. Phaser 3 is bundled in `vendor/`, so no package install or build is needed.
- There is no checked-in test suite. Use `node --check` for changed JavaScript and verify the affected flow in a browser. For movement or level changes, play the affected houses through to the treat. For layout or input changes, check keyboard play and touch in landscape and portrait.

## Code map

| File | Responsibility |
| --- | --- |
| `index.html`, `style.css` | Title screen, quick guide, HUD, touch controls, pause menu, and responsive layout. |
| `src/main.js` | Boots Phaser on Play. Translates keyboard and touch input, updates the HUD and dialogs, handles fullscreen and camera sizing, plays sound effects, and stores the personal best. |
| `src/game.js` | The `NightShift` scene owns movement, platform collisions, delivery and treat interactions, retries, scoring, timing, and the camera. |
| `src/route.js` | World dimensions, house layouts, hazards, stockings, gifts, treats, and target times. Start here for level design or balance changes. |
| `src/stealth.js` | Noise and alert from movement, stairs, bells, dogs, toy trains, and the spotlight. Also checks whether Santa is standing on ice. |
| `src/art.js` | Canvas pixel art for the playfield and the title screen. |
| `server.mjs` | Local static server with an explicit asset allowlist. |

## Gameplay and mobile details

- The scene runs in a 576 × 236 world. Narrow touch screens can follow Santa horizontally, while the menu can switch to a whole-house view. The world coordinates stay the same when the camera size changes.
- Mobile play prioritizes landscape. Touch controls overlay the playfield, and pause, restart, sound, and fullscreen sit in the menu. Preserve the top HUD space for Carrying in houses 3–5 and Needs when a treat causes gift mix-ups.
- A treat appears as an interaction only after all stockings are filled. After changing platforms or room exits, check that Santa can reach it. At Mistletoe Cottage, walking off the right edge of the loft must still lead down to the treat table.

## Repository and deployment

Commit each completed round of changes after verifying the work. Keep unrelated changes out of the commit.

The working directory may still be named `drunken-santa`. The public repository is [mrdth/silent-night-shift](https://github.com/mrdth/silent-night-shift). GitHub Pages publishes the root of `main` at [mrdth.github.io/silent-night-shift/](https://mrdth.github.io/silent-night-shift/). Keep runtime asset URLs relative so they work under the Pages subpath. When publishing, verify the live site after deployment.

## Progress dashboard

The [Silent Night Shift dashboard](https://mrdth.github.io/progress-dashboard/?repo=https%3A%2F%2Fgithub.com%2Fmrdth%2Fsilent-night-shift) reads `.progress/rounds.json` and `.progress/screenshots/` from this repo's default branch. When asked to **record progress**, use the global `$record-progress` skill. Pin the round to the final verified game commit and keep the round record in a separate tracking commit. Leave unavailable usage metrics blank.
