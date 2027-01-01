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
 if(e.key==='ArrowRight')step(1)
 if(e.key==='ArrowLeft')step(-1)
})
let start
document.addEventListener('touchstart',e=>start=e.touches[0].clientX,{passive:true})
document.addEventListener('touchend',e=>{
 const dx=e.changedTouches[0].clientX-start
 if(Math.abs(dx)>65&&(dialog.open||e.target.closest('.hero')))step(dx<0?1:-1)
})
