import {slash} from './slash.js'
import test from 'node:test'
import assert from 'node:assert/strict'
test('blade sweep stays bounded and fades to silence',()=>{
 for(const rate of [44100,48000,96000]){
  const samples=slash(rate)
  assert.equal(samples.length,Math.ceil(rate*.52))
  assert(samples.every(v=>Number.isFinite(v)&&Math.abs(v)<.89))
  assert(samples.some(v=>Math.abs(v)>.8))
  assert(Math.abs(samples.at(-1))<.0001)
 }
})
