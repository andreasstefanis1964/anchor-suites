import {readFileSync,writeFileSync} from "node:fs"
const read=file=>readFileSync(file,"utf8")
writeFileSync("worker.mjs", "const savedGuide="+read("guide-data.json")+"\nconst files="+read("images.json")+"\nconst fallback="+read("property.json")+"\nconst css="+JSON.stringify(read("style.css"))+"\nconst script="+JSON.stringify(read("client.js"))+"\n"+read("site.mjs")+"\n"+read("guide.mjs"))
