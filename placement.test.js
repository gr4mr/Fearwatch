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
