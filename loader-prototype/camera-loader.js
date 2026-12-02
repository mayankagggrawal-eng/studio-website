import * as THREE from "three";

const canvas = document.querySelector("#camera-scene");
const statusLine = document.querySelector("#sequence-status");
const brand = document.querySelector(".brand-lockup");

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0b0c0e, 0.035);
const camera = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 0, 13);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;

scene.add(new THREE.HemisphereLight(0xb8b5aa, 0x17130d, 1.35));
const key = new THREE.DirectionalLight(0xffe2a3, 3.2); key.position.set(-4, 5, 8); scene.add(key);
const rim = new THREE.PointLight(0xd7a84b, 95, 18); rim.position.set(4, 1, -1); scene.add(rim);
const front = new THREE.PointLight(0xffffff, 24, 12); front.position.set(0, 1, 8); scene.add(front);

const gold = new THREE.MeshStandardMaterial({ color: 0xb28a42, metalness: .88, roughness: .25 });
const darkMetal = new THREE.MeshStandardMaterial({ color: 0x17191b, metalness: .82, roughness: .3 });
const black = new THREE.MeshStandardMaterial({ color: 0x080a0c, metalness: .48, roughness: .42 });
const rubber = new THREE.MeshStandardMaterial({ color: 0x090a0b, metalness: .08, roughness: .88 });
const glass = new THREE.MeshPhysicalMaterial({ color: 0x17252a, metalness: .35, roughness: .08, transmission: .18, transparent: true, opacity: .9, clearcoat: 1, reflectivity: 1 });
const lensCore = new THREE.MeshPhysicalMaterial({ color: 0x03070b, metalness: .55, roughness: .12, clearcoat: 1, emissive: 0x071018, emissiveIntensity: .55 });

const cameraRig = new THREE.Group(); scene.add(cameraRig);
const bodyGeo = new THREE.BoxGeometry(5.2, 3.05, .9, 8, 6, 2);
const body = new THREE.Mesh(bodyGeo, darkMetal); body.position.z = -.15; cameraRig.add(body);
const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(5.05,2.88,.12),black); frontPlate.position.z=.34; cameraRig.add(frontPlate);
const grip = new THREE.Mesh(new THREE.BoxGeometry(.82,2.55,.92),rubber); grip.position.set(-2.05,-.02,.43); cameraRig.add(grip);
for(let i=0;i<11;i++){const rib=new THREE.Mesh(new THREE.BoxGeometry(.035,2.25,.025),darkMetal);rib.position.set(-2.43+i*.075,0,.91);cameraRig.add(rib)}
const prism = new THREE.Mesh(new THREE.BoxGeometry(1.8,.48,.8),darkMetal);prism.position.set(-.2,1.72,-.02);cameraRig.add(prism);
const hotshoe = new THREE.Mesh(new THREE.BoxGeometry(.8,.09,.48),gold);hotshoe.position.set(-.2,2.02,.08);cameraRig.add(hotshoe);
const topDial = new THREE.Mesh(new THREE.CylinderGeometry(.27,.27,.16,48),gold);topDial.rotation.z=Math.PI/2;topDial.position.set(1.55,1.6,.1);cameraRig.add(topDial);
const shutter = new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.12,40),gold);shutter.rotation.z=Math.PI/2;shutter.position.set(2.05,1.55,.22);cameraRig.add(shutter);
const viewfinder = new THREE.Mesh(new THREE.BoxGeometry(.58,.38,.16),black);viewfinder.position.set(-.2,1.72,.48);cameraRig.add(viewfinder);
const badge = new THREE.Mesh(new THREE.BoxGeometry(.75,.12,.035),gold);badge.position.set(1.45,-1.23,.43);cameraRig.add(badge);

const lens = new THREE.Group(); cameraRig.add(lens);
const lensParts=[];
function barrel(radius,depth,z,material,inner=radius*.82){
 const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,depth,96,1,true),material);
 mesh.rotation.x=Math.PI/2;mesh.position.z=z;lens.add(mesh);lensParts.push(mesh);return mesh;
}
function ring(radius,tube,z,material){
 const mesh=new THREE.Mesh(new THREE.TorusGeometry(radius,tube,12,96),material);
 mesh.position.z=z;lens.add(mesh);lensParts.push(mesh);return mesh;
}
const lensBase=barrel(1.38,.95,.88,darkMetal);
barrel(1.28,.62,1.35,black);
ring(1.39,.075,.94,gold);
ring(1.29,.035,1.55,gold);
ring(1.17,.045,1.72,darkMetal);
barrel(1.12,.38,1.65,darkMetal);
ring(1.08,.055,1.88,gold);
const frontGlass=new THREE.Mesh(new THREE.CircleGeometry(1.02,96),glass);frontGlass.position.z=1.92;lens.add(frontGlass);lensParts.push(frontGlass);
const innerGlass=new THREE.Mesh(new THREE.CircleGeometry(.78,96),lensCore);innerGlass.position.z=1.935;lens.add(innerGlass);lensParts.push(innerGlass);
const reflection=new THREE.Mesh(new THREE.CircleGeometry(.28,64),new THREE.MeshBasicMaterial({color:0x49606a,transparent:true,opacity:.24}));reflection.position.set(-.3,.32,1.95);lens.add(reflection);
const apertureGroup=new THREE.Group();apertureGroup.position.z=1.96;lens.add(apertureGroup);
for(let i=0;i<9;i++){const blade=new THREE.Mesh(new THREE.ShapeGeometry(makeBlade()),new THREE.MeshStandardMaterial({color:0x35312a,metalness:.8,roughness:.3,side:THREE.DoubleSide}));blade.rotation.z=i*Math.PI*2/9;blade.scale.setScalar(.72);apertureGroup.add(blade)}
function makeBlade(){const s=new THREE.Shape();s.moveTo(-.12,-.55);s.lineTo(.22,-.38);s.lineTo(.52,.22);s.lineTo(.18,.48);s.lineTo(-.2,.1);s.closePath();return s}

lens.position.set(0,0,0);
const assembly = new THREE.Group(); cameraRig.add(assembly);
// Fine engraved index marks around the front bezel.
for(let i=0;i<48;i++){const a=i/48*Math.PI*2;const tick=new THREE.Mesh(new THREE.BoxGeometry(.018,i%4===0?.12:.055,.012),i%4===0?gold:darkMetal);tick.position.set(Math.cos(a)*1.22,Math.sin(a)*1.22,1.96);tick.rotation.z=a-Math.PI/2;lens.add(tick)}
cameraRig.scale.setScalar(.92);
cameraRig.position.y=.25;

const dust = new THREE.Group();scene.add(dust);
for(let i=0;i<75;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.008+Math.random()*.012,6,6),new THREE.MeshBasicMaterial({color:0xd6b36a,transparent:true,opacity:.25+Math.random()*.3}));p.position.set((Math.random()-.5)*12,(Math.random()-.5)*7,(Math.random()-.5)*4);dust.add(p)}

function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function animate(){
 requestAnimationFrame(animate);
 const t=(performance.now()-started)/1000;
 // The body glides in first; lens elements settle with small, damped mechanical offsets.
 const reveal=ease(Math.min(1,Math.max(0,(t-.25)/1.25)));
 cameraRig.position.z=-1.4+1.4*reveal;
 cameraRig.rotation.y=Math.sin(Math.min(1,t/3)*Math.PI)*-.045;
 cameraRig.rotation.x=Math.sin(t*.7)*.008;
 lens.position.z=1.0*(1-ease(Math.min(1,Math.max(0,(t-1.0)/1.15))));
 lens.scale.setScalar(.9+.1*ease(Math.min(1,Math.max(0,(t-1.0)/1.15))));
 apertureGroup.scale.setScalar(.12+.88*ease(Math.min(1,Math.max(0,(t-2.05)/.9))));
 const shimmer=1+Math.sin(t*2.2)*.06;
 rim.intensity=95*shimmer;
 dust.rotation.y=t*.018;
 if(t>2.65&&!brand.classList.contains("reveal")){brand.classList.add("reveal");statusLine.textContent="NEW PRATIBHA DIGITAL STUDIO"}
 if(t>4.2)statusLine.textContent="CAPTURING TIMELESS MEMORIES";
 renderer.render(scene,camera);
}
const started=performance.now();animate();

addEventListener("resize",()=>{
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
});
