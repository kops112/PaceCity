import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MODELS = {
  sedan: ['sedan-sports', 4.15],
  sport: ['sedan-sports', 4.35],
  hatchback: ['sedan-sports', 3.75],
  suv: ['suv-luxury', 4.35],
  van: ['van', 4.5]
};

export function upgradeCars(cars) {
  const loader = new GLTFLoader();
  const cache = {};
  for (const car of cars) {
    const [file, length] = MODELS[car.userData.vehicleStyle] || MODELS.sedan;
    cache[file] ||= loader.loadAsync(`assets/vehicles/${file}.glb`);
    cache[file].then(({ scene }) => {
      const model = scene.clone(true);
      const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
      model.scale.setScalar(length / size.z);
      model.position.y = -new THREE.Box3().setFromObject(model).min.y;
      for (const child of car.children) child.visible = false;
      car.add(model);
      const wheels = [];
      model.traverse(node => { if (node.name.startsWith('wheel')) wheels.push(node); });
      car.userData.wheels = wheels;
    }).catch(error => console.warn('PaceCity vehicle model unavailable:', error));
  }
}
