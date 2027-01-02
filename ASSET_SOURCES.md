# PaceCity — Free Asset Review & Credits

Last reviewed: 2027-01-02

## Approved candidate: Kit Cidade Low Poly

- Repository: https://github.com/kayquer/kit-cidade-lowpoly
- License: CC0 1.0 (public domain dedication; commercial use and modification permitted).
- Formats: GLB / glTF.
- Scope: 207 city models, including residential and commercial buildings, industrial structures, public facilities, street furniture, vegetation and vehicles.
- Original authors listed in the repository's CITATION.cff:
  - Kayque Rotondo
  - Cláudia Dias Roxinol
- Origin: original models created for the educational game "Guardião da Água"; Blender generation scripts are included by the source project.
- Technical profile stated by the source: low-poly, flat colors, no textures, up to 1,500 triangles per model.

### PaceCity integration decision

Reviewed on 2027-01-02. The pack is a strong candidate for distant-city LODs, background silhouettes and selected low-poly props. It is not being substituted for close-up buildings because PaceCity's close-range visual target requires more realistic PBR materials and architectural detail. No model from this pack is currently shipped by the latest building-variation commit.

If models from this pack are integrated later, preserve the original GLB files and this credit record, and add an in-game Credits entry:

"Kit Cidade Low Poly — Kayque Rotondo and Cláudia Dias Roxinol (CC0 1.0)."

## Asset intake rules

1. Verify the exact license for each pack and any separately licensed textures or dependencies.
2. Prefer GLB/glTF and mobile-suitable geometry; inspect model size, triangle count, materials and texture dimensions.
3. Use realistic, detailed assets near the player; reserve stylized low-poly assets for distant LODs or deliberately stylized areas.
4. Keep original author names and license details in this file and in the in-game Credits screen whenever assets are integrated.
5. Do not add an asset pack solely because it is free; test its visual fit and mobile performance first.


## Approved PBR texture candidates: Poly Haven

- **Asphalt 02** — Rob Tuytel, CC0; weathered asphalt with coarse aggregate and subtle cracking. Source: https://polyhaven.com/a/asphalt_02
- **Concrete** — Rob Tuytel, CC0; weathered concrete panels with grooves and surface wear. Source: https://polyhaven.com/a/concrete
- **Concrete Wall 002** — Poly Haven, CC0; weathered concrete-brick facade. Source: https://polyhaven.com/a/t_concrete_wall_002

These are approved source candidates only; their texture files have not yet been bundled in PaceCity. The current runtime PBR detail maps are generated locally as a dependency-free fallback. Import selected 1K/2K JPG maps (diffuse, GL normal, roughness) into `assets/textures/` only after verifying file integrity and Android build size.


## Integrated pedestrian characters: Quaternius Ultimate Modular Humans

- Original creator: **Quaternius**.
- Source mirror: https://github.com/agentkaerf/FreeModels (pinned source revision: `db3df04d1e4714298a09510b26fb6de6645138a2`).
- Original asset packs: Ultimate Modular Men (February 2022) and Ultimate Modular Women (April 2022).
- License: **CC0 1.0 Universal**, confirmed in both pack `License.txt` files.
- Selected models: Casual_2, Casual_Hoodie, Casual, Formal (GLTF, embedded data buffers).
- Build integration: Android and GitHub Pages workflows download the four selected GLTF files into `public/assets/characters/` before Vite builds. The source binaries are not duplicated in the Git repository; the pinned revision makes builds reproducible.
- Runtime use: Three.js GLTFLoader + SkeletonUtils; nearby pedestrians use rigged models and Walk / Idle_Neutral animation clips. Farther pedestrians retain the existing instanced low-detail fallback for mobile performance.
- Visual variation: per-instance skin, hair, eyebrow and clothing material colors; young-adult, adult and older-adult presentation variants. These are visual game variants, not claims of exact real-world demographic classification.
- In-game credit: **"Character models: Quaternius — Ultimate Modular Men & Women (CC0 1.0)."**


## Integrated detailed pedestrian characters: Ara 3D Gen + MakeHuman

- Generator: **Ara 3D Gen** by Josh Ola — https://github.com/gustavtk/3d-gen-TU
- Generator code license: MIT.
- Pinned generator revision: `3d78dcad462feeeb64db7fe667a7c34105a10a45`.
- Character data: MakeHuman base mesh, morph targets, skeleton, skin textures, eyes, brows, lashes, hair and clothing.
- Character-data license: **CC0 1.0 Universal**, as declared in Ara's `scripts/ASSETS_LICENSE.txt`; original data contributors: Data Collection AB, Joel Palmius and Jonas Hauquier.
- Build pipeline: GitHub Actions prepares the pinned generator, generates five adult civilian GLBs, and caches only the resulting selected models. The full generator/source data is not bundled in PaceCity.
- Models: `pacecity_citizen_01.glb` through `pacecity_citizen_05.glb`.
- Detail: medium MakeHuman geometry, photo-based skin textures, fitted hair/clothing/eyes/eyebrows/eyelashes, facial detail morphs, jaw and eye bones, and embedded Idle / Walk clips.
- Character variation: five reproducible adult profiles with varied skin/ethnicity blends, gender presentation, age (22–67), face shape, hair, body proportions and everyday clothing.
- Runtime: Three.js GLTFLoader + SkeletonUtils. Only 2 detailed characters on low-end devices, 3 on mobile and 5 on desktop; distant citizens retain the existing instanced fallback.
- In-game credit: **"Character generator: Ara 3D Gen — Josh Ola (MIT); character data: MakeHuman contributors (CC0 1.0)."**
