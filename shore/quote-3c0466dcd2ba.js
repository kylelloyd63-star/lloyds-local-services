(() => {
 'use strict'
 const find = selector => document.querySelector(selector)
 const all = selector => Array.from(document.querySelectorAll(selector))
 const form = find('#quote-form'), submit = find('#send-btn'), photo = find('#f-photo')
 const fields = all('.line input')
 const extras = {gift:'New device setup or hand-me-down PC backup and reset',voucher:'Photo archive gift voucher with January pickup'}
 const picks = new Map()
 const result = document.createElement('input')
 result.type='hidden'
 result.name='Requested work'
 form.append(result)
 // Send one readable list. Native checkboxes have distinct form names when scripts are unavailable.
 fields.forEach(input => {
   input.removeAttribute('name')
   input.addEventListener('change',() => {
     sync()
     refresh()
   })
 })
 function sync(){
   fields.forEach(input => {
     if(input.checked) picks.set(input.id,input.value)
     else picks.delete(input.id)
   })
 }
 const choiceList=find('#choices'), selected=find('.selected')
 function refresh(focusIndex){
   const items=Array.from(picks)
   result.value=items.map(pair=>pair[1]).join(' · ')
   result.disabled=!items.length
   find('.request').hidden=selected.hidden=!items.length
   find('.selected span').textContent=items.length===1?'Review 1 service':'Review '+items.length+' services'
   choiceList.replaceChildren()
   items.forEach(([id,value],index)=>{
     const remove=document.createElement('button')
     remove.type='button'
     remove.textContent=value
     remove.setAttribute('aria-label','Remove '+value)
     remove.onclick=()=>{
       const input=document.getElementById(id)
       if(input)input.checked=false
       picks.delete(id)
       refresh(index)
     }
     choiceList.append(remove)
   })
   if(focusIndex!=null)(choiceList.children[Math.min(focusIndex,items.length-1)] || find('#f-name')).focus()
 }
 all('[data-pick]').forEach(a=>a.addEventListener('click',()=>{
   const id=a.dataset.pick,input=document.getElementById(id)
   if(input && input.type==='checkbox')input.checked=true
   else if(Object.hasOwn(extras,id))picks.set(id,extras[id])
   sync()
   refresh()
 }))
 find('#clear').onclick=()=>{
   fields.forEach(input=>input.checked=false)
   picks.clear()
   refresh(0)
 }
 function anchor(){
   const target=document.getElementById(location.hash.slice(1))
   if(target?.tagName==='DETAILS'){
     target.open=true
     target.querySelector('summary').focus({preventScroll:true})
     target.scrollIntoView()
   }
 }
 window.addEventListener('hashchange',anchor)
 all('.rate-grid a[href^="#"]').forEach(link=>link.addEventListener('click',()=>{
   if(link.hash===location.hash) anchor()
 }))
 anchor()
 const normal=submit.innerHTML
 function restore(){
   submit.disabled=false
   submit.innerHTML=normal
   sync()
   refresh()
 }
 window.addEventListener('pageshow',restore)
 restore()
 const required=all('#quote-form [required]')
 function validate(input){
   input.setCustomValidity(input.value && !input.value.trim()?'Please enter a few words.':'')
 }
 required.forEach(input=>input.addEventListener('input',()=>validate(input)))
 function checkFiles(){
   const files=Array.from(photo.files)
   const error=files.reduce((sum,f)=>sum+f.size,0)>10000000?'Please choose photos totaling 10 MB or less.':
     files.some(f=>!f.type.startsWith('image/'))?'Please choose image files only.':''
   photo.setCustomValidity(error)
   find('#file-error').textContent=error
 }
 photo.addEventListener('change',checkFiles)
 form.addEventListener('submit',event=>{
   required.forEach(validate)
   checkFiles()
   if(!form.reportValidity()||submit.disabled){event.preventDefault();return}
   sync()
   refresh()
   submit.disabled=true
   submit.textContent='Sending…'
   window.setTimeout(restore,16000)
 })
 const now = new Date()
 const holiday = now>=new Date('2026-12-01T00:00:00-05:00') && now<new Date('2026-12-26T00:00:00-05:00')
 if(holiday){
   find('#gift-title').textContent='Getting a gift ready for Christmas?'
   find('#gift-detail').hidden=find('[data-pick="voucher"]').hidden=false
 }
 // The snow stays inside the illustration, stops offscreen and only moves on request.
 const weather=find('.weather'), canvas=find('.illustration canvas')
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
 const ctx=canvas.getContext('2d')
 if(!ctx || !window.IntersectionObserver || ![0,1,11].includes(now.getMonth()))return
 let visible=true, enabled=false, frame, last=0, flakes=[], gust=0
 function setup(){
   const r=canvas.getBoundingClientRect()
   const scale=Math.min(window.devicePixelRatio||1,1.5)
   canvas.width=Math.ceil(r.width*scale)
   canvas.height=Math.ceil(r.height*scale)
   flakes=Array.from({length:Math.round(canvas.width/5)},()=>({x:Math.random()*canvas.width,y:Math.random()*canvas.height,r:.7+Math.random()*1.8,d:Math.random()*7}))
 }
 function draw(t){
   if(!enabled || !visible || document.hidden)return
   frame=requestAnimationFrame(draw)
   if(t-last<32)return
   const speed=Math.min(2,(t-last)/34)
   last=t
   ctx.clearRect(0,0,canvas.width,canvas.height)
   for(const flake of flakes){
     flake.x=(flake.x+Math.sin(t/830+flake.d)*.65+gust*flake.r+canvas.width)%canvas.width
     flake.y=(flake.y+speed*(flake.r*1.05+.3))%canvas.height
     ctx.fillStyle='rgba(248,254,253,'+(.22+.25*flake.r)+')'
     ctx.beginPath()
     ctx.arc(flake.x,flake.y,flake.r,0,Math.PI*2)
     ctx.fill()
   }
   gust*=.95
 }
 function schedule(){
   cancelAnimationFrame(frame)
   if(enabled && visible && !document.hidden)frame=requestAnimationFrame(draw)
 }
 function switchWeather(value){
   enabled=value&&!reduced.matches
   weather.hidden=reduced.matches
   canvas.hidden=!enabled
   weather.setAttribute('aria-pressed',String(enabled))
   find('.weather span').textContent=enabled?'Stop snow':'Let it snow'
   if(enabled)setup()
   schedule()
 }
 switchWeather(false)
 weather.addEventListener('click',()=>switchWeather(!enabled))
 find('.illustration').addEventListener('pointermove',event=>{if(enabled)gust=Math.max(-4,Math.min(4,event.movementX*.17))})
 window.addEventListener('resize',()=>{if(enabled)setup()})
 document.addEventListener('visibilitychange',schedule)
 reduced.addEventListener?.('change',()=>switchWeather(false))
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(canvas.parentElement)
})()
