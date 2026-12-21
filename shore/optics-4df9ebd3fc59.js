(() => {
'use strict'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const each = (s,fn) => document.querySelectorAll(s).forEach(fn)
const unit = v => Math.max(0, Math.min(1,v))
// When data-saving mode blocks art, leave a live button and an engraved label.
each('img',img=>{
 const host=img.closest('.face,.mini,.scene,.work-photo,.chosen,.calling')
 if(!host)return
 function blank(){if(img.getAttribute('src')){img.classList.add('silent');host.classList.add('etch')}}
 img.addEventListener('error',blank)
 img.addEventListener('load',()=>{img.classList.remove('silent');host.classList.remove('etch')})
 if(img.complete&&!img.naturalWidth)blank()
})
const light = new Set()
function clear(el) {
  const s=el.style
  light.delete(el)
  el.classList.remove('facing')
  for(const p of ['--tx','--ty','--dens','--height']) s.removeProperty(p)
}
function reflect(el,x,y,touch) {
  if (reduced.matches) return
  let a=el.getBoundingClientRect()
  const u=unit((x-a.left)/a.width),v=unit((y-a.top)/a.height)
  const s=el.style
  light.add(el)
  el.classList.add('facing')
  s.setProperty('--mx',(100*u).toFixed(2)+'%')
  s.setProperty('--my',(100*v).toFixed(2)+'%')
  s.setProperty('--dens',touch?'.86':'.94')
  if (el.classList.contains('glint')) return
  let strength=el.classList.contains('ticket') ? 4 : 5.6
  s.setProperty('--tx',((.5-v)*strength).toFixed(2)+'deg')
  s.setProperty('--ty',((u-.5)*strength).toFixed(2)+'deg')
  s.setProperty('--height',touch?'1px':'-3px')
}
each('.specimen,.ticket,.calling,.glint',el=>{
  let frame=0
  function shine(e) {
    const x=e.clientX,y=e.clientY,t=e.pointerType==='touch'
    cancelAnimationFrame(frame)
    frame=requestAnimationFrame(()=>reflect(el,x,y,t))
  }
  function leave(){cancelAnimationFrame(frame);clear(el)}
  el.addEventListener('pointermove',shine,{passive:true})
  el.addEventListener('pointerdown',shine,{passive:true})
  el.addEventListener('pointerleave',leave)
  el.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')leave()})
  el.addEventListener('pointercancel',leave)
})
// A short wake of reflected light. Keep the OS pointer, including over page links.
const sky = document.querySelector('.harbour,.catalogue')
if (sky) {
  const wash=document.createElement('div'), mote=document.createElement('canvas')
  wash.className='wash';mote.className='flecks'
  for(const node of [wash,mote]){node.setAttribute('aria-hidden','true');document.body.append(node)}
  const c=mote.getContext('2d')
  let points=[],fac=1,frame=0,linger=0,last=[0,0],k=0,scrolling=false,latest=null
  function resize() {
    if(!c)return
    fac=Math.min(devicePixelRatio||1,1.5)
    mote.width=Math.round(innerWidth*fac);mote.height=Math.round(innerHeight*fac)
    c.setTransform(fac,0,0,fac,0,0)
  }
  function draw(t) {
    frame=0
    if(reduced.matches||document.hidden||!latest)return
    let [x,y,quiet]=latest
    wash.style.transform='translate3d('+(x-160)+'px,'+(y-160)+'px,0)'
    wash.style.opacity=quiet?'0':'1'
    const dx=x-last[0],dy=y-last[1],d=Math.hypot(dx,dy)
    if(c && d>7 && !quiet && !scrolling) {
      if(!mote.width||!mote.dataset.active){resize();mote.dataset.active='true'}
      if(d<240){
        for(let i=0;i<Math.min(3,1+Math.floor(d/16));i++){
          let a=(i+.6)/3,phase=(++k*2.4),l=4+Math.sin(k)*8
          points.push({x:x-dx*a+Math.sin(phase)*l,y:y-dy*a+Math.cos(phase)*l,stamp:t,
            ttl:240+(k%6)*43,r:k%5?1+Math.sin(k)*.4:2.6,tone:k%3?'#ffdd9c':'#b2ffe3',spin:phase})
        }
      }
      last=[x,y]
    }
    if(c&&points.length){
      c.clearRect(0,0,innerWidth,innerHeight)
      points=points.filter(p=>t-p.stamp<p.ttl).slice(-45)
      for(const p of points){
        const u=(t-p.stamp)/p.ttl,scale=(1-u)*p.r
        c.save();c.translate(p.x+Math.cos(p.spin)*u*4,p.y-u*10);c.rotate(.65*u)
        c.globalAlpha=Math.min(1,1.25-1.25*u)*.85;c.fillStyle=p.tone
        c.beginPath();c.moveTo(0,-scale*1.8);c.lineTo(.29*scale,-.28*scale);c.lineTo(1.33*scale,0);c.lineTo(.27*scale,.23*scale);c.lineTo(0,1.82*scale);c.lineTo(-.28*scale,.26*scale);c.lineTo(-1.22*scale,0);c.lineTo(-.3*scale,-.2*scale);c.fill()
        c.restore()
      }
      if(points.length)frame=requestAnimationFrame(draw)
    }
  }
  function off(){wash.style.opacity=0;clearTimeout(linger);cancelAnimationFrame(frame);frame=0;latest=null;points=[];if(c)c.clearRect(0,0,innerWidth,innerHeight)}
  addEventListener('pointermove',e=>{
    if(reduced.matches||e.pointerType!=='mouse'||document.hidden)return
    const quiet=!!e.target.closest('input,form,textarea,dialog,.skip')
    latest=[e.clientX,e.clientY,quiet]
    if(!frame)frame=requestAnimationFrame(draw)
    clearTimeout(linger);linger=setTimeout(()=>{wash.style.opacity=0},480)
  },{passive:true})
  let stop
  addEventListener('scroll',()=>{scrolling=true;clearTimeout(stop);stop=setTimeout(()=>{scrolling=false},125)},{passive:true})
  document.documentElement.addEventListener('pointerleave',off)
  addEventListener('blur',off)
  document.addEventListener('visibilitychange',off)
  reduced.addEventListener('change',off)
  addEventListener('resize',()=>{if(mote.dataset.active)resize()})
}
reduced.addEventListener('change',()=>[...light].forEach(clear))
})()
