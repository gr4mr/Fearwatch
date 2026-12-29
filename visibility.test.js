import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
import test from 'node:test'
import {controller,key} from './state.js'
import {layout,present,retry} from './placement.js'

const source=readFileSync('main.js','utf8').replace(/^import .*$/gm,'')
const tick=()=>new Promise(resolve=>setImmediate(resolve))
async function client(store,player,room='r'){
 const c={opens:0}
 const OBR={
   onReady:fn=>fn(),
   player:{getConnectionId:()=>player,getId:()=>player,getRole:()=>'PLAYER',onChange:f=>c.role=f},
   scene:{onReadyChange:f=>c.scene=f},
   broadcast:{onMessage:(_,f)=>c.send=(data,connectionId=player)=>f({data,connectionId})},
   action:{setBadgeText:async n=>c.badge=n},
   room:{id:room,onMetadataChange:f=>c.change=f,getMetadata:async()=>({})},
   viewport:{getWidth:()=>900,getHeight:()=>600},
   popover:{close:async()=>c.visible=false,open:async box=>{c.opens++;c.visible=true;c.left=box.anchorPosition.left}}
 }
 runInNewContext(source,{OBR,controller,key,layout,present,retry,URL,console,
   document:{body:{dataset:{page:'background'}},querySelector:()=>null},
   location:{href:'https://example.org/Fearwatch/background.html'},
   localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},
   addEventListener(){},setInterval(f,ms){if(ms===1500)c.resize=f}})
 await tick()
 return c
}
test('local hide survives reload and scene changes, preserves position and keeps badge live',async()=>{
 const store=new Map(),a=await client(store,'a')
 a.send({x:60,y:0});await tick()
 const saved=a.left
 a.send({hide:true});await tick()
 assert.equal(a.visible,false)
 a.change({[key]:{value:8,revision:1,changedAt:Date.now()}})
 assert.equal(a.badge,'8')
 const b=await client(store,'b')
 b.send({hide:true},'a');await tick()
 assert.equal(b.visible,true)
 assert.equal((await client(store,'a','other')).visible,true)
 assert.equal((await client(new Map(),'a')).visible,true)
 const restored=await client(store,'a')
 restored.scene(true);restored.resize();restored.role({role:'GM'});await tick()
 assert.equal(restored.opens,0)
 restored.role({role:'PLAYER'});restored.send({open:true});await tick()
 assert.equal(restored.left,saved)
 assert.equal((await client(store,'a')).visible,true)
})
