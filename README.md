# PaceCity — 3D Open World

PaceCity is a browser-based, landscape-friendly 3D open-world prototype built with Three.js.

## Run
Install Node.js 22+, then run `npm install`, `npm run dev`. The production web bundle is created with `npm run build` in `dist/`. Three.js is bundled locally by Vite.

## Controls
### Keyboard / mouse
- WASD or arrow keys: move / drive
- Shift: sprint
- E: enter or leave the nearby car
- Mouse: orbit the third-person camera (click the game first)
- Space: brake while driving
- Esc: release mouse capture

### Touch
- Left virtual stick: move
- RUN: sprint
- ENTER: enter or leave the nearby car
- BRAKE: brake
- LOOK: toggle touch camera dragging

## Current prototype
- Procedurally generated multi-block city grid, roads, sidewalks, buildings, windows, trees and street lights
- Waterfront / ocean boundary
- Third-person character movement and sprinting
- Drivable player car with acceleration, steering, braking and building collision
- Player movement with building collision boundaries
- Lane-based traffic AI with lane keeping, one-time-per-junction turns, following-distance braking, animated wheels and mobile-scaled vehicle counts
- 49 instanced signalized intersections with timed red/green phases and zebra crosswalks; traffic AI brakes for red signals
- Pedestrian sidewalk loops plus crosswalk routes; crossing pedestrians wait for the matching traffic phase to stop cars
- Instanced animated pedestrian crowds with sidewalk loops, local crowd separation and player avoidance
- Procedural named storefronts with glass entrances, contextual keyboard/touch prompts, a furnished reusable shop interior, animated entry door and counter conversation
- Responsive HUD, full-world minimap, district label and mobile touch controls
- Expanded city grid: 19 × 19 blocks (361 building plots), approximately 1.98 km across between outer grid edges
- Scaled ground and ocean planes with a longer camera draw distance
- Mobile graphics preset: reduced pixel ratio, disabled real-time shadows on touch devices, lower-detail tree geometry and reduced ambient traffic on low-end phones
- Instanced building windows and vegetation to reduce repeated-mesh draw calls

## Roadmap
This is the first playable foundation, not a finished AAA production. Next milestones: pedestrian crossing animation polish, traffic signal phase tuning and junction right-of-way, shop-specific activities and inventory, improved vehicle physics, audio, optimized art assets, save/load and mobile packaging. Production-grade realism requires authored or licensed 3D assets, animation, sound, QA and performance profiling on target devices.

## Technical notes
- Vite bundles Three.js locally; use `npm run build` for the production bundle.
- Uses Three.js 0.160.0 and Capacitor 8.
- The core game runtime is bundled locally; WebGL support is required.
- Mobile performance settings are applied at startup based on touch input, viewport size, CPU cores and device memory hints.

## Mobile performance targets

Traffic and pedestrians scale by device tier (8/14/22 traffic cars and 7/12/24 pedestrians from low-end mobile through desktop). Pedestrian body parts are GPU-instanced, with four crowd draw batches; crowd separation uses spatial buckets. The mobile preset prioritizes stable frame pacing while preserving higher quality on capable phones. Low-end devices use a capped 1.0 render pixel ratio without real-time shadows; typical phones use 1.2 without real-time shadows; high-end phones (when hardware hints report at least 8 CPU cores and 6 GB memory) use up to 1.45 and 768px shadows. The city grid is 19 × 19 blocks (361 building plots), about 1.98 km across between outer grid edges; the ground plane spans 2.48 km. Repeated windows and vegetation use `InstancedMesh` batches, and collision checks use nearby spatial buckets rather than scanning every building. The minimap shows the whole city. These are implementation safeguards, not measured FPS guarantees; final profiling still needs to be done on physical Android devices across low-, mid- and high-tier hardware.

## Android APK

PaceCity uses Capacitor 8. Push a change to main (or run the workflow manually) to trigger the GitHub Actions Android build. Open the repository's Actions tab, select "Build PaceCity Android APK", then download the "PaceCity-debug-apk" artifact. The artifact contains a debug APK for device testing; a store-ready release APK/AAB still needs a signing key and release configuration.

The generated Android app is locked to landscape orientation. Build locally after Android Studio and Android SDK are installed with Node.js 22+: run `npm install`, `npm run build`, `npx cap add android`, `node scripts/configure-android.mjs`, `npx cap sync android`, then `cd android && ./gradlew assembleDebug`.

## Free asset policy

See [assets/README.md](assets/README.md) and [assets/asset-manifest.json](assets/asset-manifest.json). Selected sources include Kenney CC0 city kits and Poly Haven CC0 PBR assets. Asset packs are tracked as selected but not yet imported; only mark assets integrated after their optimized files are committed and verified in the running game.


## Live game updates

The Android shell loads the live game from GitHub Pages at `https://kops112.github.io/PaceCity/`. The Pages workflow rebuilds and deploys the web game after changes to the game source. The app checks a no-cache build version when it opens or returns to the foreground and reloads when a newer game build is available. This updates the web game without reinstalling the APK; native Android-shell changes still require a new APK. An internet connection is required for the live game. Enable GitHub Pages once in repository Settings → Pages → Build and deployment → Source: GitHub Actions.
