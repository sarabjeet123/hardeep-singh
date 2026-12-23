/* The banner: photographic layers. On a computer the scroll moves the camera from the court to the hall; on a phone the banner is one short screen and changes scene by itself. */
{
const {ss,clamp,calm}=window.site,$=i=>document.getElementById(i);
const one=$('one'),two=$('two'),bld=$('bld'),nm=$('name'),me=$('me'),hall=$('hall'),lady=$('lady'),gav=$('gav'),says=[...document.querySelectorAll('.say')];
const small=matchMedia('(max-width:760px),(max-aspect-ratio:1/1)');
let p=0,goal=0,mx=0,my=0,cx=0,cy=0,run=false,last=0;
function draw(){
  const a=ss(0,.52,p),b=ss(.36,.56,p),c=ss(.42,1,p),s=small.matches;
  bld.style.transform=`translate3d(${-cx*14}px,${-cy*8}px,0) scale(${1+a*1.5})`;
  nm.style.transform=`translate3d(${cx*10}px,${-a*(s?8:26)}vh,0)`;nm.style.opacity=1-ss(.2,.42,p);
  me.style.transform=`translate3d(${-cx*34+a*(s?0:innerWidth*.1)}px,${-cy*12+a*innerHeight*.05}px,0) scale(${1+a*.28})`;me.style.opacity=1-ss(.28,.48,p);
  one.style.visibility=b>=1?'hidden':'visible';two.style.visibility=b<=0?'hidden':'visible';two.style.opacity=b;
  hall.style.transform=`translate3d(${cx*16}px,0,0) scale(${1.4-c*.32})`;
  lady.style.transform=`translate3d(${-cx*40}px,${(1-c)*16-cy*1.5}vh,0) scale(${1.22-c*.22})`;
  says.forEach((e,i)=>{const o=ss(.52+i*.1,.62+i*.1,p);e.style.opacity=o;e.style.transform=`translate3d(${(1-o)*-40}px,0,0)`});
  $('nav').classList.toggle('dark',p>.46)}
function tick(ms){const dt=Math.min(.05,(ms-last)/1000);last=ms;
  if(auto){auto.t+=dt/2.4;const t=clamp(auto.t);p=auto.a+(auto.b-auto.a)*(t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2);if(t>=1)auto=null}
  else if(!small.matches)p+=(goal-p)*(1-Math.exp(-dt*8));
  cx+=(mx-cx)*dt*4;cy+=(my-cy)*dt*4;draw();
  if(auto||(!small.matches&&Math.abs(goal-p)>.0004)||Math.abs(mx-cx)+Math.abs(my-cy)>.002)requestAnimationFrame(tick);else run=false}
const wake=()=>{if(run||calm)return;run=true;last=performance.now();requestAnimationFrame(tick)};
let auto=null,timer=0,armed=false,seen=true;
function strike(){gav.classList.remove('go');one.classList.remove('lit','hit');void gav.offsetWidth;gav.classList.add('go');setTimeout(()=>one.classList.add('lit','hit'),1190)}
function scroll(){const r=$('stage').getBoundingClientRect();goal=small.matches?0:clamp(-r.top/Math.max(1,r.height-innerHeight));if(goal>.35)armed=true;if(armed&&goal<.01){armed=false;strike()}wake()}
/* phone: court for seven seconds, hall for five */
function turn(){clearTimeout(timer);if(!small.matches||calm)return;const to=p<.5?1:0;timer=setTimeout(()=>{if(seen&&!document.hidden){auto={a:p,b:to,t:0};wake()}turn()},p<.5?(turn.first?7200:9000):7400);turn.first=false}
turn.first=true;
window.banner={at(v){p=v;draw()}};
if(calm){one.classList.add('lit');draw()}
else if(window.HOLD){one.classList.add('lit');draw()}
else{addEventListener('scroll',scroll,{passive:true});addEventListener('resize',()=>{if(!small.matches)auto=null;wake();turn()});
  if(matchMedia('(hover:hover)').matches)$('view').addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;wake()});
  new IntersectionObserver(e=>{seen=e[0].isIntersecting;$('view').classList.toggle('off',!seen)}).observe($('view'));
  draw();scroll();turn();if(goal<.1)setTimeout(strike,500);else one.classList.add('lit')}
}
