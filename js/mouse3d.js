// После сборки мышка становится 3D-моделью ATK VXE R1: её можно крутить на 360° пальцем или мышью.
(()=>{
const sec=document.getElementById('hero');if(!sec||!window.WebGLRenderingContext)return;
const stage=sec.querySelector('.stage');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const small=innerWidth<700;
const ON=.86;
const box=document.createElement('div');box.className='spin3d m3d';
box.innerHTML='<span class="spin-hint">⟲ Покрутите мышку</span>';stage.appendChild(box);
const url=p=>new URL(p,document.baseURI).href;
let ready=false,loading=false,on=false;
function load(){if(loading)return;loading=true;
 Promise.all([import(url('js/vendor/three.module.min.js')),import(url('js/vendor/RoundedBoxGeometry.js')),import(url('js/vendor/RoomEnvironment.js'))])
 .then(([T,{RoundedBoxGeometry},{RoomEnvironment}])=>build(T,RoundedBoxGeometry,RoomEnvironment)).catch(e=>console.warn('3D мышки не загрузилась',e))}

/* ---------- форма корпуса (1 единица = 10 мм) ---------- */
const L=11.4,LIFT=.1,N1=3.3,N2=2.3; // реальные размеры R1: 120,6 × 64 × 37,8 мм
const ss=t=>t*t*(3-2*t);
// плавная монотонная кривая через опорные точки (без «ступенек»)
function curve(K,u){const n=K.length;if(!K.m){const d=[],m=[];for(let i=0;i<n-1;i++)d.push((K[i+1][1]-K[i][1])/(K[i+1][0]-K[i][0]));
  m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:(d[i-1]+d[i])/2;
  for(let i=0;i<n-1;i++){if(!d[i]){m[i]=m[i+1]=0;continue}const a=m[i]/d[i],b=m[i+1]/d[i],h=a*a+b*b;if(h>9){const t=3/Math.sqrt(h);m[i]=t*a*d[i];m[i+1]=t*b*d[i]}}K.m=m}
 let i=0;while(i<n-2&&u>K[i+1][0])i++;const [x0,y0]=K[i],[x1,y1]=K[i+1],h=x1-x0,t=Math.min(1,Math.max(0,(u-x0)/h)),t2=t*t,t3=t2*t;
 return (2*t3-3*t2+1)*y0+(t3-2*t2+t)*h*K.m[i]+(-2*t3+3*t2)*y1+(t3-t2)*h*K.m[i+1]}
const WK=[[0,2.8],[.25,2.92],[.48,2.96],[.68,3.3],[.84,3.36],[1,3.18]];
const HK=[[0,2.05],[.15,2.4],[.3,2.85],[.45,3.38],[.6,3.7],[.7,3.78],[.8,3.66],[.9,3.25],[1,2.55]];
const ef=u=>u<.5?Math.pow(Math.max(0,1-Math.pow(1-2*u,3.9)),1/3.9):Math.pow(Math.max(0,1-Math.pow(2*u-1,2.7)),1/2.7);
const A=u=>curve(WK,u)*ef(u);
const Hh=u=>curve(HK,u)*Math.pow(ef(u),.42);
const Z=u=>-L/2+L*u;
function S(u,v,o){const a=A(u),h=Hh(u),t=Math.PI*v,c=Math.cos(t),s=Math.sin(t);
 let y=h*Math.pow(Math.abs(s),2/N2);let x=a*Math.sign(c)*Math.pow(Math.abs(c),2/N1);
 const k=h>0?1-y/h:0;x*=1-.07*k*k*k*k;
 o=o||[0,0,0];o[0]=x;o[1]=y+LIFT;o[2]=Z(u);return o}
function nrm(u,v){const e=.0015,p=S(u,v),pu=S(Math.min(1,u+e),v),pv=S(u,Math.min(1,v+e)),qu=S(Math.max(0,u-e),v),qv=S(u,Math.max(0,v-e));
 const du=[pu[0]-qu[0],pu[1]-qu[1],pu[2]-qu[2]],dv=[pv[0]-qv[0],pv[1]-qv[1],pv[2]-qv[2]];
 let n=[du[1]*dv[2]-du[2]*dv[1],du[2]*dv[0]-du[0]*dv[2],du[0]*dv[1]-du[1]*dv[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);
 if(n[1]<-.99)n=n.map(x=>-x);return n}
const vAtX=(u,x)=>{const a=A(u),c=Math.sign(x)*Math.pow(Math.min(1,Math.abs(x)/a),N1/2);return Math.acos(c)/Math.PI};
const vAtY=(u,y,left)=>{const h=Hh(u),s=Math.pow(Math.min(1,Math.max(0,(y-LIFT)/h)),N2/2),t=Math.asin(s);return (left?Math.PI-t:t)/Math.PI};

function build(THREE,RBox,Room){
 const r=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 r.setPixelRatio(Math.min(devicePixelRatio||1,small?1.75:2));r.outputColorSpace=THREE.SRGBColorSpace;
 r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.95;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
 box.prepend(r.domElement);
 const scene=new THREE.Scene(),pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromScene(new Room(r),.02).texture;scene.environmentIntensity=.55;
 const cam=new THREE.PerspectiveCamera(24,1,.1,200);
 const key=new THREE.DirectionalLight(0xffffff,2.4);key.position.set(-7,14,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);
 Object.assign(key.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});key.shadow.radius=6;key.shadow.bias=-.0004;key.shadow.normalBias=.02;
 const rim=new THREE.DirectionalLight(0xdfe9ff,2.2);rim.position.set(6,5,-9);
 const fill=new THREE.DirectionalLight(0xffffff,.6);fill.position.set(8,3,8);
 scene.add(key,rim,fill,new THREE.HemisphereLight(0xffffff,0x30343a,.35));
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.ShadowMaterial({opacity:.22}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);

 const tilt=new THREE.Group(),m=new THREE.Group();scene.add(tilt);tilt.add(m);
 const M={
  shell:new THREE.MeshPhysicalMaterial({color:0x060607,roughness:.58,metalness:0,clearcoat:.16,clearcoatRoughness:.5,sheen:.12,sheenColor:new THREE.Color(0x2a2f36),sheenRoughness:.8}),
  btn:new THREE.MeshPhysicalMaterial({color:0x070708,roughness:.52,clearcoat:.22,clearcoatRoughness:.45,sheen:.12,sheenColor:new THREE.Color(0x2a2f36),sheenRoughness:.8}),
  side:new THREE.MeshPhysicalMaterial({color:0x070708,roughness:.4,clearcoat:.4,clearcoatRoughness:.3}),
  seam:new THREE.MeshBasicMaterial({color:0x020202}),
  hole:new THREE.MeshBasicMaterial({color:0x020203,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),
  rub:new THREE.MeshStandardMaterial({color:0x1a1b1d,roughness:.85}),
  white:new THREE.MeshPhysicalMaterial({color:0xeeeeec,roughness:.35,clearcoat:.4}),
  base:new THREE.MeshStandardMaterial({color:0x0b0c0e,roughness:.7}),
  foot:new THREE.MeshStandardMaterial({color:0xd8d8d4,roughness:.25}),
  led:new THREE.MeshBasicMaterial({color:0x4d7dff}),
  port:new THREE.MeshPhysicalMaterial({color:0x060607,roughness:.3,clearcoat:.8})
 };
 const sh=o=>{o.castShadow=true;o.receiveShadow=true;return o};
 const UE=v=>.452-.115*Math.pow(Math.abs(2*v-1),1.55); // задний край кнопок
 const VS=.205; // боковой шов кнопок
 // сетка корпуса: кнопки и задняя часть отдельно, чтобы отличался блеск
 function patch(u0,u1,vf,nu,nv,mat){const pos=[],idx=[],p=[0,0,0];
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const v=j/nv,uu=u0+(u1-u0)*i/nu,u=vf?vf(uu,v):uu;S(u,v,p);pos.push(p[0],p[1],p[2])}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return sh(new THREE.Mesh(g,mat))}
 m.add(patch(0,1,null,small?150:220,small?100:150,M.shell));
 // слегка другой блеск у кнопок: тонкий слой поверх
 {const pos=[],idx=[],p=[0,0,0],nu=90,nv=70;
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const v=VS+(1-2*VS)*j/nv,u=UE(v)*i/nu;S(u,v,p);const n=nrm(Math.max(.002,u),v);pos.push(p[0]+n[0]*.004,p[1]+n[1]*.004,p[2]+n[2]*.004)}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();m.add(sh(new THREE.Mesh(g,M.btn)))}
 // швы
 const seam=(pts,rad=.02)=>{const c=new THREE.CatmullRomCurve3(pts.map(([u,v])=>{const p=S(u,v),n=nrm(u,v);return new THREE.Vector3(p[0]+n[0]*.008,p[1]+n[1]*.008,p[2]+n[2]*.008)}));
  m.add(new THREE.Mesh(new THREE.TubeGeometry(c,Math.max(8,pts.length*2),rad,6),M.seam))};
 const W0=.135,W1=.335; // прорезь под колесо
 {const a=[];for(let i=0;i<=40;i++){const v=VS+(1-2*VS)*i/40;a.push([UE(v),v])}seam(a)}
 {const a=[];for(let i=0;i<=40;i++){const v=VS+(1-2*VS)*i/40;a.push([.012,v])}seam(a,.018)} // передний край кнопок
 for(const v of [VS,1-VS]){const a=[];for(let i=0;i<=40;i++)a.push([.004+(UE(v)-.004)*i/40,v]);seam(a)}
 {const a=[];for(let i=0;i<=8;i++)a.push([.003+(W0-.003)*i/8,.5]);seam(a,.024);const b=[];for(let i=0;i<=8;i++)b.push([W1+(UE(.5)-W1)*i/8,.5]);seam(b,.024)}
 // нижний шов по периметру
 {const a=[],y0=.5;for(let i=0;i<=120;i++){const u=.006+.988*i/120;a.push([u,vAtY(u,y0,false)])}for(let i=120;i>=0;i--){const u=.006+.988*i/120;a.push([u,vAtY(u,y0,true)])}
  const c=new THREE.CatmullRomCurve3(a.map(([u,v])=>{const p=S(u,v),n=nrm(u,v);return new THREE.Vector3(p[0]+n[0]*.006,p[1],p[2]+n[2]*.006)}),true);
  m.add(new THREE.Mesh(new THREE.TubeGeometry(c,320,.016,5,true),M.seam))}
 // прорезь и колесо
 {const pos=[],idx=[],p=[0,0,0],nu=40,nv=16,hw=.47,uc=(W0+W1)/2,hu=(W1-W0)/2;
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=W0+(W1-W0)*i/nu,f=Math.pow(Math.max(0,1-Math.pow(Math.abs(u-uc)/hu,6)),1/6),x=(j/nv*2-1)*hw*f;
   S(u,vAtX(u,x),p);const n=nrm(u,vAtX(u,x));pos.push(p[0]+n[0]*.012,p[1]+n[1]*.012,p[2]+n[2]*.012)}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  const hole=new THREE.Mesh(g,M.hole);hole.material.side=THREE.DoubleSide;m.add(hole);
  const uw=uc,top=S(uw,.5)[1],R=.98,whl=new THREE.Group();whl.position.set(0,top-R+.36,Z(uw));m.add(whl);
  const tread=new THREE.CylinderGeometry(R,R,.4,144,1,false);{const P=tread.attributes.position;for(let k=0;k<P.count;k++){const x=P.getX(k),z=P.getZ(k),ang=Math.atan2(z,x),rr=Math.hypot(x,z);if(rr<.01)continue;
   const on=Math.floor((ang+Math.PI)/(2*Math.PI/36)*2)%2,f=(on?1.035:1)*R/rr;P.setX(k,x*f);P.setZ(k,z*f)}tread.computeVertexNormals()}
  const t=sh(new THREE.Mesh(tread,M.rub));t.rotation.z=Math.PI/2;whl.add(t);
  for(const s of [-1,1]){const rim=sh(new THREE.Mesh(new THREE.CylinderGeometry(R*.985,R*.985,.13,72),[M.white,M.rub,M.rub]));rim.rotation.z=Math.PI/2;rim.position.x=s*.265;whl.add(rim)}
  const led=new THREE.Mesh(new RBox(.2,.05,.07,2,.02),M.led),lp=S(.108,.5);led.position.set(0,lp[1]+.005,lp[2]);led.rotation.x=-Math.atan2(Hh(.118)-Hh(.098),L*.02);m.add(led)}
 // боковые кнопки слева
 for(const [u0,u1] of [[.405,.505],[.515,.612]]){const uc=(u0+u1)/2,v=.862,p=S(uc,v),n=new THREE.Vector3(...nrm(uc,v));
  const pf=S(u1,v),pb=S(u0,v),t=new THREE.Vector3(pf[0]-pb[0],pf[1]-pb[1],pf[2]-pb[2]),len=t.length();t.normalize();
  const up=new THREE.Vector3().crossVectors(t,n).normalize(),nn=new THREE.Vector3().crossVectors(up,t).normalize();
  const b=sh(new THREE.Mesh(new RBox(.2,.46,len-.06,4,.09),M.side));b.matrix.makeBasis(nn,up.negate(),t);b.matrix.setPosition(p[0]+nn.x*.04,p[1]+nn.y*.04,p[2]+nn.z*.04);b.matrixAutoUpdate=false;m.add(b)}
 // USB-C спереди
 {let u=.0005;while(Hh(u)<.82&&u<.05)u+=.0003;const z=Z(u);
  const port=new THREE.Mesh(new RBox(.92,.32,.4,3,.15),M.port);port.position.set(0,.78,z+.12);m.add(port);
  const tg=new THREE.Mesh(new THREE.BoxGeometry(.6,.07,.3),M.base);tg.position.set(0,.78,z+.1);m.add(tg)}
 // дно, ножки, сенсор
 {const sh2=new THREE.Shape(),n=90;for(let i=0;i<=n;i++){const u=.003+.994*i/n,x=A(u)*.93;i?sh2.lineTo(x,-Z(u)):sh2.moveTo(x,-Z(u))}for(let i=n;i>=0;i--){const u=.003+.994*i/n;sh2.lineTo(-A(u)*.93,-Z(u))}
  const b=new THREE.Mesh(new THREE.ShapeGeometry(sh2,4),M.base);b.rotation.x=Math.PI/2;b.position.y=LIFT+.01;m.add(b);
  const feet=[[0,-4.9,1.9,.35],[0,4.6,2.4,.4],[-2.2,0,.35,2.2],[2.2,0,.35,2.2]];
  for(const [x,z,w,d] of feet){const f=new THREE.Mesh(new RBox(w,.06,d,2,.025),M.foot);f.position.set(x,.04,z);m.add(f)}
  const sen=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.04,32),M.port);sen.position.set(0,.06,.4);m.add(sen)}
 // мягкая контактная тень
 {const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.55,'rgba(0,0,0,.25)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
  const t=new THREE.CanvasTexture(c),cs=new THREE.Mesh(new THREE.PlaneGeometry(7.6,13.4),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));cs.rotation.x=-Math.PI/2;cs.position.y=.003;m.add(cs)}
 m.position.y=0;

 let W=0,H=0;function size(){const w=box.clientWidth,h=box.clientHeight;if(!w||!h||(w===W&&h===H))return;W=w;H=h;r.setSize(W,H,false);cam.aspect=W/H;
  const tn=Math.tan(cam.fov*Math.PI/360),fit=Math.max(15.5/(2*tn*cam.aspect),12.5/(2*tn))*(small?1.08:1.1);cam.position.set(0,fit*.66,fit*.75);cam.lookAt(0,1.3,0);dirty=true}
 new ResizeObserver(size).observe(box);
 let yaw=2.45,pitch=0,vy=0,drag=null,idle=0,dirty=true,last=performance.now();
 const cv=r.domElement;cv.style.touchAction='pan-y';
 cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId,moved:false};vy=0;box.classList.add('grab')});
 addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.abs(dx)<4&&Math.abs(dy)<4)return;if(!drag.moved){drag.moved=true;if(e.pointerType!=='mouse'&&Math.abs(dy)>Math.abs(dx)){drag=null;box.classList.remove('grab');return}cv.setPointerCapture&&cv.setPointerCapture(e.pointerId)}
  const now=performance.now(),dt=Math.max(1,now-drag.t);yaw+=dx*.009;vy=dx*.009/dt*16;if(e.pointerType==='mouse')pitch=Math.max(-.45,Math.min(.6,pitch+dy*.006));
  drag.x=e.clientX;drag.y=e.clientY;drag.t=now;idle=0;dirty=true;box.classList.add('used')});
 const up=()=>{if(drag){drag=null;box.classList.remove('grab')}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
 function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;requestAnimationFrame(frame);
  if(!on)return;const rc=sec.getBoundingClientRect();if(rc.bottom<0||rc.top>innerHeight)return;size();
  if(!drag){if(Math.abs(vy)>.0005){yaw+=vy;vy*=Math.pow(.05,dt);dirty=true}else{idle+=dt;if(idle>2.5&&!reduce){yaw+=dt*.4;if(Math.abs(pitch)>.001)pitch*=Math.pow(.2,dt);dirty=true}}}
  if(!dirty)return;dirty=false;m.rotation.y=yaw;tilt.rotation.x=pitch;r.render(scene,cam)}
 ready=true;size();requestAnimationFrame(frame);
 box.__show=()=>{dirty=true};box.__set=(y,p)=>{yaw=y;pitch=p||0;idle=-1e9;dirty=true};
}
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
function tick(){const rc=sec.getBoundingClientRect(),p=cl(-rc.top/(rc.height-innerHeight));
 if(p>.45||rc.top<-innerHeight)load();
 const want=p>=ON&&ready;if(want!==on){on=want;stage.classList.toggle('spin-on',on);if(on&&box.__show)box.__show()}
 requestAnimationFrame(tick)}
addEventListener('load',()=>setTimeout(load,3000));
requestAnimationFrame(tick);
})();
