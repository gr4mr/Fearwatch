import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const manifest=JSON.parse(readFileSync('docs/manifest.json'))
const site=new URL('https://gr4mr.github.io/Fearwatch/')
const paths=[manifest.action.popover,manifest.background_url,manifest.action.icon,manifest.icon]
for(const path of paths){
  for(const base of [site.origin,new URL('manifest.json',site)]){
    assert.equal(new URL(path,base).href,new URL(path.split('/').pop(),site).href)
  }
}
for(const path of [...paths,'./hud.html','./preview.html']){
  const url=new URL(path,site)
  const local='docs/'+url.href.slice(site.href.length)
  assert(existsSync(local),local)
  if(path.endsWith('.html'))for(const [,asset] of readFileSync(local,'utf8').matchAll(/(?:src|href)="([^"]+)"/g)){
    assert(asset.startsWith('./')&&existsSync('docs/'+asset))
  }
}
assert(!readFileSync('Open-Preview.html','utf8').includes('src='))
console.log('Origin and manifest path resolution, assets and standalone preview checked')
