(() => {
'use strict'
const find=(s,el=document)=>el.querySelector(s)
const all=(s,el=document)=>Array.from(el.querySelectorAll(s))
const by=id=>document.getElementById(id)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(t,min=0,max=1)=>Math.max(min,Math.min(max,t))
const products=[
 {id:'web',label:'Websites & redesigns',x:432,y:580,shine:[[319,603],[431,587],[510,579],[497,674]]},
 {id:'apps',label:'Windows software',x:674,y:346,shine:[[651,335],[681,392],[625,391],[748,392]]},
 {id:'archive',label:'Family archives',x:1013,y:520,shine:[[965,471],[1016,535],[1050,531],[1101,518]]}
]
const cards=all('.ticket'),scene=find('.scene'),island=find('.island')
const lamp=find('.lamp'),spots=all('.spot'),weather=find('.snow')
const canvas=find('.scene canvas'),ctx=canvas.getContext('2d')
let index=0
let guide
function choose(n,fromScene=false) {
  index=(n+3)%3
  const product=products[index]
  find('.harbour').dataset.at=product.id
  cards.forEach((el,i)=>el.classList.toggle('lit',i===index))
  spots.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))
  find('.serial').textContent='0'+(index+1)
  const dest=by('destination')
  dest.href='#'+product.id
  if(find('.dest-name').textContent!==product.label)find('.dest-name').textContent=product.label
  if(guide)guide(index,fromScene)
}
// Draw in source-image coordinates. Stop the frame loop when the beam settles.
function lightHouse(){
 if(!ctx||island.naturalWidth!==1402)return
 const W=1402,H=1122,ox=1053,oy=146,TAU=Math.PI*2
 let target={...products[index]},cur={x:120,y:210},active=true,frame=0,previous=0
 let hold=null,snow=false,flakes=[],breeze=0,spark=0,away=false
 let lastKey=-1,arrowTimer
 const winter=[0,1,11].includes(new Date().getMonth())
 const base=[new Path2D('M981 314 Q963 329 979 348 C1015 396 862 373 862 428 Q865 455 796 464 L710 478 Q656 477 650 491 Q704 527 759 556 T754 607 Q671 655 659 695 L452 749'),new Path2D('M983 313 Q961 327 980 346 C1019 398 859 373 862 427 Q865 462 758 468 L746 435'),new Path2D('M1000 348 Q939 369 927 379 Q861 397 862 428 Q858 456 788 464 L697 480 Q642 486 672 504 Q743 530 785 578 L911 578')]
 const c=ctx
 function radial(x,y,r,col,squash=1) {
   c.save();c.translate(x,y);c.scale(1,squash)
   const g=c.createRadialGradient(0,0,0,0,0,r)
   for(const [at,tone] of col)g.addColorStop(at,tone)
   c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
 }
 const candle=[[0,'#fffcdb'],[.11,'#ffcf73bb'],[.48,'#e9902345'],[1,'#fa6a1200']]
 const hazy=[[0,'#ffc96583'],[.37,'#ffcf7835'],[1,'#ffb05400']]
 function paint(t,dt){
  c.clearRect(0,0,W,H)
  let dx=cur.x-ox,dy=cur.y-oy,reach=Math.hypot(dx,dy),angle=Math.atan2(dy,dx)
  let r=clamp(reach,95,1480),end=r+Math.min(110,r*.4)
  let width=8+r*.117
  const steady=hold===null&&!away,flash=spark
  c.globalCompositeOperation='lighter'
  c.save();c.translate(ox,oy);c.rotate(angle)
  const cone=(extent,strength,offset,delta)=>{
    const fade=c.createLinearGradient(0,0,end,0)
    fade.addColorStop(0,'rgba(255,232,161,'+strength+')')
    fade.addColorStop(.32,'rgba(255,213,128,'+strength*.68+')')
    fade.addColorStop(.78,'rgba(255,195,92,'+strength*.38+')')
    fade.addColorStop(1,'rgba(255,193,102,0)')
    c.fillStyle=fade
    c.beginPath();c.moveTo(0,offset-7);c.lineTo(end,offset+delta-extent);c.lineTo(end,offset+delta+extent);c.lineTo(0,offset+7);c.closePath();c.fill()
  }
  cone(width*1.56,.047,0,0);cone(width*1.19,.08,0,0);cone(width,.26,0,0)
  cone(width*.94,.09,0,0);cone(width*.48,.07,0,0)
  for(let i=0;i<18;i++){
   const spread=(Math.sin(19.1*i+.21))*.98
   cone(width*(.003+.014*(i%4)),.028+.011*(i%3),spread*6,spread*width)
  }
  for(let i=0;i<29;i++){
   const x=(i*.654382%1)*r, y=Math.sin(i*543.65)*(x*.094+3)
   c.globalAlpha=.16+(i%4)*.085
   c.fillStyle='#fff0ad';c.beginPath();c.arc(x,y,(i%3+1)*.75,0,TAU);c.fill()
  }
  c.restore()
  radial(ox,oy,137+flash*62,candle,.76)
  radial(ox,oy,106+flash*28,hazy,.093)
  radial(cur.x,cur.y,154+flash*27,hazy,.86)
  c.save()
  c.lineJoin=c.lineCap='round'
  for(let i=0;i<3;i++){
    const p=products[i]
    let strength=clamp(1-Math.hypot(p.x-cur.x,p.y-cur.y)/202)
    if(steady&&index===i)strength=Math.max(strength,.44)
    if(!strength)continue
    c.globalAlpha=strength*.7
    for(let [x,y] of p.shine)radial(x,y,42,candle,1.16)
    c.globalAlpha=strength*(.5+flash*.42)
    c.strokeStyle='#75d9aa';c.shadowColor='#95ffbd';c.shadowBlur=6;c.lineWidth=2.1;c.stroke(base[i])
    c.shadowBlur=0
  }
  c.restore()
  const coastX=clamp(cur.x,250,1090)
  radial(coastX,890,138,hazy,.44)
  for(let i=0;i<68;i++){
    const a=Math.sin(i*1.252+coastX*.0017),y=849+(i*71%132)
    const x=coastX+Math.sin(i*2.71+angle*2)*(0.28+(y-830)/162)*83
    c.globalAlpha=(.08+.14*Math.abs(a))*(1-(y-845)/170)
    c.fillStyle=i%3?'#ffe9a8':'#82e7c8'
    c.fillRect(x,y,4+Math.abs(a)*33,.9+(i%3))
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over'
  if(snow){
    c.fillStyle='#fffdf5'
    for(const f of flakes){
      f.x=(f.x+(Math.sin(.001*t+f.j)*15+breeze*f.r)*dt+W)%W;f.y=(f.y+(40+14*f.r)*dt)%H
      c.globalAlpha=.18+.2*f.r;c.beginPath();c.arc(f.x,f.y,f.r,0,TAU);c.fill()
    }
    c.globalAlpha=1;breeze*=Math.exp(-dt*1.7)
  }
 }
 function tick(t){
   frame=0
   if(document.hidden||!active)return
   const dt=clamp((t-previous)/1000 || .016,.009,.056)
   if(snow&&!hold&&Math.hypot(target.x-cur.x,target.y-cur.y)<.2&&t-previous<30){schedule();return}
   previous=t
   const a=reduced.matches?1:1-Math.exp(-(hold?38:14)*dt)
   cur.x+=(target.x-cur.x)*a;cur.y+=(target.y-cur.y)*a
   const resting=Math.hypot(target.x-cur.x,target.y-cur.y)<.7
   if(resting)cur={...target}
   spark=reduced.matches?0:Math.max(0,spark-dt*1.6)
   paint(t,dt)
   if(!resting||spark>0||snow)schedule()
 }
 function schedule(){if(!frame&&active&&!document.hidden)frame=requestAnimationFrame(tick)}
 function aim(x,y){target={x,y};schedule()}
 function snap(i,blink=false){
   away=false;spark=blink&&!reduced.matches?1:0
   aim(products[i].x,products[i].y)
 }
 guide=snap
 function source(e){
   const r=scene.getBoundingClientRect()
   return {x:clamp((e.clientX-r.x)*W/r.width,26,W-26),y:clamp((e.clientY-r.y)*H/r.height,17,H-20)}
 }
 function nearest(a){
   const dist=products.map(p=>Math.hypot(a.x-p.x,a.y-p.y))
   return dist.indexOf(Math.min(...dist))
 }
 function local(e){return !e.target.closest('.snow')}
 function live(e){
   if(!local(e)&&!hold)return
   const a=source(e)
   if(hold){
    if(e.pointerId!==hold.id)return
    const d=Math.hypot(e.clientX-hold.x,e.clientY-hold.y)
    if(!hold.swept&&d<7)return
    hold.swept=true
    const i=nearest(a)
    if(i!==index)choose(i)
   }else if(e.pointerType!=='mouse'||reduced.matches||e.buttons||Date.now()-lastKey<350)return
   away=true;aim(a.x,a.y)
   breeze=clamp((e.movementX||0)*4,-95,95)
 }
 function unlock(cancel){
   if(!hold)return
   const old=hold
   hold=null;scene.classList.remove('aiming')
   if(scene.hasPointerCapture(old.id))scene.releasePointerCapture(old.id)
   if(cancel)choose(old.before)
 }
 scene.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||!local(e)||hold)return
   hold={id:e.pointerId,before:index,x:e.clientX,y:e.clientY,spot:spots.indexOf(e.target.closest('.spot')),lamp:!!e.target.closest('.lamp'),swept:false}
   scene.setPointerCapture(e.pointerId);scene.classList.add('aiming')
 })
 scene.addEventListener('pointermove',live,{passive:true})
 scene.addEventListener('pointerup',e=>{
   if(!hold||hold.id!==e.pointerId)return
   const a=source(e)
   const d=Math.hypot(e.clientX-hold.x,e.clientY-hold.y)
   const cycle=(hold.lamp||Math.hypot(a.x-ox,a.y-oy)<92)&&d<9
   const n=cycle?hold.before+1:d<9&&hold.spot>=0?hold.spot:nearest(a)
   unlock(false);choose(n,true)
 })
 scene.addEventListener('pointercancel',()=>unlock(true))
 scene.addEventListener('lostpointercapture',e=>{if(hold?.id===e.pointerId&&e.target===scene)unlock(true)})
 scene.addEventListener('pointerleave',()=>{if(!hold)snap(index)})
 for(const [i,el] of [lamp,...spots].entries()){
  el.addEventListener('click',e=>{if(!e.detail)choose(i?i-1:index+1,true)})
  el.addEventListener('keydown',e=>{
    const commands={ArrowRight:index+1,ArrowLeft:index-1,ArrowUp:index-1,ArrowDown:index+1,Home:0,End:2}
    if(Object.hasOwn(commands,e.key)){
      e.preventDefault();lastKey=Date.now();unlock(false);choose(commands[e.key],true)
    }
  })
 }
 function halt(){unlock(true);cancelAnimationFrame(frame);frame=0;cur={...products[index]};target={...cur};spark=0;away=false}
 addEventListener('blur',()=>{halt();schedule()})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){unlock(true);snap(index)}})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)halt();else schedule()})
 if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{
   active=entry.isIntersecting
   if(!active)halt();else schedule()
 }).observe(scene)
 function snowToggle(on){
   snow=on&&!reduced.matches&&winter
   weather.hidden=reduced.matches||!winter
   weather.setAttribute('aria-pressed',String(snow))
   weather.title=snow?'Stop snow':'Let it snow'
   weather.setAttribute('aria-label',weather.title)
   if(snow&&!flakes.length)flakes=Array.from({length:186},()=>({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*2.2,j:Math.random()*TAU}))
   schedule()
 }
 weather.addEventListener('click',()=>snowToggle(!snow))
 reduced.addEventListener('change',()=>{snowToggle(false);snap(index)})
 all('[data-step]').forEach(b=>b.addEventListener('click',()=>choose(index+Number(b.dataset.step),true)))
 find('.controls').hidden=false
 find('.dial').hidden=false
 snowToggle(false);snap(index)
}
if(island.complete)lightHouse()
else island.addEventListener('load',lightHouse,{once:true})

// Clip the lifted corner at the hand's perpendicular bisector.
// Reflect only the sheet above the crease. Both directions use the same geometry.
function mountCard(card,i){
  const surface=find('.plate',card),press=find('button',surface)
  const face=find('.face',surface),leaf=find('.folded',surface),crease=find('.crease',surface)
  let open=false,p=.102,anim=0,down=null,angle=.74
  const rest=()=>open?1:.102
  function shape(points){return 'polygon('+points.map(([x,y])=>x.toFixed(2)+'px '+y.toFixed(2)+'px').join(',')+')'}
  function fold(value,slant=.74) {
    p=clamp(value);angle=slant
    const w=surface.clientWidth,h=surface.clientHeight
    if(!w||!h)return
    const a=Math.cos(angle),b=Math.sin(angle),total=w*a+h*b
    const d=p*total
    const score=([x,y])=>(w-x)*a+y*b-d
    const polygon=[[0,0],[w,0],[w,h],[0,h]]
    const clip=dir=>{
      let points=[]
      for(let j=0;j<4;j++){
       const s=polygon[j],t=polygon[(j+1)%4],f=dir*score(s),g=dir*score(t)
       if(f>=0)points.push(s)
       if((f>=0)!==(g>=0)){
        const r=f/(f-g)
        points.push([s[0]+(t[0]-s[0])*r,s[1]+(t[1]-s[1])*r])
       }
      }
      return points
    }
    const top=clip(1),underside=clip(-1).map(q=>[q[0]+2*a*score(q),q[1]-2*b*score(q)])
    const direction=180+Math.round(angle*180/Math.PI)
    const deg=270-Math.round(angle*180/Math.PI)
    const axis=deg+'deg,'
    const at=n=>Math.round(d+n)+'px'
    face.style.clipPath=shape(top)
    face.style.opacity=p>.995?'0':'1'
    leaf.style.clipPath=shape(underside)
    leaf.style.background='repeating-linear-gradient('+direction+'deg,#fff1d90d 0 1px,transparent 1px 3px),linear-gradient('+axis+'var(--metal),var(--pale) '+at(0)+',#fff8dd '+at(3)+',var(--metal) '+at(11)+',var(--shadow) '+at(34)+',var(--metal) '+at(81)+',var(--pale))'
    crease.style.background='linear-gradient('+axis+'transparent '+at(-2)+',#fffbd1a6 '+at(0)+',transparent '+at(3)+')'
    leaf.style.opacity=crease.style.opacity=p>.995?'0':'1'
    surface.style.setProperty('--open',p.toFixed(3))
  }
  function animate(value,ms=480){
    cancelAnimationFrame(anim)
    if(reduced.matches){fold(value);return}
    const from=p,rot=angle,t0=performance.now()
    function step(t){
      const k=clamp((t-t0)/ms),u=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2
      fold(from+(value-from)*u,rot+(.74-rot)*u)
      if(k<1)anim=requestAnimationFrame(step)
    }
    anim=requestAnimationFrame(step)
  }
  function set(flag,highlight=true){
    open=flag
    press.setAttribute('aria-pressed',String(open))
    press.setAttribute('aria-label',(open?'Close':'Peel')+' the '+products[i].label.toLowerCase()+' cover')
    if(highlight)choose(i)
    animate(rest(),down?310:460)
  }
  function move(e){
    if(e.pointerId!==down?.id)return
    const dx=down.x-e.clientX,dy=e.clientY-down.y
    if(!down.moved&&Math.hypot(dx,dy)<6)return
    down.moved=true
    const u=dx/down.w,v=dy/down.h
    const value=down.p+u*.89+v*.34
    const slant=.74+clamp(v*.38,-.3,.3)
    fold(reduced.matches?(value>.54?1:.102):clamp(value,.035,1),slant)
  }
  function release(cancel,e){
    if(!down||e&&down.id!==e.pointerId)return
    if(!cancel&&e)move(e)
    const id=down.id,after=cancel?open:down.moved?(open?p>.67:p>.39):!open
    set(after,!cancel)
    down=null
    if(press.hasPointerCapture(id))press.releasePointerCapture(id)
  }
  press.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary||down)return
   cancelAnimationFrame(anim)
   const r=surface.getBoundingClientRect()
   down={id:e.pointerId,x:e.clientX,y:e.clientY,w:r.width,h:r.height,p,moved:false}
   press.setPointerCapture(e.pointerId)
  })
  press.addEventListener('pointermove',move)
  press.addEventListener('pointerup',e=>release(false,e))
  press.addEventListener('pointercancel',e=>release(true,e))
  press.addEventListener('lostpointercapture',e=>release(true,e))
  press.addEventListener('click',e=>{if(e.detail===0)set(!open)})
  press.addEventListener('pointerenter',e=>{if(!down&&!open&&e.pointerType==='mouse'&&!reduced.matches)animate(.164,210)})
  press.addEventListener('pointerleave',()=>{if(!down&&!open)animate(rest(),200)})
  press.addEventListener('keydown',e=>{
   if(['ArrowRight','ArrowLeft','Escape'].includes(e.key)){
    e.preventDefault();if(down)release(true);else set(e.key==='ArrowRight')
   }
  })
  if(window.ResizeObserver)new ResizeObserver(()=>{if(down)release(true);else fold(p,angle)}).observe(surface)
  else addEventListener('resize',()=>fold(p,angle))
  addEventListener('blur',()=>release(true))
  reduced.addEventListener('change',()=>{release(true);animate(rest())})
  find('details',card).addEventListener('toggle',e=>{if(e.target.open)choose(i)})
  press.hidden=false;fold(rest())
}
cards.forEach(mountCard)
find('.touch-note').hidden=false
choose(0)
// A changed product must not erase a later decision, a draft or a template choice.
const form=by('quote-form'),kind=by('kind'),style=by('design'),budget=by('budget')
const photo=by('f-photo'),submit=by('send-btn'),message=by('f-msg')
const presets=all('option[data-id]',kind),examples=all('option[data-example]',style)
const chosen=find('.chosen'),result=find('.chosen-link')

const notes={
 brand:'What name should appear on the logo? Where will you use it? Mention any colors or existing materials to keep.',
 web:'Share your public website link. What should change, and what should stay?',
 build:'What do you offer, what should visitors do and when do you need the site?',
 update:'Include the page link, the new details and your target date.',
 archive:'Which drives or devices hold your files? Estimate the number of photos or videos. Keep the files private.',
 custom:'Describe the deliverable, how you’ll use it and the date you need it. This is a proposal for consideration.'
}
function kindId(){return kind.selectedOptions[0]?.dataset.id||'web'}
const projectKeys={web:'redesign',build:'new',update:'update',archive:'archive',custom:'custom',brand:'brand'}
function update(){
  const id=kindId(),web=id==='web'||id==='build'
  const updating=id==='update',branding=id==='brand'
  by('brand-title').hidden=by('brand-intro').hidden=!branding
  by('update-title').hidden=by('update-intro').hidden=!updating
  by('general-title').hidden=by('general-intro').hidden=updating||branding
  by('outcome').textContent=branding?'What should I know about your brand?':updating?'What needs changing?':'What should the finished project do?'
  by('scope').textContent=id==='build'?'From $500 for a focused one-page site with supplied content, a mobile-friendly layout, contact path and finished files. Extra pages, features, hosting and domains are separate.':'From $500 for a new layout, mobile navigation, a way to get in touch and your website files. You supply the existing content. Extra features, hosting and domains are separate.'
  by('design-row').hidden=style.disabled=!web
  const active=style.selectedOptions[0]
  chosen.hidden=!web||!active?.dataset.example
  if(!chosen.hidden){
    result.textContent='Preview design ↗'
    result.setAttribute('aria-label','Preview '+active.textContent+' in a new tab')
    result.href=active.dataset.preview||'/templates/'+active.dataset.example+'/'
    find('img',chosen).src=active.dataset.poster
  }
  const required=id!=='web'&&id!=='update'&&!branding
  by('budget-row').hidden=budget.disabled=!required
  budget.required=required
  by('msg-help').textContent=notes[id]
  const resume=by('brief-link')
  resume.dataset.project=id
  resume.href=briefURL().href
}
function select(id){
  const item=presets.find(o=>o.dataset.id===id)
  if(item){kind.value=item.value;update()}
}
function loadDesign(){
 const u=new URL(location.href)
 const opt=examples.find(o=>o.dataset.example===u.searchParams.get('design'))
 const requested=presets.find(o=>projectKeys[o.dataset.id]===u.searchParams.get('project'))
 if(opt)style.value=opt.value
 // The original $300 offer shared the bare #contact link. A template or
 // explicit project always takes priority over that legacy entry point.
 const fallback=u.hash==='#contact'&&!opt?'update':'web'
 select(requested?.dataset.id||fallback)
}
function briefURL(){
 const u=new URL(location.href)
 const key=!style.disabled&&style.selectedOptions[0]?.dataset.example
 if(key)u.searchParams.set('design',key)
 else u.searchParams.delete('design')
 u.searchParams.set('project',projectKeys[kindId()])
 u.hash='contact'
 return u
}
function syncURL(navigate=false){
 const u=briefURL()
 if(u.href===location.href)return
 if(navigate)history.pushState(history.state,'',u)
 else history.replaceState(history.state,'',u)
}
for(const el of [kind,style])el.addEventListener('change',()=>{update();syncURL()})
by('reset-design').addEventListener('click',()=>{style.value='';update();syncURL();style.focus()})
all('[data-project]').forEach(a=>a.addEventListener('click',e=>{
 if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 select(a.dataset.project);syncURL(true)
 by('brief-title').focus({preventScroll:true})
 by('contact').scrollIntoView()
}))
const anchors={services:'business',household:'archive',house:'archive',monitor:'apps',admin:'contact',ai:'contact',code:'contact',pen:'contact',data:'contact',holiday:'archive',gallery:'templates'}
function visit(){
 const key=location.hash.slice(1),id=Object.hasOwn(anchors,key)?anchors[key]:key
 const n=products.findIndex(o=>o.id===id)
 if(n>=0)choose(n)
 if(id==='contact'&&['admin','ai','code','pen','data'].includes(key))select('custom')
 if(key!==id)by(id)?.scrollIntoView()
 if(id==='thanks')by('thanks').focus({preventScroll:true})
}
window.addEventListener('popstate',loadDesign)
window.addEventListener('hashchange',visit)
all('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{
 if(a.hash===location.hash){visit();by(a.hash.slice(1))?.scrollIntoView()}
}))
function checkFiles(){
 const files=Array.from(photo.files)
 const error=files.reduce((sum,f)=>sum+f.size,0)>10000000?'Please choose images totaling 10 MB or less.':
  files.some(f=>!f.type.startsWith('image/'))?'Please choose image files only.':''
 photo.setCustomValidity(error)
 by('file-error').textContent=error
}
function validate(el){
 if(el===budget)el.setCustomValidity(budget.value&&!(Number.isInteger(budget.valueAsNumber)&&budget.valueAsNumber>0)?'Enter a positive whole dollar amount.':'')
 else el.setCustomValidity(el.value&&!el.value.trim()?'Please enter a few words.':'')
}
const fields=all('input[required],textarea[required],#budget',form)
fields.forEach(el=>el.addEventListener('input',()=>validate(el)))
photo.addEventListener('change',checkFiles)
function restore(){
  submit.disabled=false;find('span',submit).textContent='Send project brief'
  update();checkFiles()
}
form.addEventListener('submit',e=>{
 fields.forEach(validate);checkFiles()
 if(!form.reportValidity()||submit.disabled){e.preventDefault();return}
 submit.disabled=true;find('span',submit).textContent='Sending…'
 setTimeout(restore,16000)
})
window.addEventListener('pageshow',restore)
find('.base-price').addEventListener('click',event=>{
 if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
 by('web').querySelector('details').open=true
})
loadDesign()
visit()
})()
