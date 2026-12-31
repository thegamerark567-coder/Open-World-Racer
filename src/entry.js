import * as THREE from 'three';

const originalRender = THREE.WebGLRenderer.prototype.render;
const seeded = (seed) => { let s=seed>>>0; return () => ((s=(s*1664525+1013904223)>>>0)/4294967296); };

function texture(draw, rx=1, ry=1) {
  const canvas=document.createElement('canvas'); canvas.width=512; canvas.height=512;
  const ctx=canvas.getContext('2d'); draw(ctx,512,512);
  const map=new THREE.CanvasTexture(canvas); map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping; map.repeat.set(rx,ry); map.anisotropy=4;
  return map;
}
function makeGround() {
  const rnd=seeded(41);
  return texture((c,w,h)=>{
    c.fillStyle='#667b48'; c.fillRect(0,0,w,h);
    for(let i=0;i<30000;i++){const v=65+(rnd()*55|0);c.fillStyle='rgba('+v+','+(v+15)+','+(v*.55|0)+','+(0.07+rnd()*.18)+')';c.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*2);}
  },90,90);
}
function makeRoad() {
  const rnd=seeded(92);
  return texture((c,w,h)=>{
    c.fillStyle='#292e33';c.fillRect(0,0,w,h);
    for(let i=0;i<36000;i++){const v=70+(rnd()*75|0);c.fillStyle='rgba('+v+','+v+','+v+','+(0.07+rnd()*.17)+')';c.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2);}
  },2,1);
}
function addSky(scene) {
  const map=texture((c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#3474a6');g.addColorStop(.5,'#8dbbd2');g.addColorStop(.8,'#e6d8b7');g.addColorStop(1,'#f1d8aa');
    c.fillStyle=g;c.fillRect(0,0,w,h);
  });
  const sky=new THREE.Mesh(new THREE.SphereGeometry(1150,32,18),new THREE.MeshBasicMaterial({map,side:THREE.BackSide,depthWrite:false,fog:false}));
  sky.renderOrder=-1000;sky.frustumCulled=false;scene.add(sky);
}
function addClouds(scene) {
  const rnd=seeded(2026), mat=new THREE.MeshStandardMaterial({color:0xf4f5f0,roughness:1,transparent:true,opacity:.82});
  for(let i=0;i<18;i++){
    const group=new THREE.Group(), count=4+(rnd()*4|0);
    for(let j=0;j<count;j++){
      const puff=new THREE.Mesh(new THREE.SphereGeometry(8+rnd()*9,9,7),mat);
      puff.position.set((j-count/2)*10,rnd()*5,rnd()*8);puff.scale.set(1.5,.65,.8);group.add(puff);
    }
    group.position.set((rnd()-.5)*850,92+rnd()*48,-390+rnd()*850);group.scale.setScalar(.8+rnd()*.8);scene.add(group);
  }
}
function addRidge(scene,side,seed) {
  const nx=76,nz=58,w=340,d=920,positions=[],colors=[],indices=[];
  const low=new THREE.Color('#71865b'),high=new THREE.Color('#777c78');
  for(let iz=0;iz<=nz;iz++)for(let ix=0;ix<=nx;ix++){
    const u=ix/nx,v=iz/nz;
    const ridge=Math.pow(Math.max(0,Math.sin(u*Math.PI*3.1+seed)*.5+.5),2);
    const h=Math.max(1,4+Math.sin(u*8+seed)*8+Math.cos(v*7+seed)*5+ridge*(22+26*Math.sin(v*5+seed)**2));
    positions.push((u-.5)*w,h,(v-.5)*d);
    const col=low.clone().lerp(high,THREE.MathUtils.clamp((h-2)/65,0,1));colors.push(col.r,col.g,col.b);
    if(ix<nx&&iz<nz){const a=iz*(nx+1)+ix,b=a+1,c=a+nx+1,e=c+1;indices.push(a,c,b,b,c,e);}
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true}));
  mesh.position.set(side*255,-1.5,-120);mesh.receiveShadow=true;scene.add(mesh);
}
function addGrass(scene) {
  const rnd=seeded(707),geo=new THREE.ConeGeometry(.11,.55,3);geo.translate(0,.27,0);
  const grass=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:0x637d42,roughness:1}),900);
  const dummy=new THREE.Object3D();let n=0;
  for(let i=0;i<450;i++){
    const z=-490+rnd()*980,side=rnd()<.5?-1:1;
    const x=Math.sin(z*.0042)*19+Math.sin(z*.01)*5+side*(8+rnd()*42);
    for(let j=0;j<2;j++){
      dummy.position.set(x+side*j*(.2+rnd()*1.8),-.08,z+(j?rnd()*2-1:0));
      dummy.rotation.set(0,rnd()*Math.PI,(rnd()-.5)*.22);
      const s=.6+rnd()*1.1;dummy.scale.set(s,s,s);dummy.updateMatrix();grass.setMatrixAt(n++,dummy.matrix);
    }
  }
  grass.instanceMatrix.needsUpdate=true;scene.add(grass);
}
function upgrade(scene) {
  if(scene.userData.horizonVisualUpgrade)return;
  scene.userData.horizonVisualUpgrade=true;
  addSky(scene);addClouds(scene);addRidge(scene,-1,13);addRidge(scene,1,29);addGrass(scene);
  const ground=makeGround(),road=makeRoad();
  scene.traverse(o=>{
    if(!o.isMesh)return;
    const p=o.geometry?.parameters;
    if(p?.width===1600&&p?.height===1600)o.material=new THREE.MeshStandardMaterial({map:ground,roughness:1});
    if(p?.width===12.5&&p?.height===.16&&p?.depth===4.2)o.material=new THREE.MeshStandardMaterial({map:road,roughness:.96,metalness:.02});
  });
}
THREE.WebGLRenderer.prototype.render=function(scene,camera){if(scene?.isScene)upgrade(scene);return originalRender.call(this,scene,camera);};
await import('./main.js');
