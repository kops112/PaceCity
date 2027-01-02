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
- Drivable player car with acceleration, steering and braking
- Ambient traffic vehicles
- Responsive HUD, minimap, district label and mobile touch controls

## Roadmap
This is the first playable foundation, not a finished AAA production. Next milestones: collision and navigation, richer pedestrian/traffic AI, mission and interaction systems, police response, interiors and shops, improved vehicle physics, audio, optimized art assets, save/load and mobile packaging. Production-grade realism requires authored or licensed 3D assets, animation, sound, QA and performance profiling on target devices.

## Technical notes
- No build step required.
- Uses Three.js 0.160.0 via browser ES modules.
- WebGL support and internet access are required.

## Android APK

PaceCity uses Capacitor 8. Push a change to main (or run the workflow manually) to trigger the GitHub Actions Android build. Open the repository's Actions tab, select "Build PaceCity Android APK", then download the "PaceCity-debug-apk" artifact. The artifact contains a debug APK for device testing; a store-ready release APK/AAB still needs a signing key and release configuration.

The generated Android app is locked to landscape orientation. Build locally after Android Studio and Android SDK are installed with Node.js 22+: run `npm install`, `npm run build`, `npx cap add android`, `node scripts/configure-android.mjs`, `npx cap sync android`, then `cd android && ./gradlew assembleDebug`.

## Free asset policy

See [assets/README.md](assets/README.md) and [assets/asset-manifest.json](assets/asset-manifest.json). Selected sources include Kenney CC0 city kits and Poly Haven CC0 PBR assets. Asset packs are tracked as selected but not yet imported; only mark assets integrated after their optimized files are committed and verified in the running game.
