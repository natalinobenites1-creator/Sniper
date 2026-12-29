import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const game = document.querySelector('#game');
const loading = document.querySelector('#loading');
const scoreEl = document.querySelector('#score');
const ammoEl = document.querySelector('#ammo');
const message = document.querySelector('#message');
const result = document.querySelector('#result');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aa9b1);
scene.fog = new THREE.Fog(0x9aa9b1, 28, 95);

const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.1, 140);
camera.position.set(0, 1.7, 8);

const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
game.insertBefore(renderer.domElement, game.firstChild);

scene.add(new THREE.HemisphereLight(0xdceaff, 0x44403a, 2.0));
const sun = new THREE.DirectionalLight(0xffd4a3, 3.0);
sun.position.set(-12, 22, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(1024,1024);
scene.add(sun);

const mat = (color, roughness=0.85) => new THREE.MeshStandardMaterial({color, roughness});
const ground = new THREE.Mesh(new THREE.PlaneGeometry(150,150), mat(0x555950));
ground.rotation.x = -Math.PI/2;
ground.position.y = -0.06;
ground.receiveShadow = true;
scene.add(ground);

function box(w,h,d,x,y,z,color){
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));
  m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; scene.add(m); return m;
}
// Training yard: concrete barriers, industrial buildings and distant skyline.
box(34,8,3,0,4,-25,0x555b5d);
box(10,12,7,-17,6,-34,0x62666a);
box(12,15,8,17,7.5,-38,0x4e555a);
box(7,5,5,-7,2.5,-19,0x77766e);
box(8,4,4,9,2,-22,0x6d716c);
for(let i=0;i<7;i++){
  const x=-25+i*8;
  box(1.1,5+Math.random()*8,2,x,2.5+Math.random()*4,-48,0x59636a);
}
for(let i=0;i<5;i++){
  box(3,1.5,1.3,-14+i*7,.75,-9,0x777b78);
}
// Warm sky glow and industrial lights.
const sunBall = new THREE.Mesh(new THREE.SphereGeometry(2.4,20,16),new THREE.MeshBasicMaterial({color:0xffb77d}));
sunBall.position.set(-20,19,-55); scene.add(sunBall);

const targets=[];
const targetMaterial=mat(0xb72f2c,0.55);
const ringMaterial=new THREE.MeshStandardMaterial({color:0xe9ded0,roughness:.4});
function makeTarget(x,y,z){
  const group=new THREE.Group();
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.12,32),targetMaterial);
  body.rotation.x=Math.PI/2; body.castShadow=true; group.add(body);
  const inner=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.125,32),ringMaterial);
  inner.rotation.x=Math.PI/2; inner.position.z=-.008; group.add(inner);
  const bull=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.13,24),mat(0x25282b,.4));
  bull.rotation.x=Math.PI/2; bull.position.z=-.012; group.add(bull);
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.6,10),mat(0x353b3e));
  post.position.y=-1.05; group.add(post);
  group.position.set(x,y,z); group.userData.hit=false; scene.add(group); targets.push(group);
}
[[-7,2.4,-17],[-3.3,2.8,-21],[1,2.3,-18],[5.5,3,-24],[10,2.6,-20]].forEach(p=>makeTarget(...p));

let yaw=0, pitch=0, ammo=5, hits=0, dragging=false, lastX=0, lastY=0;
const raycaster=new THREE.Raycaster();
const center=new THREE.Vector2(0,0);

function updateCamera(){
  camera.rotation.order='YXZ';
  camera.rotation.y=yaw;
  camera.rotation.x=pitch;
}
function look(dx,dy){
  yaw -= dx*0.004;
  pitch -= dy*0.004;
  pitch=Math.max(-1.15,Math.min(1.15,pitch));
  updateCamera();
}
renderer.domElement.addEventListener('pointerdown',e=>{
  dragging=true; lastX=e.clientX; lastY=e.clientY;
  renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener('pointermove',e=>{
  if(!dragging)return;
  const dx=e.clientX-lastX,dy=e.clientY-lastY;
  lastX=e.clientX;lastY=e.clientY;look(dx,dy);
});
renderer.domElement.addEventListener('pointerup',()=>dragging=false);
renderer.domElement.addEventListener('pointercancel',()=>dragging=false);

function fire(){
  if(result.classList.contains('hidden')===false)return;
  if(ammo<=0){message.textContent='SEM MUNIÇÃO — RECARREGUE';return;}
  ammo--; ammoEl.textContent=String(ammo).padStart(2,'0')+' / 05';
  raycaster.setFromCamera(center,camera);
  const available=targets.filter(t=>!t.userData.hit);
  const meshes=[];
  available.forEach(t=>t.traverse(o=>{if(o.isMesh)meshes.push(o)}));
  const hit=raycaster.intersectObjects(meshes,false)[0];
  if(hit){
    let target=hit.object;
    while(target.parent && !targets.includes(target))target=target.parent;
    if(targets.includes(target)&&!target.userData.hit){
      target.userData.hit=true; target.visible=false; hits++;
      scoreEl.textContent=hits+' / 5';
      message.textContent='ALVO ELIMINADO';
      if(hits===5){result.classList.remove('hidden');}
    }
  } else message.textContent='DISPARO — TENTE NOVAMENTE';
  setTimeout(()=>{if(hits<5)message.textContent='ARRASTE PARA MIRAR E TOQUE EM DISPARAR';},1100);
}
function reload(){
  ammo=5;ammoEl.textContent='05 / 05';message.textContent='CARREGADOR COMPLETO';
}
document.querySelector('#fire').addEventListener('pointerdown',e=>{e.preventDefault();fire()});
document.querySelector('#reload').addEventListener('pointerdown',e=>{e.preventDefault();reload()});
document.querySelector('#again').addEventListener('click',()=>{
  hits=0;ammo=5;scoreEl.textContent='0 / 5';ammoEl.textContent='05 / 05';
  targets.forEach(t=>{t.visible=true;t.userData.hit=false});
  result.classList.add('hidden');message.textContent='ARRASTE PARA MIRAR E TOQUE EM DISPARAR';
  yaw=0;pitch=0;updateCamera();
});

function animate(){
  requestAnimationFrame(animate);
  renderer.render(scene,camera);
}
addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
});
updateCamera();animate();
loading.style.display='none';
message.textContent='ARRASTE PARA MIRAR E TOQUE EM DISPARAR';
