const select=s=>document.querySelector(s)
const slides=document.querySelectorAll('.slide'), images=document.querySelectorAll('.grid img')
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
 photo.src=images[index].src
 photo.alt=images[index].alt
}
images.forEach((img,i)=>img.parentElement.onclick=()=>{show(i);dialog.showModal()})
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
const home=['Anchor Suites',40.634984,22.936391,lang('Ναυμαχίας Έλλης 4','4 Navmachias Ellis')]
const groups=[
 [[lang('Λευκός Πύργος','White Tower'),40.6264,22.9484,lang('Λεωφόρος Νίκης','Nikis Avenue')],[lang('Πλατεία Αριστοτέλους','Aristotelous Square'),40.6325,22.9409,lang('Παραλία','Waterfront')],[lang('Ροτόντα','Rotunda'),40.6332,22.9528,lang('Πλατεία Αγίου Γεωργίου','Agios Georgios Square')]],
 [[lang('Παλάτι','Palati'),40.63521,22.93689,lang('Πλατεία Μοριχόβου 3','3 Morichovou Square')],[lang('Φουλ του Μεζέ','Full tou Meze'),40.63493,22.93753,lang('Κατούνη 3','3 Katouni Street')]],
 [[lang('Παραλία Περαίας','Perea Beach'),40.5101,22.9256,lang('Θερμαϊκός','Thermaikos')],[lang('Παραλία Αγίας Τριάδας','Agia Triada Beach'),40.5009,22.8765,lang('Θερμαϊκός','Thermaikos')]],
 [[lang('Αρχαιολογικό Μουσείο','Archaeological Museum'),40.6252,22.9524,lang('Μανόλη Ανδρόνικου 6','6 Manoli Andronikou')],[lang('Μουσείο Βυζαντινού Πολιτισμού','Museum of Byzantine Culture'),40.6239,22.9554,lang('Λεωφόρος Στρατού 2','2 Stratou Avenue')]],
 [[lang('Σταθμός Βενιζέλου','Venizelou Metro Station'),40.63694,22.94194,lang('Γραμμή 1','Line 1')],[lang('Σταθμός Δημοκρατίας','Dimokratias Metro Station'),40.64111,22.93417,lang('Γραμμή 1','Line 1')]],
 [[lang('Αεροδρόμιο Μακεδονία','Macedonia Airport'),40.5201,22.9709,'SKG'],[lang('Λιμάνι Θεσσαλονίκης','Port of Thessaloniki'),40.6339,22.9345,lang('Επιβατικός σταθμός Μακεδονία','Makedonia Passenger Terminal')]]
]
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
  const points=[home,...groups[id]]
  map?.fitBounds(points.map(p=>p.slice(1,3)),{padding:[40,50],maxZoom:17,animate:false})
  points.forEach(([name,lat,lon,detail],i)=>{
   const target=id===2?lat+','+lon:name+(id===1?', '+detail:'')+', Thessaloniki'
   const base='https://www.google.com/maps/dir/?api=1&'
   const hotel=encodeURIComponent('Anchor Suites, Navmachias Ellis 4, Thessaloniki')
   const place=encodeURIComponent(target)
   const url=base+(!i?'destination='+hotel:id>=4?'origin='+place+'&destination='+hotel:'origin='+hotel+'&destination='+place)+'&travelmode='+(id===2||!i||(id===5&&i===1)?'driving':'walking')
   const link='<a href="'+url+'">'+(i&&id>=4?lang('Προς τις σουίτες','To the suites'):lang('Οδηγίες','Directions'))+' ↗</a>'
   const badge='<span class="pin '+(i?'':'base')+'">'+(i||'⚓︎')+'</span>'
   const row=document.createElement('div')
   row.innerHTML='<button>'+badge+'<span>'+name+'<small>'+detail+'</small></span></button>'+link
   list.append(row)
   if(!map){row.querySelector('button').onclick=()=>row.querySelector('a').click();return}
   const marker=L.marker([lat,lon],{title:name,keyboard:true,icon:L.divIcon({html:badge,className:'point',iconSize:[32,32]})}).addTo(layer)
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
