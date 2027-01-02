import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { upgradeCars } from './vehicles.js';
import { upgradeGeometry } from './upgrade-geometry.js';

// High-poly player car: "Car Concept" by Eric Chadwick, (c) 2024 Darmstadt Graphics Group GmbH, CC BY 4.0.
export function upgradeHeroCar(car, renderer) {
  let root = car;
  while (root.parent) root = root.parent;
  upgradeGeometry(root);
  new GLTFLoader().loadAsync('assets/hero/CarConcept.glb').then(({ scene: model }) => {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    model.traverse(node => {
      if (!node.isMesh) return;
      node.castShadow = true;
      for (const material of [].concat(node.material)) {
        material.envMap = envMap;
        // Transmission needs an extra render pass; too costly on phones.
        if (material.transmission > 0) {
          material.transmission = 0;
          material.transparent = true;
          material.opacity = 0.35;
        }
      }
    });
    const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
    if (size.x > size.z) model.rotation.y = Math.PI / 2;
    model.scale.setScalar(4.4 / Math.max(size.x, size.z));
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.set(-center.x, -box.min.y, -center.z);
    for (const child of car.children) child.visible = false;
    car.add(model);
    car.userData.wheels = [];
  }).catch(error => {
    console.warn('PaceCity hero car unavailable:', error);
    upgradeCars([car]);
  });
}
