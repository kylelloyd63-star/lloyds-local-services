(() => {
'use strict'
const find=(selector,context=document)=>context.querySelector(selector)
const all=(selector,context=document)=>Array.from(context.querySelectorAll(selector))
const id=key=>document.getElementById(key)
const text=(k,s)=>id(k).textContent=s
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
const cash=n=>n%1?'$'+n.toFixed(2):'$'+n.toLocaleString('en-US')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const kind=document.body.dataset.template
const finish=id('finish')
const normal=finish.textContent
const groups=all('[data-choice]')
const s={n:Number(id('count')?.textContent||1),finished:false}
for(const group of groups) {
 group.setAttribute('role','group')
 const k=group.dataset.choice
 s[k]=Number(find('[aria-pressed=true]',group).value)
 for(const button of all('button',group))button.addEventListener('click',()=>{
   s[k]=Number(button.value);s.finished=false;update(k)
 })
}
const [lo,hi]={joinery:[1,7],cove:[1,9],fern:[1,5],night:[1,6]}[kind]||[1,8]
function maximum(){return kind==='fern'?capacity():hi}
for(const b of all('[data-add]'))b.addEventListener('click',()=>{
 s.n=clamp(s.n+Number(b.dataset.add),lo,maximum())
 s.finished=false;update('count')
})
function animate(el,frames) {
 if(!motion.matches&&el.animate)el.animate(frames,{duration:330,easing:'cubic-bezier(.15,.73,.25,1)'})
}
function update(reason){
 const previous=s.n
 s.n=clamp(s.n,lo,maximum())
 if(id('count'))text('count',s.n)
 for(const button of all('[data-add]'))button.disabled=Number(button.dataset.add)>0?s.n===maximum():s.n===lo
 groups.forEach(group=>{
  const k=group.dataset.choice
  all('button',group).forEach(b=>b.setAttribute('aria-pressed',String(s[k]===Number(b.value))))
 })
 finish.textContent=s.finished?'Edit choices':normal
 finish.setAttribute('aria-pressed',String(s.finished))
 let subtotal=0,detail='',confirmation=''
 if(kind==='finch'){
   const drink=['Salted maple latte','Brown sugar cortado','House chai'][s.drink]
   const milk=['whole','oat','almond'][s.milk]
   subtotal=([550,450,500][s.drink]+[0,50,75][s.milk])*s.n/100
   detail=s.n+' × '+drink+' · '+['hot','iced'][s.serve]+' · '+milk+' milk'
   text('flavor',['House espresso, local maple syrup and a pinch of sea salt.','Equal parts espresso and milk, finished with dark brown sugar.','Black tea, fresh ginger, cardamom and cinnamon.'][s.drink])
   confirmation='Ticket 014 · '+detail+' · $'+subtotal.toFixed(2)+'. Sample only. No order placed.'
 }
 if(kind==='joinery'){
   const wood=['White oak','Walnut','Ash'][s.material]
   const width=Number(id('width').value)
   subtotal=400+width*[16,22,13][s.material]+s.n*66
   text('wood-caption',wood)
   text('inches',width+'″')
   text('unit',wood+' · '+width+'″ wide')
   text('finish-detail',['A pale timber with a warm grain.','Rich chocolate tones, finished with oil.','Light straw tones and a long, open grain.'][s.material])
   detail=s.n+(s.n===1?' shelf':' shelves')+' · '+width+'″ × 72″ × 12″'
   confirmation='SW–01 · '+wood+' · '+detail+'. '+cash(subtotal)+' sample estimate.'
   draw(width,wood)
 }
 if(kind==='prints'){
   const art=all('.print-index img')[s.art],print=['Evening tide','Poppies','High trail','Orbit'][s.art]
   const img=find('.framed img'),border=find('.framed')
   const size=['12 × 8','18 × 12','24 × 16'][s.size],frame=['Oak','Black','Unframed'][s.frame]
   const paint=all('.paints button')[s.paint]
   subtotal=[28,48,66][s.size]+(s.frame===2?0:[25,32,47][s.size])
   text('print-name',print)
   img.src=art.src
   img.alt=print+' · '+frame+' · '+size+' inches'
   border.style.width='min('+[36,49,62][s.size]+'%, '+[37,52,61][s.size]+'svh)'
   border.style.borderColor=['#9c5a34','#201c19','transparent'][s.frame]
   border.style.borderWidth=s.frame===2?'0px':''
   border.style.padding=s.frame===2?'0px':''
   find('.wall').style.setProperty('--wall',paint.style.getPropertyValue('--paint'))
   detail=img.alt+' · '+paint.getAttribute('aria-label')+' wall'
   confirmation='Print preview · '+detail+' · '+cash(subtotal)+'. No order placed.'
   if(reason==='art')animate(img,[{opacity:.3,transform:'scale(.97)'},{opacity:1,transform:'scale(1)'}])
 }
 if(kind==='cove'){
  const room=['The Boathouse','East Window','Keeper’s Loft'][s.room]
  const launch=['2 PM','4 PM','6 PM'][s.boat]
  subtotal=s.n*[165,195,240][s.room]
  text('room-note',['A queen bed and front-row view of the morning catch.','Two twin beds, a reading nook and the first light of the day.','A king bed, a brass telescope and a view across the bay.'][s.room])
  detail=room+' · '+s.n+(s.n===1?' night':' nights')+' · '+launch+' launch · before tax'
  confirmation='Sample stay for two · '+detail+' · '+cash(subtotal)+'. No reservation made.'
  if(reason==='view'){
   const img=id('panorama')
   img.src=['/shore/ll-inn-dock-2a66157bbf93.webp','/shore/ll-inn-lamp-dc6d4af8343a.webp','/shore/ll-inn-studio-434fd754d221.webp'][s.view]
   img.alt=['Harbor entrance and island inn under the Milky Way','The beacon inside the lantern room with the northern lights beyond','A view of the island from the old workshop'][s.view]
   animate(img,[{opacity:.3},{opacity:1}])
  }
 }
 if(kind==='fern'){
  const plant=['Fern','Kelp','Meadow'][s.plant]
  const date=[5,12,19][s.date]
  const hour=['10 AM','1 PM','4 PM'][s.slot]
  subtotal=48*s.n
  const preview=id('sun')
  preview.src=all('.herb img')[s.plant].src;preview.alt=plant+' print in Prussian blue and cream'
  text('plant-label',plant+' studies')
  detail=(previous>s.n?'Adjusted to available seats. ':'')+maximum()+' seats available · '+s.n+' selected for June '+date+' at '+hour
  confirmation='Preview · '+plant+' · June '+date+' at '+hour+' · '+s.n+(s.n===1?' seat':' seats')+' · '+cash(subtotal)+'. No seats reserved.'
  if(reason==='plant')animate(preview,[{opacity:.25},{opacity:1}])
 }
 if(kind==='night'){
  const artist=['Moth Radio','Sun Cutter','Spiral Club'][s.act]
  const time=(s.act+7)+' PM'
  const art=id('act-poster')
  art.src=all('.acts img')[s.act].src;art.alt=artist+' illustrated stage graphic'
  subtotal=s.n*(s.ticket?35:16)
  text('headliner',s.ticket?'All three sets':artist)
  text('genre',s.ticket?'Moth Radio · Sun Cutter · Spiral Club':['Warm synths & slow beats','Dream pop & electric strings','Late-night house & disco'][s.act])
  detail=(s.ticket?'7–10 PM':artist+' · '+time)+' · '+s.n+(s.n===1?' pass':' passes')
  confirmation='Souvenir only · July 18 · '+detail+' · '+cash(subtotal)+'. No admission.'
  if(reason==='act')animate(art,[{opacity:.16,scale:.85},{opacity:1,scale:1}])
 }
 const total=kind==='finch'?'$'+subtotal.toFixed(2):cash(subtotal)
 if(reason&&id('sum').textContent!==total)animate(id('sum'),[{transform:'translateY(4px)',opacity:.45},{transform:'translateY(0)',opacity:1}])
 text('sum',total)
 text('receipt',s.finished?confirmation:detail)
 id('receipt').classList.toggle('checked',s.finished)
}
function capacity(){return [[4,2,5],[2,4,3],[5,3,1]][s.date][s.slot]}
function draw(width,wood){
 const g=id('drawing'),svg=id('shelves')
 const plan=s.blueprint
 const w=width*5.8,left=313-w/2,right=left+w,y=77,h=418,bottom=y+h,depth=37
 const [top,side,dark]=[['#fbd8a0','#bd8450','#6d472d'],['#bc8058','#82512f','#432713'],['#fae9b7','#cca96e','#987348']][s.material]
 const ink=plan?'#acd8e3':'#412818'
 const stroke=plan?'#97cfde':'#ffdf97'
 const line=(p,fill='none',edge=ink)=>'<path d="'+p+'" fill="'+(plan&&fill!=='none'?'#103844':fill)+'" stroke="'+edge+'"/>'
 const tag=(x,y,value,more='')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="DM,sans-serif" font-size="19" fill="'+stroke+'" '+more+'>'+value+'</text>'
 const plank=(n)=>{
  let a='M'+left+' '+n+' h'+w+' v11 h-'+w+'Z'
  return line('M'+left+' '+n+' l'+depth+' -22 h'+w+' l-'+depth+' 22Z',top)+line(a,side)+(plan?'':line(a,'url(#grain)','none'))
 }
 let bg='M'+left+' '+y+'h'+w+'v'+h+'h-'+w+'Z'
 let drawing=line('M'+right+' '+y+'l'+depth+' -22v'+h+'l-'+depth+' 22Z',dark)+line(bg,side)
 if(!plan)drawing+=line(bg,'url(#grain)','none')
 let delta=(h-13)/(s.n+1)
 for(let j=s.n;j>=0;j--){
  let sy=y+j*delta
  if(!plan)drawing+=line('M'+left+' '+(sy+10)+'h'+w+'v'+(delta-10)+'h-'+w+'Z','url(#wood-shade)','none')
  if(j)drawing+=plank(sy)
 }
 for(const x of [left,right-12]){
   let board='M'+x+' '+y+'h12v'+h+'h-12Z'
   drawing+=line(board,top)+(plan?'':line(board,'url(#grain)','none'))
 }
 drawing+=plank(y)+plank(bottom-11)
 if(width>50)drawing+=line('M'+(313-5)+' '+(y+11)+'h10v'+(h-22)+'h-10Z',top)
 const x=left-36
 drawing+=line('M'+(left-8)+' '+y+'h-35m7-7v'+(h+14)+'m-7-7h35M'+left+' '+(bottom+6)+'v29m0-6h'+w+'m0 6v-29','none',stroke)
 drawing+=tag(313,551,width+' in')+tag(x-10,289,'72 in','transform="rotate(-90 '+(x-10)+' 289)"')
 drawing+=tag(320,31,s.n+(s.n===1?' shelf':' shelves'))
 g.innerHTML=drawing
 svg.setAttribute('aria-label',wood+' bookcase, '+width+' inches wide, '+s.n+' interior shelves, '+(plan?'blueprint':'finished view'))
}

finish.addEventListener('click',()=>{s.finished=!s.finished;update('ticket')})
if(kind==='finch'){
 s.photo=0
 find('.seal-bean').addEventListener('click',()=>{
  const img=find('.cafe-photo img')
  s.photo=(s.photo+1)%3
  img.src=['/shore/ll-latte-2b5f3e2969b3.webp','/shore/ll-steam-ffbe037615d8.webp','/shore/ll-filter-e5f71cd91a8f.webp'][s.photo]
  img.alt=['A barista pouring latte art','Steam rising off a pour-over coffee','Freshly ground coffee in a paper filter'][s.photo]
  animate(img,[{opacity:.4},{opacity:1}])
 })
}
if(kind==='joinery'){
 id('width').addEventListener('input',()=>{s.finished=false;update('width')})
 id('draft').addEventListener('click',()=>{
  s.blueprint=!s.blueprint
  id('draft').setAttribute('aria-pressed',String(s.blueprint))
  id('draft').firstChild.textContent=s.blueprint?'Show wood finish ':'Show blueprint '
  update('draft')
 })
}
if(kind==='prints'){
 id('next-print').addEventListener('click',()=>{s.art=(s.art+1)%4;s.finished=false;update('art')})
 for(const b of all('.print-index button'))b.addEventListener('click',()=>{
  const room=id('room')
  if(room.getBoundingClientRect().top>innerHeight*.48)room.scrollIntoView({behavior:motion.matches?'auto':'smooth'})
 })
}
if(kind==='cove'){
 const inn=find('.inn'),pan=id('panorama')
 inn.addEventListener('pointermove',e=>{
  if(motion.matches||e.pointerType!=='mouse')return
  const box=inn.getBoundingClientRect()
  pan.style.transform='scale(1.05) translate('+(((e.clientX-box.left)/box.width-.5)*-3.9)+'%,'+(((e.clientY-box.top)/box.height-.5)*-3.9)+'%)'
 },{passive:true})
 function still(){pan.style.transform='none'}
 inn.addEventListener('pointerleave',still)
 motion.addEventListener('change',still)
}
if(kind==='fern'){
 function expose(){
  const n=Number(id('exposure').value)
  text('for-exposure',n+'%')
  id('sun').style.opacity=.11+.89*(Math.min(94,n)/94)
  id('sun').style.filter='contrast('+(.85+n*.003)+') saturate('+(.45+n*.008)+')'
  find('.bleach').style.opacity=String((1-n/100)*.5)
 }
 id('exposure').addEventListener('input',expose)
 expose()
}
if(kind==='night'){
 const surface=find('.night-art'),control=id('lighting')
 function light(){
  const value=Number(control.value)
  text('lit-value',value===50?'Center':Math.abs(value-50)*2+'% '+(value<50?'left':'right'))
  surface.style.setProperty('--light',value+'%')
  surface.style.setProperty('--drift',(motion.matches?0:(value-50)*.12)+'%')
  surface.style.setProperty('--flip',(motion.matches?0:(value-50)*.18)+'deg')
 }
 function move(e){
  const r=surface.getBoundingClientRect()
  control.value=clamp(Math.round(100*(e.clientX-r.x)/r.width),0,100)
  light()
 }
 surface.addEventListener('pointermove',e=>{if(!motion.matches||e.buttons)move(e)},{passive:true})
 surface.addEventListener('click',move)
 control.addEventListener('input',light)
 motion.addEventListener('change',light)
 light()
}
update()
})()
