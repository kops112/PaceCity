# PaceCity — 3D Open World

PaceCity is a browser-based, landscape-friendly 3D open-world prototype built with Three.js.

## Run
Open `index.html` in a modern browser with an internet connection. Three.js is loaded from jsDelivr, so the first launch requires network access.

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
