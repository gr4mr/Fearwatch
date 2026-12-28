import test from 'node:test'
import assert from 'node:assert/strict'
import {controller,key} from './state.js'
function fixture(){
 const subs=[],errors=[],writes=[]
 let meta={}
 const room={
   getMetadata:async()=>meta,
   onMetadataChange:f=>subs.push(f),
   setMetadata:async m=>{writes.push(m);meta=m;subs.forEach(f=>f(meta))}
 }
 function client(role='GM'){
   const events=[]
   const c=controller({room,player:{getRole:async()=>role}},(...args)=>events.push(args),e=>errors.push(e))
   return {...c,events}
 }
 return {room,client,writes,errors}
}
test('queue, bounds, echo suppression, two read-only observers',async()=>{
 const {client,writes}=fixture(),gm=client(),a=client('PLAYER'),b=client('PLAYER')
 await Promise.all([gm.start(),a.start(),b.start()])
 await gm.change(-1)
 await Promise.all(Array.from({length:18},()=>gm.change(1)))
 await gm.change(-1)
 assert.equal(writes.length,13)
 assert.deepEqual(gm.events,[[0,0],...Array.from({length:12},(_,i)=>[i+1,1]),[11,-1]])
 assert.deepEqual(a.events,gm.events);assert.deepEqual(b.events,gm.events)
})
test('player cannot write and rejection does not change count',async()=>{
 const {client,writes,errors,room}=fixture(),p=client('PLAYER'),gm=client()
 await p.start();await p.change(1);assert.equal(writes.length,0)
 await gm.start();room.setMetadata=async()=>{throw Error('Rejected')}
 await gm.change(1);assert.equal(errors.length,2);assert.deepEqual(gm.events,[[0,0]])
})
test('initial, unrelated, offline, historical, duplicate and fresh events',async()=>{
 const {client,room}=fixture()
 const set=(revision,changedAt=Date.now())=>room.setMetadata({other:1,[key]:{revision,value:revision,changedAt}})
 await set(4);const a=client();await a.start();await set(4)
 a.offline();await set(5);await a.sync();await set(6,1);await set(7);await set(7)
 assert.deepEqual(a.events,[[4,0],[5,0],[6,0],[7,1]])
})
test('separate rooms stay isolated',async()=>{
 const a=fixture().client(),b=fixture().client()
 await a.start();await b.start();await a.change(1)
 assert.deepEqual(b.events,[[0,0]])
})
test('simultaneous GMs can overwrite each other without atomic SDK writes',async()=>{
 const {client,room}=fixture(),a=client(),b=client()
 await a.start();await b.start();await Promise.all([a.change(1),b.change(1)])
 assert.equal((await room.getMetadata())[key].value,1)
})
