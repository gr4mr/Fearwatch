import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const manifest=JSON.parse(readFileSync('docs/manifest.json'))
for(const path of [manifest.action.popover,manifest.background_url,manifest.action.icon,manifest.icon,'./hud.html','./preview.html']){
 assert(path.startsWith('./')&&existsSync('docs/'+path))
 if(path.endsWith('.html'))for(const [,asset] of readFileSync('docs/'+path,'utf8').matchAll(/(?:src|href)="([^"]+)"/g)){
   assert(asset.startsWith('./')&&existsSync('docs/'+asset))
 }
}
assert(!readFileSync('Open-Preview.html','utf8').includes('src='))
console.log('Relative entry points, assets and standalone preview checked')
