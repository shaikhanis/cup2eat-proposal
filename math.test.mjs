import {test} from 'node:test'
import assert from 'node:assert/strict'
import {monthly} from './public/math.js'
test('uplift, losses and closed days',()=>{
 assert.equal(monthly(2,7,10,100,25),12500)
 assert.equal(monthly(1,5,0,10,2),-80)
 assert.equal(Math.abs(monthly(1,5,0,10,0)),0)
})

