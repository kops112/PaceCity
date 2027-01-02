/**
 * Generate a small, diverse set of adult city pedestrians from Ara 3D Gen's
 * CC0 MakeHuman data. Only the five selected GLBs are shipped with PaceCity.
 *
 * Run from the PaceCity repository after preparing Ara 3D Gen:
 *   ARA_ROOT=/path/to/3d-gen-TU node --import /path/to/tsx/loader.mjs \
 *     scripts/generate-citizens.mjs --out public/assets/characters
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
};
const araRoot = resolve(process.env.ARA_ROOT || '.cache/ara-generator');
const outDir = resolve(arg('out', 'public/assets/characters'));

const load = async (path) => import(pathToFileURL(join(araRoot, path)).href);
const [{ nodeLibrary }, { buildHuman, textureFiles }, { randomParams, yearsToAge }, { exportGLB }, { Animator }, { CLIPS }] = await Promise.all([
  load('scripts/node-assets.ts'),
  load('src/core/human.ts'),
  load('src/core/params.ts'),
  load('src/export/glb.ts'),
  load('src/core/anim/evaluate.ts'),
  load('src/core/anim/clips.ts'),
]);

const lib = await nodeLibrary();
await mkdir(outDir, { recursive: true });

// Balanced adult pedestrian cast. Ethnicity controls are blended rather than
// treated as rigid categories; the MakeHuman skin library supplies the actual
// photo-based skin textures. Face modifiers, hair, outfits and body shape are
// seeded independently for reproducible builds.
const cast = [
  { age: 22, gender: 0.06, african: 0.86, asian: 0.08, caucasian: 0.06 },
  { age: 29, gender: 0.94, african: 0.06, asian: 0.86, caucasian: 0.08 },
  { age: 53, gender: 0.08, african: 0.08, asian: 0.14, caucasian: 0.78 },
  { age: 67, gender: 0.92, african: 0.42, asian: 0.38, caucasian: 0.20 },
  { age: 38, gender: 0.04, african: 0.34, asian: 0.32, caucasian: 0.34 },
];

for (let i = 0; i < cast.length; i++) {
  const profile = cast[i];
  const seed = 27001 + i * 137;
  const params = randomParams(seed, lib.catalog);
  Object.assign(params, {
    name: `pacecity_citizen_${String(i + 1).padStart(2, '0')}`,
    age: yearsToAge(profile.age),
    gender: profile.gender,
    african: profile.african,
    asian: profile.asian,
    caucasian: profile.caucasian,
    detail: 'medium',
    rig: 'game',
    faceBones: true,
    restPose: 'A',
    animations: true,
    tattoos: [],
    underwear: true,
  });
  if (profile.age >= 60) params.hairColor = '#85817b';
  const character = await buildHuman(lib, params);
  const animator = new Animator(character.rig);
  const clips = ['idle', 'walk'].map(id => {
    const clip = CLIPS.find(item => item.id === id);
    return { name: clip.name, loop: clip.loop, ...animator.bake(clip, 30, { rootMotion: false }) };
  });
  const textureNames = textureFiles(character.mesh);
  const textureData = await Promise.all(textureNames.map(name => lib.texture(name)));
  const textures = new Map(textureNames.map((name, index) => [name, textureData[index]]));
  const glb = exportGLB(character.mesh, params.name, textures, character.rig, clips);
  const target = join(outDir, `${params.name}.glb`);
  await writeFile(target, glb);
  console.log(`[PaceCity] ${params.name}: ${(character.height * 100).toFixed(0)} cm, ${character.mesh.positions.length / 9} triangles, ${(glb.length / 1024 / 1024).toFixed(2)} MB`);
}
