import fs from 'node:fs'
import {build} from 'esbuild'
const {outputFiles:[{text:js}]}=await build({entryPoints:['src/play.js'], bundle:true,loader:{'.jpg':'dataurl','.mp3':'dataurl'}, minify:true, legalComments:'inline', target:'es2020',write:false})
const license=fs.readFileSync('node_modules/three/LICENSE','utf8')
const template=fs.readFileSync('src/page.html','utf8').replace('<script>',()=>'<script>/*\n'+license+'\n*/\n')
const html=template.replace('/*styles*/',()=>fs.readFileSync('src/style.css','utf8')+fs.readFileSync('src/outbreak.css','utf8')).replace('/*game*/',()=>js.replace(/<\/script/gi,'<\\/script'))
fs.mkdirSync('dist/fonts',{recursive:true})
for(const file of ['portrait.png','background.jpg'])fs.copyFileSync('src/'+file,'dist/'+file)
for(const file of fs.readdirSync('src/fonts'))fs.copyFileSync('src/fonts/'+file,'dist/fonts/'+file)
fs.writeFileSync('dist/index.html',html)
console.log('Offline game built',html.length)
