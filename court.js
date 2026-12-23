/* The 3D courthouse. Scroll position (0 to 1) moves the camera: gates, steps, doorway, hall, scales. */
{
const {overlay,ss,clamp,calm}=window.site,cv=document.getElementById('gl');
let R;
try{R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'})}catch{R=null}
if(!R){
  // no 3D on this device: a still of the opening view, and overlays that still follow the scroll
  const im=new Image();im.className='still';im.alt='';im.src='court.webp';cv.replaceWith(im);
  document.getElementById('stage').style.height='auto';
  document.querySelectorAll('.say').forEach(e=>e.remove());
}else{
const T=THREE,S=new T.Scene(),FOG=0xc5c8c9;
S.fog=new T.Fog(FOG,46,150);
R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const cam=new T.PerspectiveCamera(36,1,.1,400);
const std=(c,r=.92,m=0,o={})=>{const x=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});return o.fog===false?x:engrave(x)};

/* before the gavel falls the court is only an engraving; the blow spreads outwards and turns it to stone */
const U={uR:{value:999},uT:{value:0}};
function engrave(m){m.onBeforeCompile=s=>{s.uniforms.uR=U.uR;
  s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  vec4 wq=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  wq=instanceMatrix*wq;
  #endif
  vW=(modelMatrix*wq).xyz;`);
  s.fragmentShader='varying vec3 vW;uniform float uR;\n'+s.fragmentShader.replace('#include <fog_fragment>',`#include <fog_fragment>
  if(uR<400.){
    float d=distance(vW,vec3(0.,3.,40.))+sin(vW.x*.9)*.8+sin(vW.y*1.7)*.6;
    vec3 gn=abs(normalize(cross(dFdx(vW),dFdy(vW))));
    float c=gn.y>.7?vW.z*.45:vW.y*2.2;float w=fwidth(c);
    float ln=(1.-smoothstep(w*.7,w*1.7,abs(fract(c-.5)-.5)))*clamp(1.4-w*1.6,0.,1.);
    float side=gn.x>.6?.16:0.;
    vec3 paper=mix(vec3(.773,.784,.788),vec3(.1),ln*(gn.y>.7?.22:.62)+side);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,paper,smoothstep(uR-3.,uR,d));
    float rim=smoothstep(uR-2.6,uR-.4,d)*(1.-smoothstep(uR-.4,uR+.5,d));
    gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.78,.1,.09),rim*.95);
  }`)};m.extensions={derivatives:true};return m}

/* weathered stone: soft blotches and block joints */
function stoneTex(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#dcdcda';g.fillRect(0,0,512,512);
  for(let i=0;i<900;i++){g.fillStyle=`rgba(${Math.random()<.5?'40,40,42':'255,255,255'},${Math.random()*.05})`;g.beginPath();g.ellipse(Math.random()*512,Math.random()*512,Math.random()*50+4,Math.random()*22+3,0,0,7);g.fill()}
  g.strokeStyle='rgba(30,30,32,.28)';g.lineWidth=1.6;for(let y=0,k=0;y<512;y+=64,k++){g.beginPath();g.moveTo(0,y);g.lineTo(512,y);g.stroke();for(let x=k%2?64:0;x<512;x+=128){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+64);g.stroke()}}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;return t}
const tex=stoneTex();
const stone=std(0xd2d2d0,.95,0,{map:tex}),plain=std(0xdadad8),drumM=std(0xb9b9b8,.95),dark=std(0x161718,.8),iron=std(0x0b0b0c,.55,.4),hallM=std(0x1f2021,.8,0,{fog:false}),floorM=std(0x141515,.3,.25,{fog:false}),brz=std(0x202122,.35,.75,{fog:false});
const add=(g,m,x=0,y=0,z=0,p=S,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=sh;p.add(o);return o};
function box(w,h,d,x,y,z,m=stone,p=S){const g=new T.BoxGeometry(w,h,d);if(m.map){const u=g.attributes.uv,n=g.attributes.normal,s=1/7;for(let i=0;i<u.count;i++){const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i));u.setXY(i,u.getX(i)*(nx>.5?d:w)*s,u.getY(i)*(ny>.5?d:h)*s)}}return add(g,m,x,y+h/2,z,p)}
const cyl=(a,b,h,x,y,z,m=plain,p=S,n=28)=>add(new T.CylinderGeometry(a,b,h,n),m,x,y+h/2,z,p);
const lathe=(pts,m,x,y,z,p=S,n=48)=>add(new T.LatheGeometry(pts.map(a=>new T.Vector2(a[0],a[1])),n),m,x,y,z,p);
function columns(list,r,h,m){const pr=[[r*1.45,0],[r*1.45,.22],[r*1.2,.3],[r*1.25,.45],[r,.6],[r*1.02,h*.4],[r*.86,h-.7],[r*1.1,h-.6],[r*1.1,h-.45],[r*1.4,h-.2],[r*1.4,h]].map(a=>new T.Vector2(...a));
  const o=new T.InstancedMesh(new T.LatheGeometry(pr,24),m,list.length),M=new T.Matrix4();list.forEach((c,i)=>o.setMatrixAt(i,M.makeTranslation(...c)));o.castShadow=o.receiveShadow=true;o.frustumCulled=false;S.add(o)}

/* ground */
const gr=add(new T.PlaneGeometry(500,300),std(0x8f9192),0,0,0,S);gr.rotation.x=-Math.PI/2;gr.castShadow=false;
const wk=add(new T.PlaneGeometry(9,70),std(0xb9bbbb),0,.02,48,S);wk.rotation.x=-Math.PI/2;wk.castShadow=false;

/* steps, wings, portico */
const F=2.8;
for(let i=0;i<8;i++)box(27-i*.3,.35,16.4-i*.95,0,i*.35,(16.4-i*.95)/2,stone);
const wing=[],por=[];
for(const s of[-1,1]){
  box(24,F,16,s*24,0,-4);box(24,9,12,s*24,F,-6);
  box(25,1.4,17,s*24,F+8.4,-4.2);box(25.8,.35,18,s*24,F+9.8,-4.2,plain);box(24,1,.5,s*24,F+10.1,3.8);
  for(let i=0;i<7;i++){const x=s*(13.6+i*3.5);wing.push([x,F,3]);if(i<6){box(1.7,4.4,.3,x+s*1.75,F+1.4,.05,dark);box(2.3,.35,.7,x+s*1.75,F+6,.1,plain)}}
  por.push([s*3.3,F,8],[s*6.5,F,8],[s*9.7,F,8]);
  box(8.6,10,1.2,s*7,F,-.4);box(.5,7.4,1.7,s*2.75,F,-.3,plain);
  box(1.5,4.2,.3,s*6.8,F+1.6,.25,dark);
}
columns(wing,.5,8.4,plain);columns(por,.74,9.4,plain);
box(5.4,3,1.2,0,F+7,-.4);box(6.4,.5,1.9,0,F+7.1,-.2,plain);
box(22.6,1.7,10.4,0,12.2,3.7);box(23.6,.4,11.6,0,13.9,3.7,plain);box(22,1.1,.6,0,14.3,8.4);
box(22,3.4,11,0,10.6,-7);

/* drum, dome, chhatris */
cyl(12,12,1.6,0,14,-9,stone,S,8);cyl(9.6,9.8,6,0,15.6,-9,drumM,S,64);
for(let i=0;i<24;i++){const a=i/24*6.2832+.13,o=box(1.35,3.6,.5,Math.sin(a)*9.62,16.9,-9+Math.cos(a)*9.62,dark);o.rotation.y=a;const c=cyl(.2,.24,4.6,Math.sin(a+.131)*10,16.2,-9+Math.cos(a+.131)*10,plain,S,10)}
lathe([[9.6,0],[11.3,.15],[11.3,.55],[10,.9],[9.7,1.2]],plain,0,21,-9,S,64);
const dome=[];for(let i=0;i<=26;i++){const a=i/26*Math.PI/2;dome.push([Math.cos(a)*9.5,Math.sin(a)*9.9])}
lathe(dome,plain,0,22.1,-9,S,72);
lathe([[2,0],[2,.3],[1.1,.6],[.5,1],[.75,1.5],[.5,2],[.2,2.3],[.34,2.8],[.1,3.2],[0,4.6]],drumM,0,31.8,-9);
function chhatri(x,z,y,k=1){const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(k);S.add(g);box(4.4,.5,4.4,0,0,0,plain,g);for(let i=0;i<8;i++){const a=i/8*6.2832+.39;cyl(.17,.2,2.7,Math.sin(a)*1.7,.5,Math.cos(a)*1.7,plain,g,10)}
  lathe([[2,0],[2.9,-.25],[2.9,-.1],[1.9,.55]],drumM,0,3.3,0,g);const d=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI/2;d.push([Math.cos(a)*1.85,Math.sin(a)*2])}lathe(d,plain,0,3.7,0,g);cyl(0,.14,1.3,0,5.6,0,drumM,g,8)}
for(const s of[-1,1]){chhatri(s*13.6,2,14.2,1.15);chhatri(s*33.5,1,13,.95)}

/* ashoka trees fading into the mist */
for(const[x,z,h]of[[-22,24,12],[-29,28,14],[-37,24,13],[23,25,13],[30,29,12],[38,24,14],[-46,20,13],[47,20,13]]){const g=new T.ConeGeometry(1.7,h,26,30),a=g.attributes.position;for(let i=0;i<a.count;i++){const n=.86+Math.random()*.28;a.setX(i,a.getX(i)*n);a.setZ(i,a.getZ(i)*n)}g.computeVertexNormals();add(g,std(0x2d2f2e,1),x,h/2+1,z);cyl(.2,.25,1.4,x,0,z,dark,S,8)}

/* iron fence and swinging gates */
const GZ=40,bars=[];for(let x=4.9;x<60;x+=.62)bars.push(x,-x);
const barG=new T.CylinderGeometry(.05,.05,3.3,6),tipG=new T.ConeGeometry(.12,.45,6);
function rails(xs,p,z){const a=new T.InstancedMesh(barG,iron,xs.length),b=new T.InstancedMesh(tipG,iron,xs.length),M=new T.Matrix4();xs.forEach((x,i)=>{a.setMatrixAt(i,M.makeTranslation(x,1.65,z));b.setMatrixAt(i,M.makeTranslation(x,3.5,z))});a.frustumCulled=b.frustumCulled=false;p.add(a,b)}
rails(bars,S,GZ);
for(const s of[-1,1]){for(const y of[.5,2.8])box(56,.1,.1,s*32.4,y,GZ,iron);
  box(1.1,4.3,1.1,s*4.3,0,GZ,stone);box(1.45,.25,1.45,s*4.3,4.3,GZ,plain);add(new T.SphereGeometry(.5,24,16),plain,s*4.3,5,GZ);
  for(let i=1;i<6;i++)box(.8,3.7,.8,s*(4.3+i*9.3),0,GZ,stone)}
const doors=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*3.72,0,GZ);S.add(g);const xs=[];for(let i=0;i<7;i++)xs.push(-s*(.12+i*.56));rails(xs,g,0);for(const y of[.35,1.5,2.8])box(3.6,.11,.11,-s*1.82,y,0,iron,g);
  const ring=add(new T.TorusGeometry(.5,.05,8,32),iron,-s*1.8,2.15,0,g);return{g,s}});

/* hall */
const L=62,H=11;
box(15,.2,L,0,F-.18,-L/2-.9,floorM);box(15,.6,L,0,F+H,-L/2-1,hallM);
for(const s of[-1,1])box(.6,H,L,s*7.6,F,-L/2-1,hallM);
const inn=[];for(let i=0;i<9;i++)inn.push([-5.4,F,-5-i*5.6],[5.4,F,-5-i*5.6]);columns(inn,.55,H,hallM);
for(let i=0;i<9;i++)box(11.4,.8,.8,0,F+H-.8,-5-i*5.6,hallM);

/* jaali screen glowing behind the scales */
{const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,1024);g.beginPath();g.arc(512,512,505,0,7);g.clip();const q=g.createRadialGradient(512,470,40,512,512,520);q.addColorStop(0,'#fff');q.addColorStop(.5,'#dfe1e2');q.addColorStop(1,'#6f7274');g.fillStyle=q;g.fillRect(0,0,1024,1024);
 g.strokeStyle='#070707';g.lineWidth=9;const r=46,h=r*Math.sqrt(3);for(let j=-1,y=0;y<1100;j++,y=j*h/2)for(let x=(j&1)*r*1.5;x<1100;x+=r*3){g.beginPath();for(let k=0;k<6;k++)g.lineTo(x+r*Math.cos(k*1.0472),y+r*Math.sin(k*1.0472));g.closePath();g.stroke();g.beginPath();for(const o of[0,2.0944])for(let k=0;k<3;k++){const a=k*2.0944+o/2;g[k?'lineTo':'moveTo'](x+r*.866*Math.cos(a+.5236),y+r*.866*Math.sin(a+.5236))}g.closePath();g.lineWidth=5;g.stroke();g.lineWidth=9}
 g.lineWidth=34;g.beginPath();g.arc(512,512,492,0,7);g.stroke();
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;
 add(new T.CircleGeometry(4.9,72),new T.MeshBasicMaterial({map:t,fog:false}),0,F+5.6,-L+.2,S,false);
 box(15,H+1,.5,0,F,-L-.2,hallM)}

/* light shafts */
const shaft=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.05,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false});
{const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d'),a=g.createLinearGradient(0,0,0,256);a.addColorStop(0,'#fff');a.addColorStop(1,'#000');g.fillStyle=a;g.fillRect(0,0,64,256);const b=g.createLinearGradient(0,0,64,0);b.addColorStop(0,'#000');b.addColorStop(.5,'rgba(0,0,0,0)');b.addColorStop(1,'#000');g.fillStyle=b;g.fillRect(0,0,64,256);shaft.map=new T.CanvasTexture(c)}
for(let i=0;i<7;i++){const m=add(new T.PlaneGeometry(2.6,14),shaft,1.2,F+5.2,-8-i*5.6,S,false);m.rotation.set(0,.25,-.62)}

/* the scales of justice */
const J=new T.Group();J.position.set(0,F,-46);S.add(J);
box(3,.5,3,0,0,0,brz,J);box(2.3,.4,2.3,0,.5,0,brz,J);
lathe([[.9,.9],[.95,1.1],[.5,1.35],[.22,1.7],[.3,2],[.16,2.3],[.13,5],[.13,6.4],[.3,6.6],[.34,6.85],[.2,7.1],[.12,7.3],[.22,7.55],[0,7.95]],brz,0,0,0,J);
const beam=new T.Group();beam.position.y=6.75;J.add(beam);
{const pts=[];for(let i=0;i<=20;i++){const u=i/10-1;pts.push(new T.Vector3(u*2.9,.34*Math.cos(u*Math.PI)-.1+Math.abs(u)**6*.35,0))}add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),60,.085,10),brz,0,0,0,beam)}
const pans=[-1,1].map(s=>{const g=new T.Group();J.add(g);for(let k=0;k<3;k++){const a=k*2.0944+.5,v=new T.Vector3(Math.cos(a)*1.15,-2.9,Math.sin(a)*1.15),m=add(new T.CylinderGeometry(.018,.018,v.length(),6),brz,v.x/2,v.y/2,v.z/2,g);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize())}
  lathe([[0,-3.35],[.5,-3.3],[.95,-3.1],[1.2,-2.86],[1.24,-2.88],[.98,-3.18],[.5,-3.38],[0,-3.43]],brz,0,0,0,g);return{g,s}});
function tilt(a){beam.rotation.z=a;for(const p of pans)p.g.position.set(p.s*2.9*Math.cos(a),6.75+.34+p.s*2.9*Math.sin(a),0)}

/* red file tape: it leads the way through the gates and ends wound round the scales */
const pth=[[-30,.6,64],[-17,1.2,57],[-8,4.4,50],[-1,3.6,43],[2.4,3.4,36],[5,6,28],[1,8.4,19],[-3,7,10],[-1,8.2,1],[3,6.6,-9],[-1,9.4,-19],[-3.2,6.4,-29],[1.8,7.2,-38]].map(v=>new T.Vector3(...v));
for(let i=0;i<=22;i++){const b=i/22*Math.PI*5;pth.push(new T.Vector3(Math.sin(b+1)*(.75-.3*i/22),F+5.6-i*.17,-46+Math.cos(b+1)*(.75-.3*i/22)))}
const crv=new T.CatmullRomCurve3(pth,false,'centripetal'),SEG=900,rg=new T.BufferGeometry(),rp=[],ri=[],rl=[];
{const up=new T.Vector3(0,1,0);for(let i=0;i<=SEG;i++){const u=i/SEG,c=crv.getPointAt(u),t=crv.getTangentAt(u),sd=new T.Vector3().crossVectors(t,up).normalize(),n=new T.Vector3().crossVectors(sd,t),a=1.15+Math.sin(u*34)*.75,w=.34-.2*ss(.84,.92,u),v=sd.multiplyScalar(Math.cos(a)*w).add(n.multiplyScalar(Math.sin(a)*w));
  rp.push(c.x-v.x,c.y-v.y,c.z-v.z,c.x+v.x,c.y+v.y,c.z+v.z);rl.push(u,u);if(i<SEG){const k=i*2;ri.push(k,k+1,k+2,k+1,k+3,k+2)}}}
rg.setAttribute('position',new T.Float32BufferAttribute(rp,3));rg.setAttribute('aU',new T.Float32BufferAttribute(rl,1));rg.setIndex(ri);rg.computeVertexNormals();
const tapeM=new T.MeshStandardMaterial({color:0x8a0c0a,emissive:0x2c0302,roughness:.7,transparent:true,side:T.DoubleSide,fog:false});
tapeM.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>','gl_FragColor.a*=smoothstep(6.,11.,vViewPosition.z);');s.uniforms.uT=U.uT;s.vertexShader='attribute float aU;uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat fl=1.-smoothstep(.78,.86,aU);transformed.y+=sin(aU*46.-uT*1.5)*.32*fl;transformed.x+=sin(aU*31.-uT*1.1)*.26*fl;')};
const tape=new T.Mesh(rg,tapeM);tape.frustumCulled=false;S.add(tape);

/* mist moving across the forecourt */
const mist=[];{const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');for(let i=0;i<46;i++){const x=70+Math.random()*372,y=64+(Math.random()-.5)*44,q=18+Math.random()*40,a=g.createRadialGradient(x,y,0,x,y,q);a.addColorStop(0,'rgba(226,229,230,.2)');a.addColorStop(1,'rgba(226,229,230,0)');g.fillStyle=a;g.fillRect(0,0,512,128)}
 const t=new T.CanvasTexture(c);for(let i=0;i<6;i++){const m=new T.Mesh(new T.PlaneGeometry(64,11),new T.MeshBasicMaterial({map:t,transparent:true,opacity:.8,depthWrite:false,fog:false}));m.position.set(0,3+i%3,14+i*4.2);m.renderOrder=2;S.add(m);mist.push({m,o:i*37,v:(i%2?1:-1)*(1.1+i*.22)})}}

/* the gavel that opens the site; it hangs from the camera */
S.add(cam);const rig=new T.Group();cam.add(rig);
const wood=std(0x140a07,.32,.1,{fog:false}),band=std(0xd8d8d6,.25,.7,{fog:false});
const arm=new T.Group();arm.position.set(1.55,.5,0);rig.add(arm);
const put=(m,x,y,z,rz=0)=>{m.position.set(x,y,z);m.rotation.z=rz;m.castShadow=m.receiveShadow=false;arm.add(m);return m};
const turned=(pts,m)=>new T.Mesh(new T.LatheGeometry(pts.map(a=>new T.Vector2(...a)),48),m);
put(turned([[0,-.5],[.27,-.5],[.31,-.46],[.31,-.34],[.25,-.29],[.27,-.24],[.29,0],[.27,.24],[.25,.29],[.31,.34],[.31,.46],[.27,.5],[0,.5]],wood),-1.55,0,0);
for(const y of[-.2,.2])put(turned([[.285,-.035],[.305,-.03],[.305,.03],[.285,.035]],band),-1.55,y,0);
put(turned([[0,0],[.07,0],[.065,.5],[.085,.9],[.06,1.1],[.095,1.3],[.095,1.75],[.05,1.85],[0,1.86]],wood),-1.35,0,0,-Math.PI/2);
const block=turned([[0,0],[.62,0],[.66,.05],[.62,.11],[.52,.15],[.52,.19],[0,.19]],wood);block.position.set(0,-.19,0);rig.add(block);
const wave=new T.Mesh(new T.RingGeometry(.93,1,72),new T.MeshBasicMaterial({color:0xffffff,transparent:true,fog:false,depthWrite:false,side:T.DoubleSide}));wave.rotation.x=-1.35;rig.add(wave);
const gl=new T.PointLight(0xffffff,.9,9,1);gl.position.set(-1.6,2.2,2.4);rig.add(gl);
const HIT=1.05,OUT=2.3,END=3.7,nm=document.getElementById('name');let shake=0;
function gavel(g){ // g: seconds since the visitor arrived
  U.uR.value=g<0||g>=END?999:g<HIT?0:3+(g-HIT)**1.45*46;const on=g>=0&&g<OUT;rig.visible=on;shake=0;if(!on)return;
  const out=ss(1.5,OUT,g),inn=ss(0,.35,g),k=tall?.54:.78;
  rig.scale.setScalar(k);rig.position.set(tall?-.05:0,-.62-(1-inn)*1.8-out*2.6,-4);rig.rotation.set(.16,-.32,0);
  let r;if(g<.72)r=-.35-.75*ss(.1,.72,g);else if(g<HIT)r=-1.1*(1-((g-.72)/(HIT-.72))**2.6);else{const u=g-HIT;r=-Math.abs(Math.sin(u*13))*.16*Math.exp(-u*6)-out*.5}
  arm.rotation.z=r;
  const u=(g-HIT)/.7;wave.visible=u>0&&u<1;if(wave.visible){wave.scale.setScalar(.7+u*3.4);wave.material.opacity=(1-u)**2*.9}
  if(g>HIT)shake=Math.exp(-(g-HIT)*7)*Math.sin((g-HIT)*62)}

/* light */
S.add(new T.HemisphereLight(0xffffff,0x55585a,.52));
const sun=new T.DirectionalLight(0xffffff,.95);sun.position.set(-46,52,60);sun.target.position.set(0,6,0);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-55,right:55,top:45,bottom:-35,near:10,far:190});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;S.add(sun,sun.target);
const key=new T.PointLight(0xffffff,1.1,34,1.6);key.position.set(-4,F+8,-39);const glow=new T.PointLight(0xffffff,1.6,42,1.4);glow.position.set(0,F+6,-57);const mid=new T.PointLight(0xffffff,.7,30,1.6);mid.position.set(3,F+8,-20);S.add(key,glow,mid);

/* birds over the dome, dust in the hall */
const birds=[];for(let i=0;i<11;i++){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,.25,0,0,-.25,-1,0,0,0,0,.25,1,0,0,0,0,-.25]),3));const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0x1c1d1e,side:T.DoubleSide}));m.scale.setScalar(.75);S.add(m);birds.push({m,o:Math.random()*40,h:25+Math.random()*7,z:4+Math.random()*12,v:1.6+Math.random()*.5,f:7+Math.random()*3})}
const dn=420,dp=new Float32Array(dn*3);for(let i=0;i<dn;i++){dp[i*3]=(Math.random()-.5)*11;dp[i*3+1]=F+Math.random()*H;dp[i*3+2]=-3-Math.random()*56}
const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));const dust=new T.Points(dg,new T.PointsMaterial({color:0xffffff,size:.045,transparent:true,opacity:.55,fog:false,depthWrite:false}));S.add(dust);

/* camera path: scroll, eye x y z, look y, look z */
let tall=false;
const K=[[0,0,3.4,80,17.2,0],[.2,0,2.6,47,10.5,0],[.3,0,2.5,36,10,0],[.45,0,4.2,20,9.6,0],[.57,0,5.2,9,7,-16],[.66,0,5.3,-3,7.4,-40],[.85,0,5.5,-26,8,-46],[1,0,5.6,-33.5,8.1,-46]];
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
function at(p){let i=0;while(i<K.length-2&&p>K[i+1][0])i++;const t=clamp((p-K[i][0])/(K[i+1][0]-K[i][0])),q=j=>K[clamp(j,0,K.length-1)];return[1,2,3,4,5].map(k=>cr(q(i-1)[k],q(i)[k],q(i+1)[k],q(i+2)[k],t))}
let W=0,HH=0;
let q=1;
function size(force){const v=cv.parentElement;if(!force&&W===v.clientWidth&&HH===v.clientHeight)return;W=v.clientWidth;HH=v.clientHeight;tall=W<HH;R.setPixelRatio(Math.min(devicePixelRatio||1,tall?1.5:1.75)*q);R.setSize(W,HH,false);cam.aspect=W/HH;cam.updateProjectionMatrix()}
let ga=-1,armed=false;
let mx=0,my=0,cx=0,cy=0,p=window.site.target,last=0,t0=null;
if(matchMedia('(hover:hover)').matches&&!calm)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
function draw(p,t,intro=1){
  const[x,y,z,ly,lz]=at(p),far=1-ss(0,.4,p),back=(1-intro)*16;
  cam.fov=(tall?56:36)+(tall?4:8)*ss(.35,.6,p);cam.updateProjectionMatrix();
  cam.position.set(x+cx*(1.2+far*5),y-cy*(.5+far*1.2)+(1-intro)*3,z+back+(tall?4*ss(.7,1,p):0));
  gavel(ga);cam.position.y+=shake*.7;
  cam.lookAt(0,ly+(tall?far*1.5:0),lz);
  const o=ss(.03,.22,p)*1.45;for(const d of doors)d.g.rotation.y=d.s*o;
  tilt((1-ss(.68,.98,p))*.3*Math.cos(p*34)+Math.sin(t*.7)*.018);
  const out=p<.58;for(const b of birds){b.m.visible=out;if(out){const q=(t*b.v+b.o)%84-42;b.m.position.set(q,b.h+Math.sin(t*.5+b.o)*.8,b.z);const w=Math.sin(t*b.f)*.45,a=b.m.geometry.attributes.position;a.setY(2,w);a.setY(4,w);a.needsUpdate=true}}
  U.uT.value=t;const drawn=ga<0?1:ss(HIT+.3,HIT+1.9,ga);rg.setDrawRange(0,Math.floor(SEG*clamp((.27+ss(.02,.95,p)*.8)*drawn))*6);
  for(const c of mist){c.m.visible=out;if(out){const q=(t*c.v+c.o+900)%130-65;c.m.position.x=q;c.m.material.opacity=.85*(1-ss(38,62,Math.abs(q)))*(1-ss(.36,.5,p))}}
  dust.visible=p>.4;dust.position.y=Math.sin(t*.12)*.5;dust.position.x=Math.sin(t*.09)*.4;
  document.getElementById('shade').style.opacity=1-.3*ss(.6,.8,p);
  R.render(S,cam)}
size();addEventListener('resize',()=>{size();if(calm)draw(0,8)});
R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;
window.court={draw(p,t=8,g=-1){ga=g;draw(p,t);overlay(p)}};
if(calm)draw(0,8);
else if(!window.HOLD){
  const seen={on:true};const io=new IntersectionObserver(e=>seen.on=e[0].isIntersecting);io.observe(cv);
  let slam=false,slow=0,n=0;const start=()=>{ga=0;slam=false;nm.classList.remove('slam');nm.classList.add('wait')};
  if(p<.02)start();
  const loop=ms=>{requestAnimationFrame(loop);if(!seen.on)return;const t=ms/1000;t0??=t;const raw=Math.min(.1,t-last),dt=Math.min(.05,raw);last=t;
    p+=(window.site.target-p)*(1-Math.exp(-dt*6));cx+=(mx-cx)*dt*2.5;cy+=(my-cy)*dt*2.5;
    // the gavel falls on arrival, and again each time the visitor comes back to the top
    if(p>.3)armed=true;if(armed&&p<.01){armed=false;start()}
    if(ga>=0){ga+=dt;if(!slam&&(ga>=HIT||p>.04)){slam=true;nm.classList.replace('wait','slam')}if(ga>END||p>.06)ga=-1}
    // if this device draws slowly, lower the resolution instead of dropping frames
    if(t-t0>1.5){slow+=raw;if(++n===40){if(slow/n>.024&&q>.7){q*=.8;size(true)}slow=n=0}}
    const i=clamp((t-t0)/2.6);draw(p,t,1-(1-i)**3);overlay(p)};
  requestAnimationFrame(loop)}
}
}
