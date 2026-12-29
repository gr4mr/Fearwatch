import test from 'node:test'
import assert from 'node:assert/strict'
import {layout,show} from './placement.js'
test('release replaces only one local HUD and clamps on resize',async()=>{
 const calls=[],api={open:async p=>calls.push(p),close:async id=>calls.push(id)}
 const a=layout(900,600,false), b=layout(900,600,true)
 await show(api,'a','hud',a,false)
 const moved=layout(900,600,false,a.pos,900,900)
 await show(api,'a','hud',moved,true)
 assert.equal(calls[1],'a')
 assert.equal(calls[2].disableClickAway,true)
 assert.deepEqual(calls[2].anchorPosition,{left:596,top:516})
 assert.deepEqual(b.anchorPosition,{left:275,top:64})
 assert.deepEqual(layout(240,300,false,moved.pos).anchorPosition,{left:0,top:216})
})
import {present} from './placement.js'
test('reload recovers from empty viewport, stale HUD and transient open failure',async()=>{
 let width=0,opens=0,closes=0
 const api={viewport:{getWidth:()=>width++?900:0,getHeight:()=>600},
   popover:{close:async()=>{closes++},open:async()=>{if(!opens++)throw Error('loading')}}}
 const result=await present(api,'hud','hud.html',(w,h)=>layout(w,h,true,{x:1,y:1}),null,false,async()=>{})
 assert.deepEqual(result.box.anchorPosition,{left:550,top:504})
 assert.equal(opens,2)
 assert.equal(closes,2)
})
test('resize leaves a deliberately closed HUD alone',async()=>{
 const api={viewport:{getWidth:()=>900,getHeight:()=>600},popover:{getWidth:()=>undefined}}
 assert.equal(await present(api,'hud','hud.html',layout,'800,600',true,async()=>{}),undefined)
})
