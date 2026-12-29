import test from 'node:test'
import assert from 'node:assert/strict'
import {feedback} from './feedback.js'
test('group confirmed deltas until pause, reversal or silent sync',()=>{
 const label=feedback()
 assert.equal(label(-1,0),'−1 SPENT')
 assert.equal(label(-1,250),'−2 SPENT')
 assert.equal(label(-1,600),'−3 SPENT')
 assert.equal(label(1,710),'+1 GAINED')
 assert.equal(label(2,980),'+3 GAINED')
 assert.equal(label(1,2000),'+1 GAINED')
 assert.equal(label(0,2010),'')
 assert.equal(label(1,2030),'+1 GAINED')
})
