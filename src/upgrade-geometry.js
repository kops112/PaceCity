import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

function rebuild(old, instanced) {
  const p = old.parameters;
  if (!p) return null;
  const round = (radial, height) => [radial >= 6 ? Math.max(radial, 28) : radial, height];
  switch (old.type) {
    case 'BoxGeometry': {
      const min = Math.min(p.width, p.height, p.depth);
      if (instanced || min < 0.2) return null;
      return [new THREE.BoxGeometry(p.width, p.height, p.depth), new RoundedBoxGeometry(p.width, p.height, p.depth, 4, Math.min(0.12, min * 0.2))];
    }
    case 'CylinderGeometry': {
      const make = (r, h) => new THREE.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, r, h, p.openEnded, p.thetaStart, p.thetaLength);
      return [make(p.radialSegments, p.heightSegments), make(...round(p.radialSegments, p.heightSegments))];
    }
    case 'ConeGeometry': {
      const make = (r, h) => new THREE.ConeGeometry(p.radius, p.height, r, h, p.openEnded, p.thetaStart, p.thetaLength);
      return [make(p.radialSegments, p.heightSegments), make(...round(p.radialSegments, p.heightSegments))];
    }
    case 'SphereGeometry': {
      const make = (w, h) => new THREE.SphereGeometry(p.radius, w, h, p.phiStart, p.phiLength, p.thetaStart, p.thetaLength);
      return [make(p.widthSegments, p.heightSegments), make(Math.max(p.widthSegments, 32), Math.max(p.heightSegments, 24))];
    }
    case 'IcosahedronGeometry':
    case 'DodecahedronGeometry': {
      const Type = THREE[old.type];
      return [new Type(p.radius, p.detail), new Type(p.radius, p.detail + 2)];
    }
    default:
      return null;
  }
}

// Replaces low-segment primitives; skips geometries that were rotated or scaled after creation.
export function upgradeGeometry(root) {
  const cache = new Map();
  root.traverse(mesh => {
    if (!mesh.isMesh || mesh.isSkinnedMesh || Array.isArray(mesh.material)) return;
    const old = mesh.geometry;
    if (!cache.has(old)) {
      let next = old;
      const pair = rebuild(old, mesh.isInstancedMesh);
      if (pair) {
        const [reference, detailed] = pair;
        old.computeBoundingBox();
        reference.computeBoundingBox();
        const size = old.boundingBox.getSize(new THREE.Vector3());
        if (size.distanceTo(reference.boundingBox.getSize(new THREE.Vector3())) < 0.01) {
          const offset = old.boundingBox.getCenter(new THREE.Vector3()).sub(reference.boundingBox.getCenter(new THREE.Vector3()));
          next = detailed.translate(offset.x, offset.y, offset.z);
        }
        reference.dispose();
      }
      cache.set(old, next);
      cache.set(next, next);
    }
    mesh.geometry = cache.get(old);
  });
  instanceStatic(root);
}

// Batches loose static meshes (direct scene children only) that share a shape and material.
function instanceStatic(root) {
  const candidates = root.children.filter(m => m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh
    && !m.children.length && !Array.isArray(m.material) && !m.material.transparent
    && !Object.keys(m.userData).length);
  const snapshot = new Map(candidates.map(m => {
    m.updateMatrix();
    return [m, m.matrix.clone()];
  }));
  // Anything that moved, hid or changed material after 3 s is treated as dynamic.
  const materials = new Map(candidates.map(m => [m, m.material]));
  setTimeout(() => {
    const groups = new Map();
    for (const m of candidates) {
      m.updateMatrix();
      if (m.parent !== root || !m.visible || m.material !== materials.get(m) || !m.matrix.equals(snapshot.get(m))) continue;
      const g = m.geometry;
      g.computeBoundingBox();
      const key = [g.type, g.attributes.position.count, ...g.boundingBox.min.toArray(), ...g.boundingBox.max.toArray(),
        JSON.stringify(g.parameters || g.uuid), m.material.uuid, m.castShadow, m.receiveShadow, m.renderOrder,
        Math.floor(m.position.x / 200), Math.floor(m.position.z / 200)].join('|');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(m);
    }
    for (const list of groups.values()) {
      if (list.length < 4) continue;
      const first = list[0];
      const batch = new THREE.InstancedMesh(first.geometry, first.material, list.length);
      batch.castShadow = first.castShadow;
      batch.receiveShadow = first.receiveShadow;
      batch.renderOrder = first.renderOrder;
      list.forEach((m, i) => {
        batch.setMatrixAt(i, m.matrix);
        m.visible = false;
      });
      batch.computeBoundingSphere();
      root.add(batch);
    }
  }, 3000);
}
