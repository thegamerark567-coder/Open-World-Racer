import * as THREE from 'three';
import './style.css';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc9df);
scene.fog = new THREE.Fog(0x9bc9df, 75, 260);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 500);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd8efff, 0x56634b, 2.0));
const sun = new THREE.DirectionalLight(0xfff0d2, 2.5);
sun.position.set(-35, 65, 25);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.MeshStandardMaterial({ color: 0x668b4c, roughness: 1 }));
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.08;
ground.receiveShadow = true;
scene.add(ground);

const roadMat = new THREE.MeshStandardMaterial({ color: 0x30343a, roughness: 0.95 });
const road = new THREE.Mesh(new THREE.PlaneGeometry(15, 420), roadMat);
road.rotation.x = -Math.PI / 2;
road.position.y = 0;
road.receiveShadow = true;
scene.add(road);

const edgeMat = new THREE.MeshStandardMaterial({ color: 0xe8e2ce });
for (const x of [-7.1, 7.1]) {
  const line = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 420), edgeMat);
  line.position.set(x, 0.035, 0);
  scene.add(line);
}
const dashMat = new THREE.MeshStandardMaterial({ color: 0xf4e7b5, emissive: 0x332b12 });
for (let z = -205; z < 210; z += 12) {
  const dash = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 5), dashMat);
  dash.position.set(0, 0.045, z);
  scene.add(dash);
}

const treeMats = [0x315f3b, 0x477548, 0x557d42].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 1 }));
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x62452c });
for (let i = 0; i < 115; i++) {
  const side = i % 2 ? 1 : -1;
  const z = -195 + Math.random() * 390;
  const x = side * (13 + Math.random() * 55);
  const h = 3 + Math.random() * 5;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.35, h, 6), trunkMat);
  trunk.position.set(x, h / 2, z);
  trunk.castShadow = true;
  scene.add(trunk);
  const crown = new THREE.Mesh(new THREE.ConeGeometry(1.7 + Math.random(), 4 + Math.random() * 2, 7), treeMats[i % treeMats.length]);
  crown.position.set(x, h + 2, z);
  crown.castShadow = true;
  scene.add(crown);
}

const car = new THREE.Group();
const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe43d32, metalness: 0.55, roughness: 0.32 });
const glassMat = new THREE.MeshStandardMaterial({ color: 0x172b3a, metalness: 0.25, roughness: 0.2 });
const body = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.62, 4.1), bodyMat);
body.position.y = 0.75;
body.castShadow = true;
car.add(body);
const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.62, 1.9), glassMat);
cabin.position.set(0, 1.32, -0.25);
cabin.castShadow = true;
car.add(cabin);
const wheelMat = new THREE.MeshStandardMaterial({ color: 0x101215, roughness: 0.9 });
for (const x of [-1.05, 1.05]) for (const z of [-1.35, 1.35]) {
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.28, 16), wheelMat);
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(x, 0.48, z);
  wheel.castShadow = true;
  car.add(wheel);
}
car.position.set(0, 0, 0);
scene.add(car);

const keys = { left: false, right: false, gas: false, brake: false };
const keyMap = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'gas', w: 'gas', ArrowDown: 'brake', s: 'brake' };
addEventListener('keydown', e => { const k = keyMap[e.key]; if (k) { keys[k] = true; e.preventDefault(); } });
addEventListener('keyup', e => { const k = keyMap[e.key]; if (k) keys[k] = false; });
document.querySelectorAll('[data-control]').forEach(button => {
  const k = button.dataset.control;
  const on = e => { e.preventDefault(); keys[k] = true; };
  const off = e => { e.preventDefault(); keys[k] = false; };
  button.addEventListener('pointerdown', on);
  button.addEventListener('pointerup', off);
  button.addEventListener('pointercancel', off);
  button.addEventListener('pointerleave', off);
});

let speed = 0;
let steering = 0;
const clock = new THREE.Clock();
const speedText = document.querySelector('#speed');
const loading = document.querySelector('#loading');

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.04);
  if (keys.gas) speed += 24 * dt;
  else speed -= 7 * dt;
  if (keys.brake) speed -= 38 * dt;
  speed = THREE.MathUtils.clamp(speed, 0, 190);
  const steerTarget = (keys.left ? 1 : 0) - (keys.right ? 1 : 0);
  steering = THREE.MathUtils.damp(steering, steerTarget, 7, dt);
  car.rotation.y += steering * (speed / 190) * 1.5 * dt;
  car.position.x -= Math.sin(car.rotation.y) * speed * dt * 0.055;
  car.position.z -= Math.cos(car.rotation.y) * speed * dt * 0.22;
  car.position.x = THREE.MathUtils.clamp(car.position.x, -5.3, 5.3);
  const target = new THREE.Vector3(car.position.x, 3.4, car.position.z + 8.5);
  camera.position.lerp(new THREE.Vector3(car.position.x, 7.2, car.position.z + 13.5).applyAxisAngle(new THREE.Vector3(0,1,0), car.rotation.y), 1 - Math.exp(-4 * dt));
  camera.lookAt(target);
  speedText.textContent = String(Math.round(speed)).padStart(3, '0');
  if (loading) loading.style.display = 'none';
  renderer.render(scene, camera);
}
animate();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
});