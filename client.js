const select=s=>document.querySelector(s)
const slides=document.querySelectorAll('.slide')
let images
const menu=select('#menu'),dialog=select('dialog')
let current=0,index=0
function toggle(open){
 select('header').classList.toggle('open',open)
 menu.setAttribute('aria-expanded',String(open))
 menu.textContent=open?'×':'☰'
}
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')==='false')
select('nav').onclick=()=>toggle(false)
function show(n){
 index=(n+images.length)%images.length
 const photo=dialog.querySelector('img')
 photo.src=images[index].dataset.full||images[index].src
 select('.photoCaption').textContent=images[index].dataset.full?images[index].alt:''
 photo.alt=images[index].alt
}
document.querySelectorAll('.grid,.strip').forEach(group=>{
 const photos=group.querySelectorAll('img')
 photos.forEach((img,i)=>img.parentElement.onclick=()=>{
  images=photos
  show(i)
  dialog.showModal()
 })
})
select('.close').onclick=()=>dialog.close()
function step(d){
 if(dialog.open)return show(index+d)
 slides[current].classList.remove('on')
 current=(current+d+slides.length)%slides.length
 slides[current].classList.add('on')
 select('.count b').textContent=String(current+1).padStart(2,'0')
}
document.querySelectorAll('[data-dir]').forEach(btn=>btn.onclick=()=>step(Number(btn.dataset.dir)))
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')toggle(false)
 if(e.target.closest('#citymap'))return
 if(e.key==='ArrowRight')step(1)
 if(e.key==='ArrowLeft')step(-1)
})
let start
document.addEventListener('touchstart',e=>start=e.touches[0].clientX,{passive:true})
document.addEventListener('touchend',e=>{
 const dx=e.changedTouches[0].clientX-start
 if(Math.abs(dx)>65&&(dialog.open||e.target.closest('.hero')))step(dx<0?1:-1)
})

const lang=(el,en)=>document.documentElement.lang==='el'?el:en
async function forecast(){
 try{
  const {temp,sky}=await (await fetch('/weather')).json()
  const icon=/snow|sleet/.test(sky)?'❄':/thunder/.test(sky)?'⛈':/rain/.test(sky)?'☂':/cloud|fog/.test(sky)?'☁':sky.includes('night')?'☾':'☀'
  select('#weather').textContent=lang('Θεσσαλονίκη','Thessaloniki')+'  '+icon+'  '+Math.round(temp)+' °C'
 }catch{select('#weather').textContent=lang('Καιρός στη Θεσσαλονίκη','Thessaloniki weather')+' ↗'}
}
forecast()
setInterval(forecast,900000)
select('.actions a').addEventListener('click',e=>e.currentTarget.hash=location.hash)
addEventListener('scroll',()=>select('header').classList.toggle('solid',scrollY>20),{passive:true})
const {home,groups,hotel:hotelAddress}=JSON.parse(select('#map-data').textContent)
const safeText=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;')
addEventListener('DOMContentLoaded',()=>{
 const map=window.L && L.map('citymap',{scrollWheelZoom:false})
 const layer=map && L.layerGroup().addTo(map)
 if(map){
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map)
  new ResizeObserver(()=>map.invalidateSize()).observe(select('#citymap'))
 }else select('#citymap').hidden=true
 function display(id){
  document.querySelectorAll('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.filter===id)))
  layer?.clearLayers()
  const list=select('#places')
  list.replaceChildren()
  const {points:items,inbound}=groups[id]||{points:[],inbound:false}
  const points=[home,...items]
  map?.fitBounds(points.map(p=>p.slice(1,3)),{padding:[40,50],maxZoom:17,animate:false})
  points.forEach(([title,lat,lon,subtitle,mode],i)=>{
   const name=safeText(title),detail=safeText(subtitle)
   const base='https://www.google.com/maps/dir/?api=1&'
   const hotel=encodeURIComponent(hotelAddress)
   const place=encodeURIComponent(lat+','+lon)
   const url=base+(!i?'destination='+hotel:inbound?'origin='+place+'&destination='+hotel:'origin='+hotel+'&destination='+place)+'&travelmode='+(i?mode:'driving')
   const link='<a href="'+url+'">'+(i&&inbound?lang('Προς τις σουίτες','To the suites'):lang('Οδηγίες','Directions'))+' ↗</a>'
   const badge='<span class="pin '+(i?'':'base')+'">'+(i||'⚓︎')+'</span>'
   const row=document.createElement('div')
   row.innerHTML='<button>'+badge+'<span>'+name+'<small>'+detail+'</small></span></button>'+link
   list.append(row)
   if(!map){row.querySelector('button').onclick=()=>row.querySelector('a').click();return}
   const marker=L.marker([lat,lon],{title,keyboard:true,icon:L.divIcon({html:badge,className:'point',iconSize:[32,32]})}).addTo(layer)
   marker.bindPopup('<strong>'+name+'</strong><br>'+detail+'<br>'+link,{offset:[0,-10]})
   row.querySelector('button').onclick=()=>{
    map.setView([lat,lon],16,{animate:false})
    marker.openPopup()
    if(innerWidth<850)select('#citymap').scrollIntoView({block:'center'})
   }
  })
 }
 document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>display(+b.dataset.filter))
 display(0)
})
