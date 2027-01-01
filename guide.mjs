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
function guide(t){
 const hotel='Anchor Suites, Navmachias Ellis 4, Thessaloniki'
 const directions=(origin,mode)=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(hotel)+'&travelmode='+mode+(origin?'&origin='+encodeURIComponent(origin):'')
 const route=t('Διαδρομή στον χάρτη','Map directions')
 const choices=[
 [t('Αεροπορικώς','By air'),t('Από το αεροδρόμιο «Μακεδονία» πάρτε ταξί για τα Λαδάδικα ή το λεωφορείο 1Χ προς το κέντρο (1Ν τη νύχτα).','From Macedonia Airport, take a taxi to Ladadika or catch bus 1X towards the centre (1N at night).'),'Thessaloniki Airport SKG','driving'],
 [t('Ακτοπλοϊκώς','By ferry'),t('Από τον επιβατικό σταθμό «Μακεδονία» βγείτε προς το κέντρο. Περάστε την Κουντουριώτου προς τα Λαδάδικα και συνεχίστε με τα πόδια στη Ναυμαχίας Έλλης.','From the Makedonia passenger terminal, follow signs for the centre. Cross Kountouriotou towards Ladadika and walk to Navmachias Ellis Street.'),'Makedonia Passenger Terminal, Port of Thessaloniki','walking'],
 [t('Οδικώς','By car'),t('Ακολουθήστε τις πινακίδες προς το λιμάνι και τα Λαδάδικα. Για τα τελευταία μέτρα ελέγξτε τη σήμανση των πεζόδρομων και επιλέξτε χώρο στάθμευσης στην περιοχή.','Follow signs for the port and Ladadika. Look out for pedestrian streets near the suites and choose a nearby car park.'),'','driving']]
 const categories=t(['Αξιοθέατα','Εστιατόρια','Παραλίες','Μουσεία','Μετρό','Άφιξη'],['Sights','Restaurants','Beaches','Museums','Metro','Arrival'])
 return `<section class="travel" id="arrival"><div class="label">04 &nbsp; / &nbsp; ${t('Πρόσβαση','Travel')}</div>
 <h2>${t('Πώς θα έρθετε','Getting here')}</h2><div class="routes">${choices.map(([name,description,origin,mode],i)=>`<article><svg viewBox="0 0 32 32" width="36" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="${['M3 15l11-5V5q2-6 4 0v5l11 5v4l-11-3v8l4 3v2l-6-1-6 1v-2l4-3v-8L3 19Z','M4 16l12-5 12 5-4 9-8-3-8 3Z M8 14V7h16v7M13 7V3h6v4M16 11v11M2 29l6-2 8 2 8-2 6 2','M4 15l4-9h16l4 9v10H4ZM4 15h24M7 25v4m18-4v4M7 20h4m10 0h4'][i]}"/></svg><h3>${name}</h3><p>${description}</p><a class="map" href="${directions(origin,mode)}">${route} ↗</a></article>`).join('')}</div>
 <a href="#explore" class="map" data-filter="5">${t('Αεροδρόμιο και λιμάνι στον χάρτη','Show airport and port on map')} ↓</a></section>
 <section id="metro"><div class="label">05 &nbsp; / &nbsp; ${t('Γραμμή 1','Line 1')}</div>
 <h2>${t('Το νέο Μετρό Θεσσαλονίκης','Thessaloniki’s new Metro')}</h2>
 <div class="metroline"><span>${t('Νέος Σιδηροδρομικός Σταθμός','New Railway Station')}</span><span>${t('Δημοκρατίας','Dimokratias')}</span><span>${t('Βενιζέλου','Venizelou')}</span><span>${t('Αγίας Σοφίας','Agias Sofias')}</span></div>
 <p>${t('Από τον Νέο Σιδηροδρομικό Σταθμό πάρτε τη Γραμμή 1 προς Νέα Ελβετία. Κατεβείτε στη Βενιζέλου, δύο στάσεις μετά. Πριν βγείτε, αξίζει να δείτε τα αρχαιολογικά ευρήματα μέσα στον σταθμό. Συνεχίστε με τα πόδια προς τη θάλασσα και τα Λαδάδικα. Εναλλακτικά, μπορείτε να κατεβείτε στη Δημοκρατίας.','From the New Railway Station, take Line 1 towards Nea Elvetia. Get off at Venizelou, two stops away. Take a moment to see the archaeological remains inside the station, then walk towards the waterfront and Ladadika. Dimokratias is another nearby stop.')}</p>
 <div class="metroactions"><a href="${directions('Venizelou Metro Station, Thessaloniki','walking')}">${t('Με τα πόδια από Βενιζέλου','Walk from Venizelou')} ↗</a><a href="#explore" data-filter="4">${t('Σταθμοί στον χάρτη','Map of stations')} ↓</a><a href="https://www.thessmetro.gr/${t('','en/')}">${t('Ωράριο και ανακοινώσεις','Hours and service updates')} ↗</a></div></section>
 <section id="explore"><div class="label">06 &nbsp; / &nbsp; ${t('Οδηγός πόλης','City guide')}</div><h2>${t('Η Θεσσαλονίκη στον χάρτη','Explore Thessaloniki')}</h2>
 <div class="filters">${categories.map((name,i)=>`<button data-filter="${i}" aria-pressed="${i===0}">${name}</button>`).join('')}</div>
 <div class="atlas"><div id="citymap" aria-label="${t('Χάρτης Θεσσαλονίκης','Map of Thessaloniki')}"></div><div id="places"></div></div></section>`
}
