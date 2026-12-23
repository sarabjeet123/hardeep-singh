/* A stylised 3D bust of the advocate: turban, aviators, moustache, black coat and white bands. All shapes are computed here. */
{
const cv=document.getElementById('av'),T=THREE;
let R;try{R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true})}catch{R=null}
if(!R){const im=new Image();im.src='avatar.webp';im.alt=cv.getAttribute('aria-label');im.className='avstill';cv.replaceWith(im)}
else{
const {calm,clamp,ss}=window.site;
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.06;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,60);

/* studio reflections for the lenses, metal and cloth */
{const e=new T.Scene();e.background=new T.Color(0x0c0d0e);const L=(x,y,z,w,h,c)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c,c,c),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 L(-5,3,4,3,6,5);L(5,2,3,1.2,6,4);L(0,7,1,7,3,3);L(3,1,-6,3,5,3);L(-4,-1,-5,2,5,2);L(0,-5,3,9,2,.35);
 const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(e,.03).texture}

const G=(x,s)=>Math.exp(-(x*x)/(s*s)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const C=h=>new T.Color(h).convertSRGBToLinear();
const M=(c,r,m=0,o={})=>new T.MeshStandardMaterial({color:C(c),roughness:r,metalness:m,...o});
const mesh=(g,m,p)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;p.add(o);return o};
/* a surface from f(u,v) -> [x,y,z] */
function surf(f,nu,nv,m,p,flip){const P=[],I=[],UV=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){P.push(...f(i/nu,j/nv));UV.push(i/nu,j/nv)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;flip?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();return mesh(g,m,p)}

const bust=new T.Group(),head=new T.Group();S.add(bust);bust.add(head);head.position.y=.10;

/* ---- face ---- */
const skinA=[.47,.235,.135],lip=[.42,.155,.115],hair=[.035,.026,.022];
function face(th,ph){ // th: around, 0 is the front; ph: 0 top to PI bottom
  let y=Math.cos(ph),r=Math.sin(ph),sx=Math.sin(th),cz=Math.cos(th),f=Math.max(0,cz);
  const d=Math.max(0,-y);
  const sq=1+.10*Math.pow(Math.abs(Math.sin(2*th)),1.5)*sm(-.1,-.6,y)*f; // jaw corners
  let x=sx*r*.755*sq*(1-.20*d*d),z=cz*r*.90*(1-.05*d),Y=y*1.10;
  const X=x,F=sm(.15,.7,f);
  z+=F*(.045*G(Y+.84,.2)*G(X,.24)                 // chin
    +.05*G(Y-.30,.11)*G(Math.abs(X)-.24,.22)        // brow
    -.09*G(Y-.12,.12)*G(Math.abs(X)-.29,.13)        // eye sockets
    +.05*G(Y+.16,.17)*G(Math.abs(X)-.40,.16));      // cheekbones
  const n=clamp((.24-Y)/.46),nb=sm(-.31,-.20,Y)*sm(.34,.16,Y); // nose
  z+=F*nb*(.055+.20*n)*G(X,.062+.055*n);
  z+=F*.075*G(Y+.19,.062)*G(Math.abs(X)-.105,.055);
  z-=F*.03*G(Y+.268,.03)*G(X,.12);
  z+=F*(.050*G(Y+.425,.042)+.062*G(Y+.525,.052)-.035*G(Y+.474,.016)-.03*G(Y+.63,.05))*G(X,.21); // lips
  z-=F*.02*G(Y+.47,.05)*G(Math.abs(X)-.235,.035);
  return[x,Y,z]}
{const nu=300,nv=300,g=surf((u,v)=>face((u-.5)*Math.PI*2,v*Math.PI),nu,nv,new T.MeshStandardMaterial({vertexColors:true,roughness:.6,envMapIntensity:.6}),head,true).geometry;
 const p=g.attributes.position,c=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ax=Math.abs(x),front=sm(0,.35,z);
  let k=[...skinA];const n=rnd();
  const warm=G(ax-.40,.17)*G(y+.2,.18)*front*.2+G(x,.12)*G(y+.17,.12)*front*.22;k=[k[0]*(1+warm*.25),k[1]*(1-warm*.4),k[2]*(1-warm*.35)];
  const L=front*sm(.20,.13,ax)*sm(.095,.07,Math.abs(y+.475)*(1+ax*1.6));k=k.map((a,j)=>mix(a,lip[j],L*.9));k=k.map(a=>a*(1-.6*front*G(y+.474,.010)*sm(.21,.15,ax)));
  // short beard: jaw, chin and cheeks below a soft line
  const line=-.30+.34*sm(.36,.70,ax)+(z<.1?.1:0);let b=sm(line+.06,line-.13,y)*(1-L);
  b*=1-.75*front*G(y+.40,.07)*G(ax-.02,.30)*(1-sm(.25,.33,ax));b=Math.max(b,.55*front*G(y+.66,.05)*G(x,.12));
  const st=b*(.70+.26*n);k=k.map((a,j)=>mix(a,hair[j],clamp(st)));
  c.set(k,i*3);if(b>.3){const l=1+.006*n*b;p.setXYZ(i,x*l,y*l,z*l)}}
 g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals()}
const zAt=(x,y)=>{ // front of the face at x,y
  const ph=Math.acos(clamp(y/1.10,-1,1));let a=0,b=1.5;for(let i=0;i<22;i++){const m=(a+b)/2;face(m,ph)[0]<Math.abs(x)?a=m:b=m}return face(a,ph)[2]};
/* moustache: a bed of short, combed hairs */
{const N=1500,g=new T.ConeGeometry(.0085,.13,5),m=new T.InstancedMesh(g,M(0x0d0a09,.7),N),o=new T.Object3D(),up=new T.Vector3(0,1,0);
 for(let i=0;i<N;i++){const s=i%2?1:-1,u=Math.pow(rnd(),.85),x=.012+u*.285,mid=-.335-.03*u-.075*sm(.45,.9,u)+.035*sm(.86,1,u),w=.047*(1-.62*u*u),y=mid+(rnd()*2-1)*w;
  o.position.set(s*x,y,zAt(x,y)+.018+rnd()*.022*(1-u*.6));const d=new T.Vector3(s*(.55+u*.8),-.75+u*.35+(u>.85?.7:0),.16+rnd()*.12).normalize();o.quaternion.setFromUnitVectors(up,d);const q=.75+rnd()*.4;o.scale.set(q,q*(1-.35*u),q);o.updateMatrix();m.setMatrixAt(i,o.matrix)}
 m.castShadow=true;head.add(m)}
/* neck */
surf((u,v)=>{const a=u*Math.PI*2,r=mix(.46,.54,v);return[Math.sin(a)*r,mix(-.55,-1.55,v),Math.cos(a)*r*.98-.14]},48,8,M(0xb98668,.7),head,true);

/* ---- turban: layers wound from the ears up to a point over the brow ---- */
const cloth=new T.MeshPhysicalMaterial({color:C(0x1b1b1d),roughness:.8,sheen:C(0x4a4b50),envMapIntensity:.6,side:T.DoubleSide});
function turban(u,v,layers,lift){const a=(u-.5)*Math.PI*2,off=.10,fa=Math.abs(a-off)/Math.PI; // off: the point sits a little to one side
  const rim=.60-1.02*Math.pow(sm(0,.62,fa),.8)*1.0+.18*sm(.65,1,fa);
  const top=1.72,t=v;const y=mix(rim,top,Math.pow(t,.93));
  const h=(y+.42)/(top+.42),prof=Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,(h-.44)/.56),2.35)))*(.90+.17*Math.sin(clamp(h/.62)*Math.PI*.5));
  const side=a>off?1:-1,q=t*layers+(side>0?.5:0),w=q-Math.floor(q);
  const fold=(w<.86?w/.86:(1-w)/.14)*.052*sm(0,.05,t)*(1-sm(.80,.97,t))*sm(0,.05,Math.abs(a-off))+.0025*Math.sin(q*19+a*2)*(1-t);
  const cross=.055*G((a-off)-.42*(t-.1),.13)*sm(.03,.2,t)*(1-sm(.7,.95,t));
  const rr=prof*(1+fold+cross)+lift,tilt=-.10+.10*h;
  return[Math.sin(a)*rr*.985,y+.05*Math.cos(a)*sm(.7,1,t)*-1,Math.cos(a)*rr*1.09+tilt]}
surf((u,v)=>turban(u,v,7,0),260,230,cloth,head);
surf((u,v)=>{const p=turban(u,0,7,-.0),k=1-v*.16;return[p[0]*k,p[1]+v*.03,p[2]*k]},260,4,cloth,head,true); // turned-in rim

/* ---- aviators ---- */
const gold=M(0xd9b45f,.2,1,{envMapIntensity:1.5}),gl=new T.Group();head.add(gl);gl.position.set(0,.115,.985);
const lensP=[[.075,.135],[.20,.185],[.37,.18],[.475,.125],[.495,.015],[.45,-.12],[.35,-.215],[.24,-.225],[.135,-.13],[.075,.01]];
const wrap=x=>-.34*x*x;
for(const s of[-1,1]){const cu=new T.CatmullRomCurve3(lensP.map(p=>new T.Vector3(s*p[0],p[1],wrap(p[0]))),true,'centripetal');
  mesh(new T.TubeGeometry(cu,120,.0125,10,true),gold,gl);
  const pts=cu.getPoints(90),c=[s*.285,-.01],P=[],I=[],C=[],rings=14;
  for(let r=0;r<=rings;r++)for(const p of pts){const k=r/rings,x=mix(c[0],p.x,k),y=mix(c[1],p.y,k);P.push(x,y,wrap(x)+.022*(1-k*k));const t=sm(-.22,.1,y);C.push(mix(.17,.010,t),mix(.085,.014,t),mix(.04,.010,t))}
  const n=pts.length;for(let r=0;r<rings;r++)for(let i=0;i<n-1;i++){const a=r*n+i,b=a+1,d=a+n,e=d+1;I.push(a,d,b,b,d,e)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  const l=mesh(g,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.05,metalness:.35,clearcoat:1,clearcoatRoughness:.03,transparent:true,opacity:.96,side:T.DoubleSide,envMapIntensity:.95}),gl);l.castShadow=false;
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(s*.49,.07,wrap(.49)),new T.Vector3(s*.62,.075,-.16),new T.Vector3(s*.80,.05,-.45),new T.Vector3(s*.90,.03,-.80)]),40,.011,8),gold,gl)}
const bar=(a,b,c,r)=>mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(...a),new T.Vector3(...b),new T.Vector3(...c)),20,r,8),gold,gl);
bar([-.19,.183,wrap(.19)],[0,.205,.03],[.19,.183,wrap(.19)],.0105);bar([-.078,.07,0],[0,.15,.035],[.078,.07,0],.0105);

/* ---- body ---- */
const Y0=-1.12,Y1=-3.55;
const half=y=>{const t=clamp((Y0-y)/(Y0-Y1));return mix(.50,1.68,Math.pow(sm(-.06,.33,t),.86))*(1-.05*sm(.45,1,t))};
const deep=y=>{const t=clamp((Y0-y)/(Y0-Y1));return mix(.50,.86,sm(0,.45,t))*(1-.03*sm(.6,1,t))};
function chest(a,y,o=0){const w=half(y)+o,d=deep(y)+o,s=Math.sin(a),c=Math.cos(a),e=.80;const x=Math.sign(s)*Math.pow(Math.abs(s),e)*w,z=Math.sign(c)*Math.pow(Math.abs(c),e)*d;return[x,y+.0,z-.08]}
const aOf=(x,y,o=0)=>Math.asin(clamp(Math.pow(clamp(Math.abs(x)/(half(y)+o)),1/.80),0,1))*Math.sign(x);
const on=(x,y,o)=>chest(aOf(x,y,o),y,o);
const shirt=M(0xb2bac4,.9,0,{envMapIntensity:.55}),coat=new T.MeshPhysicalMaterial({color:C(0x17181b),roughness:.75,sheen:C(0x2a2c31),envMapIntensity:.45,side:T.DoubleSide}),satin=M(0x1a1b1f,.55,0,{side:T.DoubleSide,envMapIntensity:.8});
surf((u,v)=>chest((u-.5)*2.3,mix(Y0+.02,Y1,v),-.03),60,50,shirt,bust,true);
const open=y=>mix(.50,.235,Math.pow(clamp((Y0-y)/(Y0-Y1)),1.1));
surf((u,v)=>{const y=mix(Y0+.05,Y1,v),g=aOf(open(y),y,.03),a=g+u*(Math.PI*2-2*g),t=v,fold=.006*Math.sin(a*7+y*5)*sm(.3,.8,t)*Math.abs(Math.sin(a));return chest(a,y,.03+fold)},220,90,coat,bust,true);
/* sleeves */
for(const s of[-1,1])surf((u,v)=>{const a=u*Math.PI*2,y=mix(-1.50,Y1,v),r=.41*Math.sqrt(1-Math.pow(1-clamp(v/.15),2))*(1+.012*Math.sin(v*17+a*2+s)*sm(.25,.6,v)),cx=s*(1.33+.42*sm(0,.8,v));return[cx+Math.sin(a)*r*.86,y,Math.cos(a)*r*1.35-.10]},50,70,coat,bust,true);
/* lapels with a notch */
for(const s of[-1,1]){const lap=(y0,y1,w0,w1,lift,cut)=>surf((u,v)=>{let y=mix(y0,y1,v),e=open(y),w=mix(w0,w1,v)*(cut?cut(v):1),x=e-.015+u*w;const yy=y+(u*.16*(1-v));const p=on(s*x,yy,.055+lift*Math.sin(u*Math.PI*.9)+.012);return p},26,60,satin,bust);
  lap(-1.70,-3.45,.46,.05,.035);lap(-1.20,-1.64,.16,.37,.045)}
/* collar and the two white bands */
for(const s of[-1,1]){
  surf((u,v)=>{const w=Math.pow(1-u,2),a=(.05+u*(Math.PI-.05)+v*.30*w)*s,q=Math.abs(a),pt=.43*G(q-.44,.27)*sm(.03,.40,q),drop=.13+pt,r=.475+.075*v+pt*v*.30;
    return[Math.sin(a)*r,-.99-drop*v+.07*(1-Math.cos(a))*.5,Math.cos(a)*r*.98-.10+pt*v*.42]},70,16,M(0xf4f5f6,.8,0,{side:T.DoubleSide,envMapIntensity:.55}),bust);
  const band=(x0,x1,o,m)=>surf((u,v)=>{const y=mix(-1.20,-2.62,v),c=s*(.10+.045*v),x=c+s*mix(x0,x1,u);const p=on(x,y,o);p[2]+=.05*(1-v)+.012;return p},8,40,m,bust);
  const linen=M(0xffffff,.9,0,{side:T.DoubleSide,envMapIntensity:.6});band(-.088,.088,.075,linen);band(-.088,-.066,.092,linen);band(.066,.088,.092,linen)}
for(const y of[-2.92,-3.25]){const b=mesh(new T.CylinderGeometry(.028,.028,.015,20),M(0xdadada,.4),bust);const p=on(0,y,-.01);b.position.set(...p);b.rotation.x=Math.PI/2}
/* pocket and pen */
{const px=.98,py=-2.42,q=on(px,py,.05),k=on(px-.05,py,.05),ry=Math.atan2(k[2]-q[2],q[0]-k[0]);
 const w=mesh(new T.BoxGeometry(.46,.035,.02),satin,bust);w.position.set(q[0],q[1],q[2]);w.rotation.set(0,ry,.10);
 const pen=mesh(new T.CylinderGeometry(.02,.02,.15,14),M(0xe2e3e5,.2,1),bust);pen.position.set(q[0]-.1,q[1]+.085,q[2]+.02);
 const clip=mesh(new T.BoxGeometry(.016,.17,.012),M(0xe2e3e5,.2,1),bust);clip.position.set(q[0]-.1,q[1]+.06,q[2]+.045)}
/* plinth, tied with red tape */
{const pl=(r0,r1,h,y,m)=>{const o=mesh(new T.CylinderGeometry(r0,r1,h,96),m,bust);o.position.y=y;return o};
 const st=M(0x8f9294,.6,0,{envMapIntensity:.6});pl(2.12,2.12,.10,-3.60,st);pl(2.02,2.02,.40,-3.85,M(0x17181a,.35,.2));pl(2.05,2.05,.12,-3.86,M(0x8a100e,.7,0,{envMapIntensity:.5}));pl(2.25,2.3,.14,-4.12,st)}

/* ---- light ---- */
S.add(new T.HemisphereLight(0xffffff,0x1c1d20,.28));
const key=new T.DirectionalLight(0xfff3e6,1.9);key.position.set(-4,4.5,6);key.castShadow=true;Object.assign(key.shadow.camera,{left:-3.4,right:3.4,top:3,bottom:-5,near:1,far:18});key.shadow.mapSize.set(1536,1536);key.shadow.bias=-.0008;key.shadow.normalBias=.025;key.shadow.radius=5;key.target.position.y=-1;S.add(key,key.target);
const rimL=new T.DirectionalLight(0xdfe8f2,2.6);rimL.position.set(5,3,-5);const rimR=new T.DirectionalLight(0xff5a4a,1.5);rimR.position.set(-6,1.5,-4);const fill=new T.DirectionalLight(0xffffff,.35);fill.position.set(5,0,5);S.add(rimL,rimR,fill);

/* ---- view and movement ---- */
let W=0,H=0;function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||w===W&&h===H)return;W=w;H=h;R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));R.setSize(w,h,false);cam.aspect=w/h;const need=Math.max(6.5/2,4.95/2/cam.aspect);cam.position.set(0,-.75,need/Math.tan(13*Math.PI/180)+1.2);cam.lookAt(0,-1.2,0);cam.updateProjectionMatrix()}
let yaw=0,vy=0,drag=null,tx=0,ty=0,hx=0,hy=0,spin=0,nod=-9;
cv.addEventListener('pointerdown',e=>{drag=e.clientX;cv.setPointerCapture(e.pointerId);nod=-1});
cv.addEventListener('pointermove',e=>{if(drag===null)return;const d=(e.clientX-drag)*.011;yaw+=d;vy=d;drag=e.clientX});
for(const k of['pointerup','pointercancel'])cv.addEventListener(k,()=>drag=null);
cv.addEventListener('keydown',e=>{const d={ArrowLeft:-.35,ArrowRight:.35}[e.key];if(d){e.preventDefault();vy=d*.2;yaw+=d}});
if(!calm)addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();tx=clamp((e.clientX-r.left-r.width/2)/innerWidth*1.6,-1,1);ty=clamp((e.clientY-r.top-r.height*.3)/innerHeight*1.4,-1,1)});
function pose(t,enter){
  if(drag===null){yaw+=vy;vy*=.93;const q=Math.round(yaw/(Math.PI*2))*Math.PI*2;yaw+=(q-yaw)*.018}
  bust.rotation.y=yaw+(1-enter)*-2.4;bust.position.y=(1-enter)*-1.2+Math.sin(t*1.3)*.012;
  head.rotation.y=.16+Math.sin(t*.35)*.05+hx*.5;head.rotation.x=.01+hy*.22+Math.sin(t*1.3)*.006;head.rotation.z=-hx*.05}
window.avatar={draw(y=0,h=0){size();yaw=y;hx=h;vy=0;drag=0;pose(0,1);drag=null;R.render(S,cam)}};
size();addEventListener('resize',()=>{size();if(calm)window.avatar.draw()});
if(calm)window.avatar.draw(-.2);
else if(!window.HOLD){let onn=false,born=null,last=0;new IntersectionObserver(e=>{onn=e[0].isIntersecting},{threshold:.02}).observe(cv);
  const loop=ms=>{requestAnimationFrame(loop);if(!onn)return;const t=ms/1000,dt=Math.min(.05,t-last);last=t;born??=t;size();hx+=(tx-hx)*dt*4;hy+=(ty-hy)*dt*4;const i=clamp((t-born)/1.7);pose(t,1-Math.pow(1-i,4));R.render(S,cam)};requestAnimationFrame(loop)}
}
}
