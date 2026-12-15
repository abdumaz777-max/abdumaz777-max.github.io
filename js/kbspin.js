// После сборки клавиатура становится 3D-моделью: её можно крутить пальцем или мышью.
(()=>{
const sec=document.getElementById('keyboards');if(!sec||!window.WebGLRenderingContext)return;
const stage=sec.querySelector('.stage');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const small=innerWidth<700;
const ON=.84; // доля прокрутки блока, после которой появляется 3D
const box=document.createElement('div');box.className='spin3d';
box.innerHTML='<span class="spin-hint">⟲ Покрутите клавиатуру</span>';stage.appendChild(box);
const url=p=>new URL(p,document.baseURI).href;
let ready=false,loading=false,on=false;

function load(){if(loading)return;loading=true;
 Promise.all([import(url('js/vendor/three.module.min.js')),import(url('js/vendor/RoundedBoxGeometry.js')),import(url('js/vendor/RoomEnvironment.js'))])
 .then(([T,{RoundedBoxGeometry},{RoomEnvironment}])=>build(T,RoundedBoxGeometry,RoomEnvironment)).catch(e=>console.warn('3D не загрузилась',e))}

function build(THREE,RBox,Room){
 const r=new THREE.WebGLRenderer({antialias:!small,alpha:true,powerPreference:'high-performance'});
 r.setPixelRatio(Math.min(devicePixelRatio||1,small?1.5:2));r.outputColorSpace=THREE.SRGBColorSpace;
 r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.08;r.shadowMap.enabled=!small;r.shadowMap.type=THREE.PCFSoftShadowMap;
 box.prepend(r.domElement);
 const scene=new THREE.Scene(),pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromScene(new Room(r),.04).texture;
 const cam=new THREE.PerspectiveCamera(26,1,.1,200);
 const sun=new THREE.DirectionalLight(0xffffff,2);sun.position.set(-6,16,9);sun.castShadow=!small;sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-12,right:12,top:9,bottom:-9,near:1,far:50});sun.shadow.radius=5;sun.shadow.bias=-.0005;
 scene.add(sun,new THREE.HemisphereLight(0xffffff,0x2a3035,.55));
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.ShadowMaterial({opacity:.28}));ground.rotation.x=-Math.PI/2;ground.position.y=-.62;ground.receiveShadow=true;scene.add(ground);

 const kb=new THREE.Group();scene.add(kb);
 const M={
  case:new THREE.MeshPhysicalMaterial({color:0xf1f1ee,roughness:.38,clearcoat:.4,clearcoatRoughness:.35}),
  inner:new THREE.MeshStandardMaterial({color:0x1b1e22,roughness:.7}),
  cap:new THREE.MeshPhysicalMaterial({color:0xf8f8f5,roughness:.55,sheen:.25}),
  acr:new THREE.MeshPhysicalMaterial({color:0x4b12c9,emissive:0x5a16ff,emissiveIntensity:1.6,roughness:.12,clearcoat:1}),
  cable:new THREE.MeshStandardMaterial({color:0xe9e9e6,roughness:.5})
 };
 const sh=o=>{o.castShadow=true;o.receiveShadow=true;return o};
 // корпус и внутренняя часть
 kb.add(sh(new THREE.Mesh(new RBox(16.8,1.05,5.75,5,.32),M.case)));
 const well=new THREE.Mesh(new THREE.BoxGeometry(16.2,.1,5.15),M.inner);well.position.y=.5;kb.add(well);
 // RGB подсветка между клавишами
 const gc=document.createElement('canvas');gc.width=512;gc.height=64;{const x=gc.getContext('2d'),g=x.createLinearGradient(0,0,512,0);
  ['#ff3b3b','#ffb21f','#f5ff3a','#3bff7a','#2fe3ff','#5468ff','#c04bff'].forEach((c,i,a)=>g.addColorStop(i/(a.length-1),c));x.fillStyle=g;x.fillRect(0,0,512,64)}
 const glowT=new THREE.CanvasTexture(gc);glowT.colorSpace=THREE.SRGBColorSpace;
 const glow=new THREE.Mesh(new THREE.PlaneGeometry(16.1,5.05),new THREE.MeshBasicMaterial({map:glowT,transparent:true,opacity:.55}));glow.rotation.x=-Math.PI/2;glow.position.y=.56;kb.add(glow);
 // акриловая полоса сзади
 const acr=sh(new THREE.Mesh(new RBox(16.8,.42,.5,3,.12),M.acr));acr.position.set(0,.62,-2.65);kb.add(acr);
 // кейкапы
 const ROWS=[
  [['Esc',1],['1',1],['2',1],['3',1],['4',1],['5',1],['6',1],['7',1],['8',1],['9',1],['0',1],['-',1],['=',1],['⌫',2],['Ins',1]],
  [['Tab',1.5],['Q',1],['W',1],['E',1],['R',1],['T',1],['Y',1],['U',1],['I',1],['O',1],['P',1],['[',1],[']',1],['\\',1.5],['Del',1]],
  [['Caps',1.75],['A',1],['S',1],['D',1],['F',1],['G',1],['H',1],['J',1],['K',1],['L',1],[';',1],["'",1],['Enter',2.25],['PgUp',1]],
  [['Shift',2.25],['Z',1],['X',1],['C',1],['V',1],['B',1],['N',1],['M',1],[',',1],['.',1],['/',1],['Shift',1.75],['↑',1],['PgDn',1]],
  [['Ctrl',1.25],['Win',1.25],['Alt',1.25],['',6.25],['Alt',1],['Fn',1],['Ctrl',1],['←',1],['↓',1],['→',1]]];
 const lc=document.createElement('canvas'),S=64;lc.width=16*S;lc.height=5*S;const lx=lc.getContext('2d');
 lx.fillStyle='#c94a58';lx.textAlign='center';lx.textBaseline='middle';
 const capGeo={},lt=new THREE.CanvasTexture(lc);lt.colorSpace=THREE.SRGBColorSpace;lt.anisotropy=4;
 const legMat=new THREE.MeshBasicMaterial({map:lt,transparent:true,depthWrite:false});
 ROWS.forEach((row,ri)=>{let x=-8;row.forEach(([t,w])=>{
  const k=w.toFixed(2);capGeo[k]=capGeo[k]||new RBox(w-.1,.55,.9,3,.13);
  const c=sh(new THREE.Mesh(capGeo[k],M.cap));c.position.set(x+w/2,.86-ri*.025,-2+ri);c.rotation.x=(ri-2)*.035;kb.add(c);
  if(t){lx.font=`600 ${t.length>2?15:20}px Manrope,Arial,sans-serif`;lx.fillText(t,(x+8+w/2)*S,(ri+.5)*S);
   const g=new THREE.PlaneGeometry(w-.16,.84),uv=g.attributes.uv,u0=(x+8+.08)/16,u1=(x+8+w-.08)/16,v1=1-(ri+.08)/5,v0=1-(ri+.92)/5;
   for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)?u1:u0,uv.getY(j)?v1:v0);
   const d=new THREE.Mesh(g,legMat);d.rotation.x=-Math.PI/2;d.position.y=.278;c.add(d)}
  x+=w})});
 lt.needsUpdate=true;
 // провод слева сзади
 const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(-7.6,.2,-2.9),new THREE.Vector3(-7.6,.2,-3.8),new THREE.Vector3(-7.2,-.3,-5.5),new THREE.Vector3(-6,-.55,-7.5)]);
 kb.add(sh(new THREE.Mesh(new THREE.TubeGeometry(curve,24,.13,8),M.cable)));

 // камера и вращение
 let W=0,H=0;function size(){const w=box.clientWidth,h=box.clientHeight;if(!w||!h||(w===W&&h===H))return;W=w;H=h;r.setSize(W,H,false);cam.aspect=W/H;
  const fit=(cam.aspect<1.8?1.3:.86)*Math.max(19/(2*Math.tan(cam.fov*Math.PI/360)*cam.aspect),8/(2*Math.tan(cam.fov*Math.PI/360)));cam.position.set(0,fit*.62,fit*.82);cam.lookAt(0,0,0);dirty=true}
 new ResizeObserver(size).observe(box);
 let yaw=-.5,pitch=0,vy=0,drag=null,idle=0,dirty=true,last=performance.now();
 const cv=r.domElement;cv.style.touchAction='pan-y';
 cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId,moved:false};vy=0;box.classList.add('grab')});
 addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.abs(dx)<4&&Math.abs(dy)<4)return;if(!drag.moved){drag.moved=true;if(e.pointerType!=='mouse'&&Math.abs(dy)>Math.abs(dx)){drag=null;box.classList.remove('grab');return}cv.setPointerCapture&&cv.setPointerCapture(e.pointerId)}
  const now=performance.now(),dt=Math.max(1,now-drag.t);yaw+=dx*.008;vy=dx*.008/dt*16;if(e.pointerType==='mouse')pitch=Math.max(-.35,Math.min(.45,pitch+dy*.005));
  drag.x=e.clientX;drag.y=e.clientY;drag.t=now;idle=0;dirty=true;box.classList.add('used')});
 const up=()=>{if(drag){drag=null;box.classList.remove('grab')}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
 function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;requestAnimationFrame(frame);
  if(!on)return;const rc=sec.getBoundingClientRect();if(rc.bottom<0||rc.top>innerHeight)return;size();
  if(!drag){if(Math.abs(vy)>.0005){yaw+=vy;vy*=Math.pow(.05,dt);dirty=true}else{idle+=dt;if(idle>2.5&&!reduce){yaw+=dt*.35;dirty=true}}}
  if(!dirty)return;dirty=false;kb.rotation.set(pitch*.6,yaw,0);r.render(scene,cam)}
 ready=true;size();requestAnimationFrame(frame);
 box.__show=()=>{dirty=true};
}
// когда показывать
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
function tick(){const rc=sec.getBoundingClientRect(),p=cl(-rc.top/(rc.height-innerHeight));
 if(rc.top<innerHeight*3)load();
 const want=p>=ON&&ready;if(want!==on){on=want;stage.classList.toggle('spin-on',on);if(on&&box.__show)box.__show()}
 requestAnimationFrame(tick)}
requestAnimationFrame(tick);
})();
