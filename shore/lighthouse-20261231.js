(()=>{'use strict';
const link=document.querySelector('.top .brand');
const svg=link?.querySelector('.ll-lighthouse');
if(!link||!svg)return;
let timer=0;const key='ll-home-greeting';
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const greet=()=>{link.removeAttribute('data-ll-greet');void svg.getBoundingClientRect();link.setAttribute('data-ll-greet','');clearTimeout(timer);timer=setTimeout(()=>link.removeAttribute('data-ll-greet'),1800)};
const track=e=>{if(e.pointerType==='touch'||reduced())return;const r=svg.getBoundingClientRect();if(!r.width||!r.height)return;const x=e.clientX-r.left-r.width*.5,y=e.clientY-r.top-r.height*.34;const angle=Math.atan2(y,x)*180/Math.PI;svg.style.setProperty('--ll-angle',angle.toFixed(1)+'deg')};
link.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){link.setAttribute('data-ll-active','');track(e)}});
link.addEventListener('pointermove',track,{passive:true});
const reset=()=>{link.removeAttribute('data-ll-active');svg.style.removeProperty('--ll-angle')};
link.addEventListener('pointerleave',reset);link.addEventListener('pointercancel',reset);link.addEventListener('blur',reset);
link.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')greet()},{passive:true});
link.addEventListener('click',e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;try{sessionStorage.setItem(key,String(Date.now()))}catch{}});
try{const stamp=Number(sessionStorage.getItem(key));sessionStorage.removeItem(key);if(stamp>0&&Date.now()-stamp<5000)greet()}catch{}
})();