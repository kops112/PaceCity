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
}
