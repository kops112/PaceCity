import * as THREE from 'three';

const SP = 110, GRID = 9, EDGE = GRID * SP + 9;
const TURN = [0, Math.PI, Math.PI / 2, -Math.PI / 2]; // approaches: +z, -z, +x, -x

function noise(draw) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Local frame per approach: +z points away from the junction, +x is the incoming half.
export function buildKoreanRoads({ scene, city, lineMat, curbMat, edgeLineMat, signalMeshes, trafficSignals, now }) {
  for (const o of [...city.children]) if ([lineMat, curbMat, edgeLineMat].includes(o.material)) o.visible = false;
  for (const o of signalMeshes) o.visible = false;

  const wear = noise(g => {
    g.fillStyle = '#eee'; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = `rgba(60,60,60,${Math.random() * 0.35})`;
      g.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
    }
  });
  const crack = noise(g => {
    g.strokeStyle = 'rgba(8,8,8,.85)'; g.lineWidth = 1.2;
    for (let n = 0; n < 4; n++) {
      let x = 64, y = 64;
      g.beginPath(); g.moveTo(x, y);
      for (let i = 0; i < 9; i++) g.lineTo(x += Math.random() * 20 - 10 + (n - 1.5) * 4, y += (n % 2 ? 7 : -7));
      g.stroke();
    }
  });
  const std = (color, extra = {}, offset = -4) => new THREE.MeshStandardMaterial({ color, roughness: 0.65, polygonOffset: true, polygonOffsetFactor: offset / 2, polygonOffsetUnits: offset, ...extra });
  const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const box = new THREE.BoxGeometry(1, 1, 1);
  const disc = new THREE.CircleGeometry(0.5, 24).rotateX(-Math.PI / 2);
  const arrow = points => {
    const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
    return new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2);
  };
  const straight = arrow([[0, 2.4], [-0.6, 1.1], [-0.18, 1.1], [-0.18, -2], [0.18, -2], [0.18, 1.1], [0.6, 1.1]]);
  const left = arrow([[0.18, -2], [0.18, 1.3], [-0.4, 1.3], [-0.4, 1.9], [-1.2, 1.1], [-0.4, 0.3], [-0.4, 0.9], [-0.18, 0.9], [-0.18, -2]]);

  const white = std(0xe9e9e2, { map: wear }), yellow = std(0xe8ad18, { map: wear });
  const track = std(0x050505, { transparent: true, opacity: 0.22, depthWrite: false }, -2);
  const patch = std(0x17191b, { map: wear, roughness: 0.9 }, -2);
  const cracks = std(0xffffff, { map: crack, transparent: true, depthWrite: false }, -3);
  const iron = std(0x33373a, { metalness: 0.8, roughness: 0.45 });
  const concrete = std(0xa8aaa6, { roughness: 0.9 }, 0), metal = std(0x50585e, { metalness: 0.7, roughness: 0.4 }, 0);
  const dark = std(0x111416, {}, 0), post = std(0xd8772a, {}, 0);
  const lamp = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });

  const batches = new Map(), dummy = new THREE.Object3D(), frame = new THREE.Object3D();
  // place() records an instance in approach-local coordinates and returns its index.
  const place = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0) => {
    const key = geo.uuid + mat.uuid;
    if (!batches.has(key)) batches.set(key, { geo, mat, list: [] });
    dummy.position.set(x, y, z); dummy.rotation.set(0, ry, 0); dummy.scale.set(sx, sy, sz); dummy.updateMatrix();
    frame.updateMatrix();
    const list = batches.get(key).list;
    list.push(new THREE.Matrix4().multiplyMatrices(frame.matrix, dummy.matrix));
    return [key, list.length - 1];
  };
  const signalled = new Map(trafficSignals.map(s => [`${s.ix},${s.iz}`, s]));
  const disk = new THREE.CircleGeometry(0.19, 20), turnLamp = new THREE.ShapeGeometry(new THREE.Shape(
    [[-0.2, 0], [0, 0.17], [0, 0.06], [0.2, 0.06], [0.2, -0.06], [0, -0.06], [0, -0.17]].map(p => new THREE.Vector2(...p))));
  const lamps = [];

  for (let ix = -GRID; ix <= GRID; ix++) for (let iz = -GRID; iz <= GRID; iz++) {
    const signal = signalled.get(`${ix},${iz}`);
    for (let a = 0; a < 4; a++) {
      frame.position.set(ix * SP, 0, iz * SP);
      frame.rotation.y = TURN[a];
      const probe = new THREE.Vector3(0, 0, 20).applyEuler(frame.rotation).add(frame.position);
      if (Math.max(Math.abs(probe.x), Math.abs(probe.z)) > EDGE) continue;

      // Zebra bars run parallel to traffic; stop line only on the incoming half.
      for (let x = -7.9; x <= 8; x += 1.05) place(flat, white, x, 0.056, 12, 0.5, 1, 4);
      place(flat, white, 3.8, 0.056, 15.4, 7.1, 1, 0.5);
      for (const side of [1, -1]) {
        place(flat, yellow, side * 0.17, 0.056, 35.5, 0.14, 1, 39);
        place(flat, white, side * 5, 0.056, 27, 0.14, 1, 22);
        for (let z = 41; z < 55; z += 8) place(flat, white, side * 5, 0.056, z, 0.14, 1, 3);
        place(flat, white, side * 7.35, 0.056, 34.5, 0.15, 1, 41);
        place(box, concrete, side * 8.8, 0.11, 34.5, 0.42, 0.26, 41);
        for (const lane of [2.9, 6.2]) for (const wheel of [-0.75, 0.75]) place(flat, track, side * lane + wheel, 0.047, 33, 0.42, 1, 44);
        place(box, post, side * 9.3, 0.5, 14.3, 0.18, 1, 0.18);
      }
      if (Math.random() < 0.3) place(flat, patch, Math.random() * 12 - 6, 0.048, 20 + Math.random() * 30, 2 + Math.random() * 2, 1, 3 + Math.random() * 5);
      if (Math.random() < 0.4) place(flat, cracks, Math.random() * 12 - 6, 0.05, 17 + Math.random() * 35, 3.5, 1, 5);
      if (Math.random() < 0.35) place(disc, iron, side4(), 0.058, 22 + Math.random() * 28, 0.9, 1, 0.9);
      if (!signal) continue;

      place(left, white, 2.6, 0.058, 22);
      place(straight, white, 6.2, 0.058, 22);
      // Far-side mast arm with a horizontal four-lamp head: red, yellow, left arrow, green.
      place(box, metal, 9.7, 3.25, -15, 0.28, 6.5, 0.28);
      place(box, metal, 6.4, 6.4, -15, 6.8, 0.16, 0.16);
      place(box, dark, 3.6, 6.05, -14.95, 2.3, 0.62, 0.35);
      const vertical = a < 2;
      [['red', disk, -0.81], ['yellow', disk, -0.27], ['left', turnLamp, 0.27], ['green', disk, 0.81]].forEach(([kind, geo, dx]) => {
        lamps.push({ signal, vertical, kind, ref: place(geo, lamp, 3.6 + dx, 6.05, -14.76) });
      });
      // Pedestrian heads at both ends of the crossing, facing each other.
      for (const side of [1, -1]) {
        place(box, metal, side * 9.6, 1.6, 12, 0.14, 3.2, 0.14);
        place(box, dark, side * 9.55, 2.9, 12, 0.25, 0.9, 0.46);
        for (const [kind, y] of [['stop', 3.12], ['walk', 2.7]]) {
          lamps.push({ signal, vertical: !vertical, kind, ref: place(disk, lamp, side * 9.41, y, 12, 1, 1, 1, -side * Math.PI / 2) });
        }
      }
    }
  }
  function side4() { return [-6.2, -2.9, 2.9, 6.2][Math.floor(Math.random() * 4)]; }

  const meshes = new Map();
  for (const [key, { geo, mat, list }] of batches) {
    const mesh = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.receiveShadow = mat !== lamp;
    mesh.computeBoundingSphere();
    meshes.set(key, mesh);
    scene.add(mesh);
  }

  const colors = { red: 0xff2a1f, yellow: 0xffb300, left: 0x18e07a, green: 0x18e07a, stop: 0xff2a1f, walk: 0x18e07a };
  const off = new THREE.Color(0x1c2022), color = new THREE.Color();
  const update = () => {
    for (const { signal, vertical, kind, ref: [key, index] } of lamps) {
      const phase = (now() + signal.offset) % 32;
      const t = vertical ? phase : (phase + 16) % 32;
      const on = {
        green: t < 8,
        yellow: (t >= 8 && t < 10) || (t >= 14 && t < 16),
        left: t >= 10 && t < 14,
        red: t >= 10 && !(t >= 14 && t < 16),
        walk: t < 5 || (t < 8 && Math.floor(now() * 2) % 2 === 0),
        stop: t >= 8
      }[kind];
      meshes.get(key).setColorAt(index, on ? color.set(colors[kind]) : off);
    }
    for (const mesh of meshes.values()) if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };
  update();
  setInterval(update, 250);
}
