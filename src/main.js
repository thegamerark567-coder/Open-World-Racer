import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import './style.css';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8fc8ed);
scene.fog = new THREE.FogExp2(0x9cc9dc, 0.00145);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 1200);
const mobile = matchMedia('(max-width: 700px)').matches || /Android|iPhone|iPad/i.test(navigator.userAgent);
const renderer = new THREE.WebGLRenderer({ antialias: !mobile, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.34, 0.42, 0.88);
composer.addPass(bloom);
composer.addPass(new OutputPass());
document.body.prepend(renderer.domElement);

const mat = (color, roughness = 1, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
scene.add(new THREE.HemisphereLight(0xdaf0ff, 0x536345, 2.0));
const sun = new THREE.DirectionalLight(0xffe2b2, 3.1);
sun.position.set(-100, 150, 45); sun.castShadow = true;
sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
sun.shadow.camera.left = -115; sun.shadow.camera.right = 115;
sun.shadow.camera.top = 115; sun.shadow.camera.bottom = -115;
sun.shadow.bias = -0.00025;
scene.add(sun);
const fill = new THREE.DirectionalLight(0x9fcfff, 0.7); fill.position.set(80, 45, -90); scene.add(fill);

const groundMat = mat(0x668b4b);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600, 1, 1), groundMat);
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.2; ground.receiveShadow = true; scene.add(ground);

function roadX(z) { return Math.sin(z * 0.0042) * 19 + Math.sin(z * 0.010) * 5; }
const roadGroup = new THREE.Group(); scene.add(roadGroup);
const asphalt = mat(0x252d34, 0.94), edgeMat = mat(0xf0eee4), dashMat = mat(0xf8e7a5);
for (let z = -500; z < 500; z += 4) {
  const mid = z + 2, p = new THREE.Vector3(roadX(mid), 0.015, mid);
  const angle = -(roadX(z + 4) - roadX(z)) / 4;
  const seg = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.16, 4.2), asphalt);
  seg.position.copy(p); seg.rotation.y = angle; seg.receiveShadow = true; roadGroup.add(seg);
  if (Math.floor(z / 12) % 2 === 0) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 4.1), dashMat);
    dash.position.set(p.x, 0.105, p.z); dash.rotation.y = angle; roadGroup.add(dash);
  }
  for (const side of [-1, 1]) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 4.1), edgeMat);
    line.position.set(p.x + side * 5.95, 0.12, p.z); line.rotation.y = angle; roadGroup.add(line);
  }
}

// Distant layered mountain ranges create depth without expensive geometry.
for (let layer = 0; layer < 3; layer++) {
  const count = 34, radius = 250 + layer * 95;
  for (let i = 0; i < count; i++) {
    const a = i / count * Math.PI * 2;
    const h = 34 + Math.random() * (layer === 0 ? 65 : 48);
    const mountain = new THREE.Mesh(new THREE.ConeGeometry(34 + Math.random() * 34, h, 6), mat([0x668d83, 0x789a91, 0x9aafa8][layer]));
    mountain.position.set(Math.cos(a) * radius, h / 2 - 2, Math.sin(a) * radius - 130);
    mountain.rotation.y = Math.random() * 2; scene.add(mountain);
  }
}

// Rolling green foothills and roadside vegetation.
const hillMats = [mat(0x719a55), mat(0x7fa65e), mat(0x5f874c)];
for (let i = 0; i < 95; i++) {
  const z = -480 + Math.random() * 960, side = Math.random() < 0.5 ? -1 : 1;
  const r = 12 + Math.random() * 34, h = 5 + Math.random() * 18;
  const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 9, 7), hillMats[i % 3]);
  hill.scale.set(r * 1.8, h, r * 1.4);
  hill.position.set(roadX(z) + side * (24 + Math.random() * 105), h * 0.65 - 1, z);
  hill.receiveShadow = true; scene.add(hill);
}
const trunkMat = mat(0x65442d), leafMats = [mat(0x2f6942), mat(0x477d46), mat(0x6e9148)];
for (let i = 0; i < 230; i++) {
  const z = -480 + Math.random() * 960, side = Math.random() < 0.5 ? -1 : 1;
  const x = roadX(z) + side * (10 + Math.random() * 105);
  const h = 3.5 + Math.random() * 5.5;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.23, h, 5), trunkMat);
  trunk.position.set(x, h / 2, z); scene.add(trunk);
  const crown = new THREE.Mesh(new THREE.ConeGeometry(1.8 + Math.random() * 1.6, h * 0.9, 7), leafMats[i % 3]);
  crown.position.set(x, h * 1.12, z); crown.castShadow = true; scene.add(crown);
}

// Small rocks add texture along the shoulders.
const rockMat = mat(0x85877c);
for (let i = 0; i < 100; i++) {
  const z = -480 + Math.random() * 960, side = Math.random() < 0.5 ? -1 : 1;
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 + Math.random() * 1.2, 0), rockMat);
  rock.position.set(roadX(z) + side * (7 + Math.random() * 7), 0.35, z);
  rock.scale.y = 0.55; scene.add(rock);
}

// Festival gate and colourful flags.
const booth = new THREE.Group();
const base = new THREE.Mesh(new THREE.BoxGeometry(13, 3.5, 7), mat(0xe6e2d2)); base.position.y = 1.75; booth.add(base);
const roof = new THREE.Mesh(new THREE.BoxGeometry(14, 0.7, 8), mat(0x183f51, 0.65)); roof.position.y = 3.85; booth.add(roof);
booth.position.set(roadX(-32) + 19, 0, -32); scene.add(booth);
for (let i = 0; i < 11; i++) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 5, 6), mat(0xe8e8e8));
  pole.position.set(roadX(-32) + 10 + i * 2.3, 2.5, -47); scene.add(pole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.75), new THREE.MeshStandardMaterial({ color: [0xe64d45, 0xf2bd42, 0x3c9c75][i % 3], side: THREE.DoubleSide }));
  flag.position.set(roadX(-32) + 10.8 + i * 2.3, 4.25, -47); scene.add(flag);
}

// Detailed original sports coupe, built from lightweight meshes.
const car = new THREE.Group(); scene.add(car);
const red = new THREE.MeshPhysicalMaterial({ color: 0xd92725, roughness: 0.27, metalness: 0.58, clearcoat: 0.9, clearcoatRoughness: 0.18 });
const glass = new THREE.MeshPhysicalMaterial({ color: 0x142d3b, roughness: 0.13, metalness: 0.25, transparent: true, opacity: 0.88 });
const black = mat(0x11161a, 0.55), rubber = mat(0x080b0e), chrome = mat(0xaab8c1, 0.22, 0.8);
const body = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.62, 4.25), red); body.position.y = 0.78; body.castShadow = true; car.add(body);
const lower = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.25, 4.1), black); lower.position.y = 0.53; car.add(lower);
const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.66, 1.95), glass); cabin.position.set(0, 1.35, -0.12); cabin.castShadow = true; car.add(cabin);
const carRoof = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.1, 1.7), red); carRoof.position.set(0, 1.7, -0.1); car.add(carRoof);
for (const x of [-1, 1]) {
  const side = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.23, 2.15), red); side.position.set(x * 1.02, 1.12, -0.1); car.add(side);
  const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.13, 0.28), red); mirror.position.set(x * 1.12, 1.27, -0.8); car.add(mirror);
}
const wheels = [];
for (const x of [-1.08, 1.08]) for (const z of [-1.35, 1.35]) {
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.3, 24), rubber);
  tire.rotation.z = Math.PI / 2; tire.position.set(x, 0.48, z); tire.castShadow = true; car.add(tire); wheels.push(tire);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.315, 12), chrome);
  rim.rotation.z = Math.PI / 2; rim.position.copy(tire.position); car.add(rim);
}
const lamp = new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffd27a, emissiveIntensity: 1.8 });
const tail = new THREE.MeshStandardMaterial({ color: 0xff2424, emissive: 0xff0000, emissiveIntensity: 1.2 });
for (const x of [-0.68, 0.68]) {
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.06), lamp); head.position.set(x, 0.9, -2.14); car.add(head);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.13, 0.06), tail); back.position.set(x, 0.9, 2.14); car.add(back);
}
const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.09, 0.28), black); spoiler.position.set(0, 1.28, 1.85); car.add(spoiler);
car.position.set(roadX(0), 0, 0);

const keys = { left: false, right: false, gas: false, brake: false };
const keyMap = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'gas', w: 'gas', ArrowDown: 'brake', s: 'brake' };
addEventListener('keydown', e => { const k = keyMap[e.key]; if (k) { keys[k] = true; e.preventDefault(); } });
addEventListener('keyup', e => { const k = keyMap[e.key]; if (k) keys[k] = false; });
document.querySelectorAll('[data-control]').forEach(b => {
  const k = b.dataset.control;
  b.addEventListener('pointerdown', e => { e.preventDefault(); keys[k] = true; b.setPointerCapture(e.pointerId); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => b.addEventListener(t, e => { e.preventDefault(); keys[k] = false; }));
});
let speed = 0, steering = 0, distance = 0;
const missionPanel = document.querySelector('#mission-panel');
const missionStatus = document.querySelector('#mission-status');
const missionCancel = document.querySelector('#mission-cancel');
const missionButtons = [...document.querySelectorAll('[data-mission]')];
let activeMission = null, missionElapsed = 0, missionProgress = 0, missionStartDistance = 0;
let speedHold = 0, checkpointGates = [];
function clearMissionGates() {
  checkpointGates.forEach(g => scene.remove(g));
  checkpointGates = [];
}
function finishMission(success, message) {
  activeMission = null; clearMissionGates();
  missionStatus.textContent = (success ? '🏁 MISSION COMPLETE — ' : 'MISSION ENDED — ') + message;
  missionCancel.hidden = true;
  missionButtons.forEach(b => b.disabled = false);
}
function startMission(type) {
  clearMissionGates();
  activeMission = type; missionElapsed = 0; missionProgress = 0;
  missionStartDistance = distance; speedHold = 0;
  missionButtons.forEach(b => b.disabled = true);
  missionCancel.hidden = false;
  if (type === 'sprint') {
    for (let i = 1; i <= 4; i++) {
      const z = car.position.z - i * 58;
      const gate = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.32, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0x53f0b4, transparent: true, opacity: 0.88 }));
      gate.position.set(roadX(z), 4.6, z); scene.add(gate); checkpointGates.push(gate);
    }
    missionStatus.textContent = 'ROAD RUSH: pass all 4 glowing gates. Time limit: 90 seconds.';
  } else if (type === 'speed') {
    missionStatus.textContent = 'VELOCITY: keep your speed at 150 km/h or higher for 8 seconds.';
  } else {
    missionStatus.textContent = 'LONG RUN: cover 1.2 km. Keep moving and enjoy the route.';
  }
}
missionButtons.forEach(b => b.addEventListener('click', () => startMission(b.dataset.mission)));
missionCancel.addEventListener('click', () => {
  activeMission = null; clearMissionGates(); missionCancel.hidden = true;
  missionStatus.textContent = 'Mission abandoned. Free roam resumed.';
  missionButtons.forEach(b => b.disabled = false);
});
function updateMission(dt) {
  if (!activeMission) return;
  missionElapsed += dt;
  if (activeMission === 'sprint') {
    const gate = checkpointGates[missionProgress];
    if (gate && car.position.z <= gate.position.z + 1) {
      if (Math.abs(car.position.x - gate.position.x) < 8.5) {
        gate.material.color.setHex(0xffd45b); gate.visible = false; missionProgress++;
        missionStatus.textContent = 'ROAD RUSH: checkpoint ' + missionProgress + '/4 — ' + Math.ceil(90 - missionElapsed) + 's left.';
        if (missionProgress === 4) { finishMission(true, 'All four checkpoints cleared in ' + missionElapsed.toFixed(1) + 's.'); return; }
      } else {
        finishMission(false, 'You missed a checkpoint. Try the sprint again.');
        return;
      }
    }
    if (missionElapsed >= 90) finishMission(false, 'The 90-second limit expired.');
  } else if (activeMission === 'speed') {
    speedHold = speed >= 150 ? speedHold + dt : 0;
    missionStatus.textContent = 'VELOCITY: ' + speedHold.toFixed(1) + ' / 8.0 seconds at 150+ km/h';
    if (speedHold >= 8) finishMission(true, 'Speed target held for 8 seconds.');
    else if (missionElapsed >= 75) finishMission(false, 'Time ran out before the speed target was held.');
  } else if (activeMission === 'distance') {
    const travelled = distance - missionStartDistance;
    missionStatus.textContent = 'LONG RUN: ' + Math.min(1.2, travelled / 1000).toFixed(2) + ' / 1.20 km';
    if (travelled >= 1200) finishMission(true, 'You completed the 1.2 km open-road run.');
    else if (missionElapsed >= 180) finishMission(false, 'The 3-minute time limit expired.');
  }
}

const speedText = document.querySelector('#speed'), distanceText = document.querySelector('#distance');
const clock = new THREE.Clock(), look = new THREE.Vector3();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.035);
  speed += (keys.gas ? 46 : -10) * dt;
  if (keys.brake) speed -= 78 * dt;
  speed = THREE.MathUtils.clamp(speed, 0, 245);
  const turn = (keys.left ? 1 : 0) - (keys.right ? 1 : 0);
  steering = THREE.MathUtils.damp(steering, turn, 7, dt);
  car.rotation.y += steering * (speed / 245) * 1.35 * dt;
  const forward = new THREE.Vector3(-Math.sin(car.rotation.y), 0, -Math.cos(car.rotation.y));
  car.position.addScaledVector(forward, speed * dt * 0.19);
  car.position.x = THREE.MathUtils.clamp(car.position.x, -145, 145);
  distance += speed * dt * 0.19;
  wheels.forEach(w => { w.rotation.x -= speed * dt * 0.04; });
  updateMission(dt);
  look.set(car.position.x, 2.7, car.position.z);
  const desired = new THREE.Vector3(car.position.x, 7.2, car.position.z + 15);
  camera.position.lerp(desired, 1 - Math.exp(-3.2 * dt)); camera.lookAt(look);
  speedText.textContent = String(Math.round(speed)).padStart(3, '0');
  distanceText.textContent = (distance / 1000).toFixed(1) + ' KM';
  composer.render();
}
camera.position.set(0, 7.2, 15); animate();
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.8));
});
