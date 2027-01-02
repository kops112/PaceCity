# PaceCity game development instructions

For every game-development task, load the router skill from gamedev-skills/awesome-gamedev-agent-skills first and follow the skill it routes to. This repository is an existing Three.js browser game; preserve the current engine and mobile-first direction unless the owner explicitly requests a migration.

For 3D art work, use the create-game-assets, threejs-gltf-loading, threejs-materials-lighting, game-visuals, and performance-optimization skills as appropriate. Record every shipped asset's source, exact license, modifications, and attribution in assets/asset-manifest.json. Never assume that a model is free because it appears in a search result.

Primary shipping target: Android APK via Capacitor. Keep the web build working, bundle runtime dependencies locally, avoid runtime CDN dependencies for core gameplay, and profile on mid-range Android hardware. Prefer optimized glTF/GLB, compressed textures, LODs, instancing, and a mobile graphics preset.
