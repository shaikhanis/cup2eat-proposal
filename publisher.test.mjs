import {test} from 'node:test'
import assert from 'node:assert/strict'
import {snapshot} from './publisher.mjs'
test('public data excludes owner fields',()=>{
 const item={id:0,name:'Cup',description:'Test',price:'',stock:'',pack:''}
 const store={title:'Test'}
 assert.deepEqual(snapshot(store,[{...item,notes:'private',batch:'private',expiry:'private',tracking:'private'}]),{'store.json':store,'products.json':[item]})
})
