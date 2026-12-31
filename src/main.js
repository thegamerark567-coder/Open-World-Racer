import * as THREE from 'three';
import './style.css';
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91c9ed);
scene.fog = new THREE.Fog(0x91c9ed, 150, 520);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 900);
const renderer = new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12;
document.body.prepend(renderer.domElement);
const mat=(color,roughness=1,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
scene.add(new THREE.HemisphereLight(0xd9efff,0x64734d,2));
const sun=new THREE.DirectionalLight(0xfff0d4,3.2); sun.position.set(-90,130,45); sun.castShadow=true; sun.shadow.mapSize.set(1536,1536); sun.shadow.camera.left=-110; sun.shadow.camera.right=110; sun.shadow.camera.top=110; sun.shadow.camera.bottom=-110; scene.add(sun);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(1200,1200),mat(0x658d50)); ground.rotation.x=-Math.PI/2; ground.position.y=-.15; ground.receiveShadow=true; scene.add(ground);
for(let ring=0;ring<2;ring++) for(let i=0;i<24;i++){const a=i/24*Math.PI*2,r=ring?370:250,h=48+(i*17%53)+ring*18;const m=new THREE.Mesh(new THREE.ConeGeometry(32+(i%4)*8,h,5),mat(ring?0x718b79:0x829b85));m.position.set(Math.cos(a)*r,h/2-5,Math.sin(a)*r-80);m.rotation.y=a;scene.add(m);}
function roadX(z){return Math.sin(z*.0042)*19+Math.sin(z*.010)*5;}
const roadGroup=new THREE.Group();scene.add(roadGroup);
for(let z=-360;z<360;z+=4){const mid=z+2,p=new THREE.Vector3(roadX(mid),.015,mid),angle=-(roadX(z+4)-roadX(z))/4;const seg=new THREE.Mesh(new THREE.BoxGeometry(12,.12,4.2),mat(0x30363b,.96));seg.position.copy(p);seg.rotation.y=angle;seg.receiveShadow=true;roadGroup.add(seg);if(Math.floor(z/12)%2===0){const dash=new THREE.Mesh(new THREE.BoxGeometry(.22,.025,4.4),mat(0xf6e7b5));dash.position.set(p.x,.09,p.z);dash.rotation.y=angle;roadGroup.add(dash);}for(const side of [-1,1]){const line=new THREE.Mesh(new THREE.BoxGeometry(.16,.04,4.2),mat(0xf4f1dc));line.position.set(p.x+side*5.55,.1,p.z);line.rotation.y=angle;roadGroup.add(line);}}
const greens=[0x315f3b,0x477548,0x557d42,0x78934e];
for(let i=0;i<190;i++){const z=-340+Math.random()*680,side=Math.random()<.5?-1:1,x=roadX(z)+side*(13+Math.random()*52),h=3.5+Math.random()*5.5;const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,h*.55,6),mat(0x65452d));trunk.position.set(x,h*.275,z);trunk.castShadow=true;scene.add(trunk);const crown=new THREE.Mesh(new THREE.ConeGeometry(1.6+Math.random()*1.3,h,7),mat(greens[i%greens.length]));crown.position.set(x,h*.8,z);crown.castShadow=true;scene.add(crown);}
const booth=new THREE.Group();const boothBase=new THREE.Mesh(new THREE.BoxGeometry(13,3.5,7),mat(0xe8e1c8));boothBase.position.y=1.75;booth.add(boothBase);const roof=new THREE.Mesh(new THREE.BoxGeometry(14,.7,8),mat(0x1c5660,.7));roof.position.y=3.8;booth.add(roof);booth.position.set(roadX(-32)+19,0,-32);scene.add(booth);
for(let i=0;i<9;i++){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,5,6),mat(0xe8e8e8));pole.position.set(roadX(-32)+10+i*2.3,2.5,-47);scene.add(pole);const flag=new THREE.Mesh(new THREE.BoxGeometry(1.7,.75,.04),mat([0xe64d45,0xf2bd42,0x3c9c75][i%3]));flag.position.set(roadX(-32)+10.8+i*2.3,4.3,-47);scene.add(flag);}
const car=new THREE.Group(),red=mat(0xd92f27,.28,.55),glass=mat(0x142d3d,.18,.2),rubber=mat(0x101317);
const body=new THREE.Mesh(new THREE.BoxGeometry(2.05,.62,4.2),red);body.position.y=.78;body.castShadow=true;car.add(body);
const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.52,.65,1.9),glass);cabin.position.set(0,1.38,-.22);cabin.castShadow=true;car.add(cabin);
const hood=new THREE.Mesh(new THREE.BoxGeometry(1.85,.12,1.1),mat(0xe94a39,.25,.5));hood.position.set(0,1.1,-1.35);car.add(hood);
const wheels=[];for(const x of [-1.05,1.05])for(const z of [-1.35,1.35]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.3,18),rubber);w.rotation.z=Math.PI/2;w.position.set(x,.48,z);w.castShadow=true;car.add(w);wheels.push(w);}
const lampMat=new THREE.MeshStandardMaterial({color:0xfff2c2,emissive:0xffd77a,emissiveIntensity:1.3});for(const x of [-.68,.68]){const l=new THREE.Mesh(new THREE.BoxGeometry(.42,.18,.08),lampMat);l.position.set(x,.83,-2.12);car.add(l);}
car.position.set(roadX(0),0,0);scene.add(car);
const keys={left:false,right:false,gas:false,brake:false},keyMap={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'gas',w:'gas',ArrowDown:'brake',s:'brake'};
addEventListener('keydown',e=>{const k=keyMap[e.key];if(k){keys[k]=true;e.preventDefault();}});addEventListener('keyup',e=>{const k=keyMap[e.key];if(k)keys[k]=false;});
document.querySelectorAll('[data-control]').forEach(b=>{const k=b.dataset.control;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;});['pointerup','pointercancel','pointerleave'].forEach(t=>b.addEventListener(t,e=>{e.preventDefault();keys[k]=false;}));});
let speed=0,steering=0,distance=0;const speedText=document.querySelector('#speed'),distanceText=document.querySelector('#distance'),clock=new THREE.Clock();const target=new THREE.Vector3();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if(keys.gas)speed+=34*dt;else speed-=8*dt;if(keys.brake)speed-=58*dt;speed=THREE.MathUtils.clamp(speed,0,235);const turn=(keys.left?1:0)-(keys.right?1:0);steering=THREE.MathUtils.damp(steering,turn,7,dt);car.rotation.y+=steering*(speed/235)*1.35*dt;const forward=new THREE.Vector3(-Math.sin(car.rotation.y),0,-Math.cos(car.rotation.y));car.position.addScaledVector(forward,speed*dt*.19);car.position.x=THREE.MathUtils.clamp(car.position.x,-90,90);distance+=speed*dt*.19;wheels.forEach(w=>w.rotation.x-=speed*dt*.04);target.set(car.position.x,2.8,car.position.z+8);camera.position.lerp(new THREE.Vector3(car.position.x,7.5,car.position.z+15),1-Math.exp(-3.5*dt));camera.lookAt(target);speedText.textContent=String(Math.round(speed)).padStart(3,'0');distanceText.textContent=(distance/1000).toFixed(1)+' KM';renderer.render(scene,camera);}
camera.position.set(0,7.5,15);animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));});
