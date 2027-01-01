const query='*[_id=="4cdf9ebb-387f-495c-8006-39658c6f8599"][0]{...,terracePhotos, "hero":cover.asset->url,"pics":gallery[].asset->url,"cityMap":*[_id=="8883980d-13ed-4728-a6ec-14d0b289896e"][0],"travelGuide":*[_id=="8a810fba-4031-426e-96eb-2dab0b2b0655"][0]}'
const escapeHtml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
export default {
 async fetch(req){
  const path=new URL(req.url).pathname
  if(path==="/logo.webp")return new Response(Uint8Array.from(atob(logoBytes),c=>c.charCodeAt(0)),{headers:{'Content-Type':'image/webp','Cache-Control':'public,max-age=86400'}})
  if(path==="/weather")return weather()
  if(/^\/photos\/[0-7]\.webp$/.test(path)){
   const r=await fetch('https://raw.githubusercontent.com/andreasstefanis1964/anchor-suites/d2917241a131ba5627664a7fae6ca6c188241895/assets/images/'+files[Number(path[8])],{cf:{cacheEverything:true,cacheTtl:86400}})
   return new Response(r.body,{status:r.status,headers:{'Content-Type':'image/webp','Cache-Control':'public,max-age=86400'}})
  }
  if(!['/','/en','/en/'].includes(path))return new Response('Not found',{status:404})
  let data
  try{
   const response=await fetch("https://b79lwwx6.apicdn.sanity.io/v2025-02-19/data/query/production?query="+encodeURIComponent(query),{signal:AbortSignal.timeout(2500)})
   data=(await response.json()).result
  }catch{console.warn("Using saved content")}
  return new Response(render(data||{},path!='/'),{headers:{'Content-Type':'text/html;charset=UTF-8','X-Robots-Tag':new URL(req.url).hostname.endsWith('workers.dev')?'noindex':'all','X-Guide-Source':data?.cityMap && data?.travelGuide?'sanity':'snapshot','X-Content-Source':data?'sanity':'snapshot','X-Content-Type-Options':'nosniff'}})
 }
}
export function render(data,en){
 const t=(el,english)=>en?english:el
 const field=k=>escapeHtml(data[k]||fallback[k])
 const local=k=>field(k+(en?'En':''))
 const book=/^https:\/\//.test(data.booking)?field("booking"):fallback.booking
 const image=u=>typeof u==='string'&&u.startsWith('https://cdn.sanity.io/images/b79lwwx6/')
 const gallery=data.pics?.filter(image).map(u=>escapeHtml(u)+'?w=1800&auto=format')||[]
 const pics=gallery.length?gallery:Array.from({length:7},(_,i)=>'/photos/'+i+'.webp')
 const sunset=sanityPhotoUrl((data._id?data:fallback).terracePhotos?.find(photo=>photo._key==='photo6972'))
 const slides=[...new Set([image(data.hero)?escapeHtml(data.hero)+'?w=1920&auto=format':pics[0],...pics.slice(0,4)])]
 if(sunset)slides.splice(1,0,sunset+'?w=1800&auto=format')
 const alt=t(['Υπνοδωμάτιο με κρεβάτι με ουρανό','Υδρομασάζ στη βεράντα','Το κρεβάτι της σουίτας','Γραφείο και καθρέφτης','Φωτιστικό στο υπνοδωμάτιο','Χώρος εργασίας','Καθιστικό'],['Canopy bedroom','Terrace hot tub','Suite bed','Desk and mirror','Bedroom pendant','Workspace','Living area'])
 const suite=t('Οι σουίτες','The suites'),photos=t('Φωτογραφίες','Gallery'),area=t('Τοποθεσία','Location'),contact=t('Επικοινωνία','Contact')
 const logo=`<a class="brand" href="#top"><img src="/logo.webp" width="72" height="72" alt="Anchor Suites Thessaloniki"></a>`
 const cta=`<a class="book" href="${book}">${t('Κράτηση','Book now')} <span>↗</span></a>`
 const arrows=`<button data-dir="-1" aria-label="${t('Προηγούμενη','Previous')}">←</button><button data-dir="1" aria-label="${t('Επόμενη','Next')}">→</button>`
 return `<!doctype html><html lang="${t('el','en')}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <link rel="icon" type="image/webp" href="/logo.webp"><title>${field('name')} | ${t('Σουίτες με υδρομασάζ στη Θεσσαλονίκη','Suites with hot tubs in Thessaloniki')}</title>
 <meta name="description" content="${local('intro')}"><link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin><style>${css}</style>
 <body id="top"> <header><div class="sky"><a id="weather" href="https://www.yr.no/en/forecast/daily-table/2-734077/Greece/Central%20Macedonia/Thessaloniki/Thessaloniki">${t('Καιρός στη Θεσσαλονίκη','Thessaloniki weather')} ↗</a><a href="https://api.met.no/doc/License">MET Norway</a></div>${logo}<nav id="links"><a href="#suites">${suite}</a><a href="#gallery">${photos}</a><a href="#location">${area}</a><a href="#arrival">${t('Πρόσβαση','Getting here')}</a><a href="#metro">${t('Μετρό','Metro')}</a><a href="#explore">${t('Χάρτης','Map')}</a><a href="#contact">${contact}</a></nav>
 <div class="actions"><a href="${t('/en/','/')}" lang="${t('en','el')}" aria-label="${t('English','Ελληνικά')}"><span aria-hidden="true">${t('🇬🇧','🇬🇷')}</span> <b>${t('EN','ΕΛ')}</b></a>${cta}<button id="menu" aria-controls="links" aria-expanded="false" aria-label="Menu">☰</button></div></header>
<main><section class="hero">
 ${slides.map((src,i)=>`<img class="slide ${i?'':'on'}" src="${src}" fetchpriority="${i?'low':'high'}" alt="">`).join('')}
 <div class="caption"><div class="label">${t('Θεσσαλονίκη, Ελλάδα','Thessaloniki, Greece')}</div>
 <h1>${field('name').replace(/ Suites$/,' <i>Suites</i>')}</h1><p>${local('intro')}</p></div>
 <div class="bottom"><a href="#suites"><span>↓</span>${t('Ανακαλύψτε','Explore')}</a>
 <div class="controls"><div class="count"><b aria-live="polite">01</b><em></em>${String(slides.length).padStart(2,'0')}</div>${slides.length>1?arrows:''}</div></div></section>
 <section class="split" id="suites"><article><div class="label">01 &nbsp; / &nbsp; ${suite}</div>
 <h2>${t('Μια βεράντα για δύο','Your private terrace')}</h2><p>${local('suite')}</p>
 <ul>${t(['Ιδιωτικό υδρομασάζ','Δωρεάν Wi-Fi','Κλιματισμός','Smart TV','Ηχομόνωση','Ψυγείο'],['Private hot tub','Free Wi-Fi','Air conditioning','Smart TV','Soundproofing','Refrigerator']).map(x=>'<li>'+x+'</li>').join('')}</ul>
 ${cta}</article><img loading="lazy" src="/photos/1.webp" alt="${alt[1]}"></section>
 <section id="gallery"><div class="label">02 &nbsp; / &nbsp; ${photos}</div><h2>${t('Σουίτες και βεράντα','Suites and terrace')}</h2>
 <div class="grid">${pics.map((src,i)=>`<button><img loading="lazy" src="${src}" alt="${gallery.length?photos+' '+(i+1):alt[i]}"></button>`).join('')}${photoStrip(data._id?data:fallback,'terracePhotos',en)}</div></section>
 <section class="split" id="location"><img loading="lazy" src="/photos/7.webp" alt="${t('Λευκός Πύργος','White Tower')}"><article><div class="label">03 &nbsp; / &nbsp; ${area}</div>
 <h2>${t('Στα Λαδάδικα','In Ladadika')}</h2><p>${local('location')}</p><p>${local('address')}</p>
 <a class="map" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.addressEn||fallback.addressEn)}">${t('Οδηγίες πρόσβασης','Get directions')} ↗</a></article></section>${photoStrip(data.travelGuide||savedGuide.travelGuide,'cityPhotos',en)}${guide(t,data,en)}</main>
 <footer id="contact">${logo}<div>${contact}<p><a href="tel:${field('phone').replace(/[^+0-9]/g,'')}">${field('phone')}</a><br><a href="mailto:${field('email')}">${field('email')}</a></p></div><div>Check-in &nbsp; 15:00 – 24:00<p>Check-out &nbsp; ${t('έως','by')} 12:00</p></div>${cta}<small>© Anchor Suites &nbsp; · &nbsp; ${t('Αριθμός άδειας','Licence')} 10607095430</small></footer>
 <dialog aria-label="${photos}"><button class="close" aria-label="${t('Κλείσιμο','Close')}">×</button><img alt=""><div class="photoCaption" aria-live="polite"></div><div class="controls">${arrows}</div></dialog>
 <script defer src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin></script><script>${script}</script></body></html>`
}
