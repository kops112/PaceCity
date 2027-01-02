# PaceCity asset library

PaceCity is moving from procedural placeholder geometry toward a cohesive, asset-based 3D city. The target is a realistic-but-mobile-friendly city: modular building families, road furniture, vehicles, vegetation, pedestrians, PBR materials, and ambient audio.

## Verified free sources

| Source / pack | Intended use | License | Status |
|---|---|---|---|
| [Kenney City Kit (Commercial)](https://kenney.nl/assets/city-kit-commercial) | Commercial blocks, towers, storefront modules | CC0 per asset listing | Selected; import/optimization pending |
| [Kenney City Kit (Roads)](https://kenney.nl/assets/city-kit-roads) | Road modules, signs, traffic lights | CC0 per asset listing | Selected; import/optimization pending |
| [Kenney City Kit (Suburban)](https://kenney-assets.itch.io/city-kit-suburban) | Houses, fences, trees, driveways | CC0 1.0 Universal per pack page | Selected; import/optimization pending |
| [Poly Haven](https://polyhaven.com/) | PBR asphalt, concrete, facade, ground and sky assets | All assets CC0 | Selected; texture/model curation pending |

Kenney asset pages state that their packs are public-domain/CC0; check the license file included in each downloaded pack and preserve it in the repository. Poly Haven confirms all its HDRIs, textures and models are CC0. Attribution is not required for these CC0 sources, but this project will retain optional creator credits.

## Mobile import rules

- Prefer GLB/glTF with shared materials and texture atlases.
- Keep texture dimensions appropriate for mobile; start at 1K for common props and 2K only for hero assets.
- Create LODs for large buildings and vehicles; use instancing for repeated street props and vegetation.
- Keep collision meshes simple and separate from render meshes.
- Avoid shipping 8K textures or multiple copies of identical materials.
- Do not ship source ZIPs or unused files inside the APK; import selected optimized assets only.

## Provenance

Every imported file must be added to asset-manifest.json with the exact pack/model name, original URL, license, local path, source version/date, and optimization notes. Do not mark an asset as integrated until the binary file is committed and loaded in-game.
