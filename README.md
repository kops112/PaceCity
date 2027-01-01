# PaceCity

PaceCity is an original 3D open-world city game, developed Android-first with a high visual-quality target.

## Vision

Build a believable, explorable city with:
- A continuous urban environment with roads, sidewalks, buildings, parks, and landmarks.
- Free-roam vehicle driving and responsive vehicle physics.
- Day/night and weather systems.
- Pedestrians, traffic, and ambient city activity.
- Interactions and interiors added progressively.
- A scalable graphics profile for a range of Android devices.

The project aims for an ambitious AAA-inspired presentation. Visual quality must be balanced against stable frame pacing, memory use, thermal limits, and install size on mobile hardware.

## Initial technical direction

- **Engine candidate:** Unreal Engine 5, selected for its high-end 3D rendering and world-building toolset.
- **Primary platform:** Android.
- **Repository:** GitHub, default branch `main`.
- **Content policy:** Use original or appropriately licensed code, models, textures, audio, and other assets. Do not include ripped game assets.

The engine decision must be validated with a small Android performance prototype before large-scale world production. Mobile rendering should use device-appropriate lighting, level-of-detail (LOD), occlusion, texture streaming, and scalable quality settings. Desktop-only rendering features must not be assumed to work on Android.

## Development milestones

1. **Foundation:** Confirm engine/toolchain, Android packaging, input, and a repeatable build process.
2. **Vertical slice:** One polished city block, one drivable vehicle, camera, collision, and mobile controls.
3. **World streaming:** Expand the city with modular roads/buildings and controlled streaming.
4. **City simulation:** Add traffic, pedestrians, time, and weather in performance-safe stages.
5. **Gameplay:** Add missions, interactions, interiors, and progression.
6. **Polish:** Improve art quality, sound, accessibility, performance, and device compatibility.

## Current status

This repository was empty at project kickoff. This README records the project direction; it is not yet a playable game or a packaged Android build.
