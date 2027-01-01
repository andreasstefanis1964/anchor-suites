import {render} from './worker.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const data=JSON.parse(readFileSync('guide-data.json'))
const payload=html=>JSON.parse(html.match(/id="map-data">(.+?)<\/script>/)[1])
for(const en of [true,false]){
 const page=render(data,en)
 assert.equal(payload(page).groups.flatMap(g=>g.points).length,13)
 assert.equal((page.match(/<article><svg/g)||[]).length,3)
 assert.ok(page.includes(en?'Walk from Venizelou':'Με τα πόδια από Βενιζέλου'))
}
const {categories}=data.cityMap
categories.reverse()
const test=categories[0].points
test[0].hidden=true
test.push({name:'</script><img>',lat:12,lon:20,mode:'transit'},{name:'invalid',lat:91,lon:20})
data.travelGuide.title='Νέα διαδρομή'
data.travelGuide.hoursUrl='javascript:alert(1)'
const page=render(data,false)
assert.ok(page.includes('Νέα διαδρομή'))
assert.ok(!page.includes('javascript:alert'))
assert.match(page,/class="jump" data-filter="1">Σταθμοί/)
assert.equal(payload(page).groups[0].points.length,2)
assert.equal(payload(page).groups[0].points[1][0],'</script><img>')
