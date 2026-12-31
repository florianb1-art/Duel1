// DUEL animation presentation layer. No engine mutations.
const heroClips = new Map();
function movementDuration(e,combatEvent){return e.type==='swap'?3000:e.type==='attack'?680+(combatEvent?.count||1)*95:e.type==='bonus'?850:350;}
// Frames use normalized foot anchors (0..1), dimensions in arena sprite units.
function registerHeroClip(hero,state,frames){
 if(!Number.isInteger(hero)||hero<0||typeof state!=='string'||!Array.isArray(frames)||!frames.length||!frames.every(f=>f&&typeof f.src==='string'&&f.src.length&&[f.width,f.height,f.anchorX,f.anchorY].every(Number.isFinite)&&f.width>0&&f.height>0&&f.anchorX>=0&&f.anchorX<=1&&f.anchorY>=0&&f.anchorY<=1))throw new Error('Invalid hero clip');
 heroClips.set(`${hero}:${state}`,frames.map(f=>({...f})));
}
const heroDefaults=new WeakMap();
const movingHeroes=new WeakSet();
const idleOrigins=new WeakMap();
let menuIdleTime=0, menuIdleLast=null;
function idleTick(){const now=performance.now(); if(homeActive&&!document.hidden){if(menuIdleLast!==null)menuIdleTime+=Math.min(100,now-menuIdleLast);menuIdleLast=now;const img=document.querySelector("#homeHero img");const frames=heroClips.get(`${img?.dataset.hero}:idle`);if(img&&frames){const f=frames[Math.floor((menuIdleTime%1500)/1500*frames.length)];if(img.src!==f.src)img.src=f.src;img.style.animation="none";}}else menuIdleLast=null;for(const el of document.querySelectorAll("#board [data-hero]")){if(paused||homeActive||movingHeroes.has(el)||s.end)continue;if(!idleOrigins.has(el))idleOrigins.set(el,gameNow());updateHeroPose(el,duelHeroes[+el.dataset.hero],"idle",((gameNow()-idleOrigins.get(el))%1500)/1500);}requestAnimationFrame(idleTick);}
requestAnimationFrame(idleTick);
function updateHeroPose(el,hero,state,progress){
 const image=el.querySelector('.hero-idle image');if(!image)return;
 const attrs=['href','x','y','width','height','preserveAspectRatio'];
 if(!heroDefaults.has(image))heroDefaults.set(image,attrs.map(a=>image.getAttribute(a)));
 const frames=heroClips.get(`${hero}:${state}`);
 const f=frames?.[Math.min(frames.length-1,Math.floor(Math.max(0,Math.min(1,progress))*frames.length))];
 const values=f?[f.src,-f.width*f.anchorX,-f.height*f.anchorY,f.width,f.height,'none']:heroDefaults.get(image);
 attrs.forEach((a,i)=>{if(values[i]!==null&&image.getAttribute(a)!==String(values[i]))image.setAttribute(a,values[i]);});
 if(f){image.setAttribute('transform',`scale(${hero===1&&state==='idle'?-1:1} 1)`);image.parentElement.style.animation='none';}else{image.setAttribute('transform',`scale(${hero===1?-1:1} 1)`);image.parentElement.style.animation='';}el.dataset.motion=state;
}
function animateMovement(previous,stages,combatEvent,impactDelay){
const dashCard=playedFlights.get(s)?.card?.n===5;const dashSteps=stages.filter(e=>e.type==="step");
if(previous&&stages.length){
const pts=activeWorld===1?ignisPoints:[[110,577],[185,551],[260,535],[335,530],[410,532],[485,532],[560,529],[635,523],[710,520],[785,518],[860,507],[935,486],[1010,457],[1085,428],[1160,403],[1235,392],[1310,390],[1385,390],[1460,384],[1535,375]];
const pos=i=>pts[i-1]||[i<1?35:1610,i<1?710:480];
let cursor=combatEvent?impactDelay:0;const timeline=stages.map(e=>{const duration=movementDuration(e,combatEvent);const start=cursor;cursor+=duration;return {...e,start,duration}});
for(const e of timeline){if(e.type==="swap")gameLater(()=>sfx("swap"),e.start);if(e.type==="bonus")gameLater(()=>sfx("round"),e.start)}
const start=gameNow(),end=start+cursor;deadline+=Math.max(0,end-Math.max(start,animationUntil));animationUntil=Math.max(animationUntil,end);
$('board').querySelectorAll('[data-hero]').forEach((el,k)=>{movingHeroes.add(el);const body=el.firstElementChild,base=body.getAttribute('transform'),facing=body.children[1],finalFacing=facing.getAttribute('transform');body.setAttribute('opacity','1');const initial=pos(stages[0].before[k]);el.setAttribute('transform',`translate(${initial.join(' ')})`);
function frame(){if(!el.isConnected)return;if(paused){requestAnimationFrame(frame);return}const elapsed=gameNow()-start;const e=timeline.find(e=>elapsed<e.start+e.duration)||timeline.at(-1);const t=Math.max(0,Math.min(1,(elapsed-e.start)/e.duration));el.style.opacity="1";body.setAttribute("transform",base);const from=e.before[k],to=e.after[k];updateHeroPose(el,duelHeroes[k],elapsed<e.start?"idle":from===to?"idle":e.type==="step"&&e.actor===k?(dashCard?"dash":"step"):e.type,dashCard&&e.type==="step"&&e.actor===k?(dashSteps.indexOf(stages[timeline.indexOf(e)])+t)/dashSteps.length:t);let [x,y]=pos(from);if(from!==to){if(e.type==='swap'){[x,y]=pos(t<.52?from:to);const shrink=Math.max(0,Math.min(1,(t-.12)/.24)),grow=Math.max(0,Math.min(1,(t-.68)/.27));const size=t<.52?1-shrink:grow;const spin=t<.52?shrink:1-grow;const face=t<.52?(e.before[1-k]>from?1:-1):(e.after[1-k]>to?1:-1);facing.setAttribute('transform',`scale(${face*1.3} 1.3)`);body.setAttribute('transform',`${base} scale(${Math.max(.001,size)*Math.cos(spin*2*Math.PI)} ${Math.max(.001,size)})`);el.style.opacity=size<.01?'0':'1';}else{const progress=e.type==='attack'||e.type==='bonus'?1-(1-t)**2:t;const v=from+(to-from)*progress;const lo=Math.floor(v),hi=Math.ceil(v),f=v-lo;const a=pos(lo),b=pos(hi);x=a[0]+(b[0]-a[0])*f;y=a[1]+(b[1]-a[1])*f;if(e.type==='attack'||e.type==='bonus')y-=Math.sin(Math.PI*t)*35;}}el.setAttribute('transform',`translate(${x} ${y})`);if(elapsed<cursor)requestAnimationFrame(frame);else{el.setAttribute('transform',`translate(${el.dataset.x} ${el.dataset.y})`);movingHeroes.delete(el);updateHeroPose(el,duelHeroes[k],'idle',0);el.style.opacity='';body.setAttribute('transform',base);facing.setAttribute('transform',finalFacing);if(s.p[k]<1||s.p[k]>SIZE)body.setAttribute('opacity','.45')}}requestAnimationFrame(frame);});}
}
