async function weather(){
 try{
  const res=await fetch('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=40.635&lon=22.9364',{
   headers:{'User-Agent':'AnchorSuites/1.0 https://anchor-suites-preview.andreas-8e1.workers.dev/'},
   cf:{cacheEverything:true,cacheTtl:1800},signal:AbortSignal.timeout(6000)})
  const rows=(await res.json()).properties.timeseries
  const row=rows.find(item=>Math.abs(Date.parse(item.time)-Date.now())<3600000)
  return Response.json({temp:row.data.instant.details.air_temperature,sky:row.data.next_1_hours.summary.symbol_code},{headers:{'Cache-Control':'public,max-age=900'}})
 }catch{return new Response(null,{status:503})}
}
function guide(t,data,en){
 const map=data.cityMap||savedGuide.cityMap
 const travel=data.travelGuide||savedGuide.travelGuide
 const local=(obj,key)=>String(obj?.[key+(en?'En':'')]||obj?.[key]||obj?.[key+'En']||'')
 const label=key=>escapeHtml(local(travel,key))
 const valid=p=>Number.isFinite(p?.lat)&&Math.abs(p.lat)<=90&&Number.isFinite(p.lon)&&Math.abs(p.lon)<=180
 const modeOf=p=>['transit','walking','driving','bicycling'].includes(p.mode)?p.mode:'walking'
 const point=p=>[local(p,'name'),p.lat,p.lon,local(p,'detail'),modeOf(p)]
 const home=point(valid(map.hotel)?map.hotel:savedGuide.cityMap.hotel)
 const localEnglishAddress=map.hotel?.detailEn||home[3]
 const hotel=[home[0],localEnglishAddress,'Thessaloniki'].join(', ')
 const categories=(map.categories||[]).filter(c=>local(c,'name'))
 const groups=categories.map(c=>({
  inbound:['arrival','metro'].includes(c.kind),
  points:(c.points||[]).filter(p=>valid(p)&&!p.hidden&&local(p,'name')).map(point)
 }))
 const mapData=JSON.stringify({home,groups,hotel}).replaceAll('<','\\u003c')
 const jump=(kind,key)=>{
  const i=categories.findIndex(c=>c.kind===kind)
  return i<0?'':`<a href="#explore" class="jump" data-filter="${i}">${label(key)} ↓</a>`
 }
 const directions=(origin,mode)=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(hotel)+'&travelmode='+mode+(origin?'&origin='+encodeURIComponent(origin):'')
 const embedded=(origin,mode)=>{
  const flags={walking:'w',driving:'d',transit:'r',bicycling:'b'}
  const params=new URLSearchParams({output:'embed',hl:en?'en':'el',...(origin?{saddr:origin,daddr:hotel,dirflg:flags[mode]}:{q:hotel,z:16})})
  return 'https://maps.google.com/maps?'+escapeHtml(params)
 }
 const route=t('Διαδρομή στον χάρτη','Map directions')
 const choices=(travel.routes||[]).map(r=>[escapeHtml(local(r,'name')),escapeHtml(local(r,'description')),r.origin,modeOf(r),r.icon])
 const hours=local(travel,'hoursUrl')
 return `<section class="travel" id="arrival"><div class="label">04 &nbsp; / &nbsp; ${t('Πρόσβαση','Travel')}</div>
 <h2>${label('title')}</h2><div class="routes">${choices.map(([name,description,origin,mode,icon])=>`<article><svg viewBox="0 0 32 32" width="36" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="${['M3 15l11-5V5q2-6 4 0v5l11 5v4l-11-3v8l4 3v2l-6-1-6 1v-2l4-3v-8L3 19Z','M4 16l12-5 12 5-4 9-8-3-8 3Z M8 14V7h16v7M13 7V3h6v4M16 11v11M2 29l6-2 8 2 8-2 6 2','M4 15l4-9h16l4 9v10H4ZM4 15h24M7 25v4m18-4v4M7 20h4m10 0h4'][icon==='air'?0:icon==='ship'?1:2]}"/></svg><h3>${name}</h3><p>${description}</p><iframe title="${name} · ${route}" src="${embedded(origin,mode)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe><a target="_blank" rel="noopener" class="map" href="${directions(origin,mode)}">${route} ↗</a></article>`).join('')}</div>
 ${jump('arrival','arrivalLink')}</section>
 <section id="metro"><div class="label">05 &nbsp; / &nbsp; ${label('line')}</div>
 <h2>${label('metroTitle')}</h2>
 <div class="metroline">${(travel.stations||[]).map(station=>`<span>${escapeHtml(local(station,'name'))}</span>`).join('')}</div>
 <p>${label('metroText')}</p>
 ${photoStrip(travel,'metroPhotos',en)}
 <div class="metroactions"><a href="${directions(travel.walkOrigin,'walking')}">${label('walkLabel')} ↗</a>${jump('metro','stationLink')}${hours.startsWith('https://')?`<a href="${escapeHtml(hours)}">${label('hoursLabel')} ↗</a>`:''}</div></section>
 <section id="explore"><div class="label">06 &nbsp; / &nbsp; ${t('Οδηγός πόλης','City guide')}</div><h2>${escapeHtml(local(map,'title'))}</h2>
 <script type="application/json" id="map-data">${mapData}</script>
 <div class="filters">${categories.map((c,i)=>`<button data-filter="${i}" aria-pressed="${i===0}">${escapeHtml(local(c,'name'))}</button>`).join('')}</div>
 <div class="atlas"><div id="citymap" aria-label="${t('Χάρτης Θεσσαλονίκης','Map of Thessaloniki')}"></div><div id="places"></div></div></section>`
}

function sanityPhotoUrl(photo){
 const match=/^image-([a-zA-Z0-9]+-\d+x\d+)-([a-z]+)$/.exec(photo?.asset?._ref)
 return match?'https://cdn.sanity.io/images/b79lwwx6/production/'+match[1]+'.'+match[2]:''
}
function photoStrip(travel,key,en){
 const cards=(travel[key]||[]).map((photo,i)=>{
  const url=sanityPhotoUrl(photo)
  if(!url)return ''
  const caption=escapeHtml((en?photo.captionEn:photo.caption)||photo.caption||photo.captionEn||('Thessaloniki · '+(i+1)))
  return `<button type="button"><img loading="lazy" decoding="async" src="${url}?w=840&auto=format" data-full="${url}?w=1600&auto=format" alt="${caption}">${key==='terracePhotos'?'':'<span>'+caption+'</span>'}</button>`
 }).join('')
 if(key==='terracePhotos')return cards
 return cards?`<div class="strip" id="${key}">${cards}</div>`:''
}
