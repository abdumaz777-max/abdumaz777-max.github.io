// 3D-сборка клавиатуры AULA Hero 68 HE по прокрутке (three.js)
import * as THREE from 'three';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';

const sec=document.getElementById('keyboards');
const stage=sec.querySelector('.stage');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), ease=t=>1-(1-t)**3, easeIO=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;

const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);

const scene=new THREE.Scene();
const pm=new THREE.PMREMGenerator(renderer);
scene.environment=pm.fromScene(new RoomEnvironment(renderer),.04).texture;
const cam=new THREE.PerspectiveCamera(28,1,.1,200);

const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(-8,18,10);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-14,right:14,top:10,bottom:-10,near:1,far:60});sun.shadow.radius=6;sun.shadow.bias=-.0004;
scene.add(sun,new THREE.HemisphereLight(0xffffff,0x334044,.6));
const ground=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.ShadowMaterial({opacity:.35}));
ground.rotation.x=-Math.PI/2;ground.position.y=-.56;ground.receiveShadow=true;scene.add(ground);

const M={
 case:new THREE.MeshPhysicalMaterial({color:0xf2f2ef,roughness:.42,clearcoat:.35,clearcoatRoughness:.4}),
 well:new THREE.MeshStandardMaterial({color:0xdcdcd8,roughness:.6}),
 pcb:new THREE.MeshStandardMaterial({color:0x17694a,roughness:.55,metalness:.1}),
 gold:new THREE.MeshStandardMaterial({color:0xd8b24a,roughness:.3,metalness:1}),
 chip:new THREE.MeshStandardMaterial({color:0x151719,roughness:.4}),
 plate:new THREE.MeshStandardMaterial({color:0xc3c8cc,roughness:.32,metalness:.9}),
 sw:new THREE.MeshStandardMaterial({color:0x24282c,roughness:.5}),
 stem:new THREE.MeshStandardMaterial({color:0x19c2b0,roughness:.35,emissive:0x0b6d63,emissiveIntensity:.6}),
 cap:new THREE.MeshPhysicalMaterial({color:0xf7f7f4,roughness:.58,sheen:.3}),
 glow:new THREE.MeshBasicMaterial({color:0x19e0cb,transparent:true,opacity:0})
};
const shadowed=o=>{o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});return o};

// раскладка 68 клавиш
const ROWS=[[1,1,1,1,1,1,1,1,1,1,1,1,1,2,1],[1.5,1,1,1,1,1,1,1,1,1,1,1,1,1.5,1],[1.75,1,1,1,1,1,1,1,1,1,1,1,2.25,1],[2.25,1,1,1,1,1,1,1,1,1,1,1.75,1,1],[1.25,1.25,1.25,6.25,1,1,1,1,1,1]];
const KEYS=[];ROWS.forEach((r,ri)=>{let x=-8;r.forEach(w=>{KEYS.push({x:x+w/2,z:-2+ri,w,ri,ci:(x+8)/16});x+=w})});

// детали: [объект, начало, конец, высота прилёта]
const parts=[];
const add=(o,a,b,h=9)=>{shadowed(o);o.userData.base=o.position.clone();scene.add(o);parts.push({o,a,b,h});return o};

const kase=new THREE.Group();
kase.add(new THREE.Mesh(new RoundedBoxGeometry(17,1,6,6,.38),M.case));
const well=new THREE.Mesh(new RoundedBoxGeometry(16.3,.2,5.3,3,.08),M.well);well.position.y=.42;kase.add(well);
add(kase,.04,.2,0);

const pcb=new THREE.Group();
pcb.add(new THREE.Mesh(new THREE.BoxGeometry(16.2,.08,5.2),M.pcb));
[[-6,-1.6,1,.6],[5.4,1.6,1.4,.8],[0,1.9,.7,.4]].forEach(([x,z,w,d])=>{const c=new THREE.Mesh(new THREE.BoxGeometry(w,.12,d),M.chip);c.position.set(x,.08,z);pcb.add(c)});
const pads=new THREE.InstancedMesh(new THREE.CylinderGeometry(.09,.09,.03,10),M.gold,KEYS.length*2);
KEYS.forEach((k,i)=>{const m=new THREE.Matrix4();m.setPosition(k.x-.2,.05,k.z);pads.setMatrixAt(i*2,m);m.setPosition(k.x+.2,.05,k.z);pads.setMatrixAt(i*2+1,m)});
pcb.add(pads);pcb.position.y=.58;add(pcb,.14,.3,2.4);

const plate=new THREE.Mesh(new RoundedBoxGeometry(16.2,.1,5.2,2,.04),M.plate);plate.position.y=.78;add(plate,.26,.42,4.2);

// свитчи и кейкапы: по одной детали на клавишу, прилетают волной
const swG=new RoundedBoxGeometry(.62,.42,.62,2,.05), stG=new THREE.CylinderGeometry(.13,.13,.18,16), capG=new RoundedBoxGeometry(1,1,1,3,.14);
const inst=[];
KEYS.forEach((k,i)=>{
 const sw=new THREE.Group(), b=new THREE.Mesh(swG,M.sw), st=new THREE.Mesh(stG,M.stem);st.position.y=.28;sw.add(b,st);
 sw.position.set(k.x,1.04,k.z);
 const d=k.ci*.06+k.ri*.012;add(sw,.4+d,.5+d,6.2);
 const cap=new THREE.Mesh(capG,M.cap);cap.scale.set(k.w*.9,.5,.9);cap.position.set(k.x,1.32,k.z);
 const d2=k.ri*.05+k.ci*.06;add(cap,.56+d2,.66+d2,8.6+k.ri*.25);
});
// подсветка снизу
const gc=document.createElement('canvas');gc.width=gc.height=256;{const x=gc.getContext('2d'),g=x.createRadialGradient(128,128,10,128,128,128);g.addColorStop(0,'rgba(25,224,203,1)');g.addColorStop(.5,'rgba(25,224,203,.35)');g.addColorStop(1,'rgba(25,224,203,0)');x.fillStyle=g;x.fillRect(0,0,256,256)}
M.glow.map=new THREE.CanvasTexture(gc);M.glow.blending=THREE.AdditiveBlending;M.glow.depthWrite=false;
const glow=new THREE.Mesh(new THREE.PlaneGeometry(22,9),M.glow);glow.rotation.x=-Math.PI/2;glow.position.y=-.55;scene.add(glow);
const glowL=new THREE.PointLight(0x19e0cb,0,30);glowL.position.set(0,-.2,0);scene.add(glowL);

const steps=[
 [0,.06,'Клавиатура на магнитных свитчах','AULA Hero 68 HE разобрана по слоям. Листайте вниз, и она соберётся.'],
 [.06,.14,'Корпус','Белый корпус на 68 клавиш: компактно, стрелки на месте.'],
 [.14,.26,'Плата','Электроника, которая опрашивает каждую клавишу.'],
 [.26,.4,'Пластина','Металлическая пластина держит свитчи ровно.'],
 [.4,.56,'Магнитные свитчи','Датчик Холла вместо контакта: точка срабатывания настраивается.'],
 [.56,.9,'Кейкапы','Белые клавиши садятся ряд за рядом.'],
 [.9,1.5,'AULA Hero 68 HE','Белая магнитная клавиатура на 68 клавиш, с подсветкой. В наличии.']
];
const txt=sec.querySelector('.txt'),h=sec.querySelector('[data-h]'),c=sec.querySelector('.copy'),n=sec.querySelector('.num'),bar=sec.querySelector('.bar i');

function size(){const w=stage.clientWidth,hh=stage.clientHeight;renderer.setSize(w,hh,false);renderer.domElement.style.width=w+'px';renderer.domElement.style.height=hh+'px';cam.aspect=w/hh;cam.updateProjectionMatrix();dirty=true}
let dirty=true,cur=0,drawn=-1,step=-2,last=performance.now();
new ResizeObserver(size).observe(stage);

function pose(p){
 for(const t of parts){const e=ease(cl((p-t.a)/(t.b-t.a)));const o=t.o,bs=o.userData.base;
  o.position.set(bs.x,bs.y+(1-e)*t.h,bs.z);o.rotation.set((1-e)*.12,0,(1-e)*-.05)}
 const g=cl((p-.9)/.08);M.glow.opacity=g*.9;glowL.intensity=g*30;
 // камера: плавный облёт
 const k=easeIO(cl(p)), th=-.62+k*.34, ph=.6+k*.3, r=(cam.aspect<1?60:34)-k*7;
 cam.position.set(Math.sin(th)*Math.cos(ph)*r,Math.sin(ph)*r,Math.cos(th)*Math.cos(ph)*r);cam.lookAt(0,(1-k)*3.6+(cam.aspect<1?-.4:.2),0);
}
function frame(now){
 const dt=Math.min(.1,(now-last)/1000);last=now;
 const r=sec.getBoundingClientRect(),tgt=cl(-r.top/(r.height-innerHeight));
 const vis=r.bottom>0&&r.top<innerHeight;
 cur=reduce?tgt:cur+(tgt-cur)*(1-Math.exp(-6*dt));
 if(vis&&(dirty||Math.abs(cur-drawn)>.0003)){pose(cur);renderer.render(scene,cam);drawn=cur;dirty=false}
 const k=steps.findIndex(s=>cur>=s[0]&&cur<s[1]);
 if(k!==step){const first=step===-2;step=k;const s=steps[Math.max(0,k)];txt.classList.add('swap');setTimeout(()=>{h.textContent=s[2];c.textContent=s[3];n.textContent=k>0?`Шаг ${k} из 6`:'3D‑сборка клавиатуры';txt.classList.remove('swap')},first?0:180)}
 bar.style.width=(cur*100).toFixed(1)+'%';
 requestAnimationFrame(frame);
}
size();requestAnimationFrame(frame);
