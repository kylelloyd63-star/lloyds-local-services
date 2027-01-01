(() => {
 'use strict'
 const tiles=Array.from(document.querySelectorAll('[data-tile]'))
 const buttons=Array.from(document.querySelectorAll('[data-filter]'))
 const options={all:tiles.map(x=>x.dataset.tile),sell:['cafe','finch','prints','night'],book:['tern','sound','inn','stable','lens','cove','fern','night'],estimate:['field','volt','garden','joinery','prints','cove']}
 function set(key) {
   if(!Object.hasOwn(options,key))key='all'
   const entries=options[key]
   tiles.forEach(el=>el.hidden=!entries.includes(el.dataset.tile))
   buttons.forEach(el=>el.setAttribute('aria-pressed',String(key===el.dataset.filter)))
   document.getElementById('count').textContent=entries.length+' designs'
 }
 function load(){set(new URL(location.href).searchParams.get('show'))}
 for(const button of buttons)button.addEventListener('click',()=>{
    const k=button.dataset.filter
    const u=new URL(location.href)
    if(k==='all')u.searchParams.delete('show')
    else u.searchParams.set('show',k)
    u.hash=''
    if(location.href!==u.href)history.pushState(null,'',u)
    set(k)
 })
 load()
 document.querySelector('.filters').hidden=false
 window.addEventListener('popstate',load)
 window.addEventListener('pageshow',load)
})()