import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'
import {rmSync} from 'node:fs'
const live=process.argv[2]
const url=live||'http://127.0.0.1:4173/'
const access=randomUUID()
const file='qa-'+access+'.db'
const server=live?null:spawn(process.execPath,['server.mjs'],{env:{...process.env,OWNER_KEY:access,DATABASE:file}})
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({reducedMotion:'reduce'})
 p.setDefaultTimeout(3500)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const click=s=>p.locator(s).first().click()
 const action=a=>click('[data-action="'+a+'"]')
 const fill=(k,v)=>p.locator('[name="'+k+'"]').first().fill(v)
 assert.equal((await p.goto(url)).status(),200)
 await p.waitForSelector('h1')
 await p.evaluate(()=>document.fonts.ready)
 for(const width of [320,360,390,430,768,1024,1440,1920]){
 await p.setViewportSize({width,height:900})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.images[0].naturalWidth>0))
 if([390,1440].includes(width))await p.screenshot({path:'test-results/'+width+'.png'})
 }
 await action('next')
 await p.locator('#slide').press('ArrowLeft')
 for(const route of ['bulk','partner','faq','contact','about','calc','cups']){
 await p.goto(url+'#'+route)
 await p.reload()
 await p.waitForSelector('h2')
 if(route==='calc'){
 for(const [i,v] of ['2','7','10','100','25'].entries())await p.locator('#math input').nth(i).fill(v)
 assert.equal(await p.innerText('#result'),'₹12500.00')
 }
 }
 await fill('Search','zzz')
 assert.equal(await p.locator('.item').count(),0)
 await fill('Search','Vanilla')
 await click('.item a')
 await action('plus')
 await click('#add button:not([data-action])')
 await action('checkout')
 async function review(){
 await click('#lead button')
 assert(await p.isVisible('#lead'))
 for(const [n,v] of Object.entries({City:'Test City',PIN:'201014',Name:'<em>Demo</em>',Phone:'0000000000'}))await fill(n,v)
 if(!live)await p.check('[name=consent]')
 await click('#lead button')
 await p.waitForSelector('[data-action=draft]')
 if(!live){await action('save');await p.waitForSelector('article h3:text("Saved locally")')}
 await action('draft')
 assert((await p.getAttribute('dialog a','href')).includes('Test%20City'))
 await p.keyboard.press('Escape')
 }
 await review()
 await action('sample')
 await review()
 await p.goto(url+'#bulk')
 await action('quote')
 await fill('Date','2031-05-10')
 await review()
 if(!live){
 assert.equal((await fetch(url+'api/admin')).status,401)
 await p.goto(url+'#owner')
 await fill('Access key',access)
 await click('#login button')
 await p.waitForSelector('[data-edit]')
 assert.equal(await p.locator('[data-edit]').count(),8)
 await fill('price','11')
 await fill('stock','8')
 await click('[data-edit] button')
 await p.waitForSelector('output:text("Saved")')
 await p.selectOption('[name=status]','Ordered')
 await click('form:has(select) button:last-child')
 await p.waitForSelector('form:has(option[selected])')
 await p.reload()
 await p.waitForSelector('h1',{state:'detached'})
 const data=await (await fetch(url+'api/admin',{headers:{Authorization:'Bearer '+access}})).json()
 assert.equal(data.find(x=>x.id===0).stock,'8')
 assert(data.some(x=>x.status==='Ordered'))
 for(let i=0;i<121;i++)if((await fetch(url+'api/products')).status===429){console.log('429 confirmed');break}
 }
 assert.deepEqual(errors,[])
 console.log('PASS',url)
}finally{
 await browser.close()
 if(server){server.kill();await new Promise(resolve=>server.once('exit',resolve));rmSync(file,{force:true})}
}

