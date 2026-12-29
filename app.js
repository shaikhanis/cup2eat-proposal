import {monthly} from './math.js'
const $=s=>document.querySelector(s)
const main=$('main'), dialog=$('dialog')
const local=location.hostname==='127.0.0.1'
$('#owner').hidden=!local
let products=[],bag=[],key='',slide=0,playing=false,start
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const btn=(a,t,c='')=>`<button class="${c}" data-action="${a}">${t}</button>`
const link=(a,t)=>`<a class=btn href="#${a}">${t} ↗</a>`
const photo='<img loading=lazy width=1254 height=1254 src="cup.webp" alt="Chocolate rim biscuit cup concept">'
const choices=(label,list)=>`<label>${label}<select name="${label}">${list.map(x=>`<option>${esc(x)}</option>`).join('')}</select></label>`
const field=(n,type='text',v='',attrs='required')=>`<label>${n}<input name="${n}" type="${type}" value="${esc(v)}" maxlength=100 ${attrs}></label>`
const num=(n,v,min=1)=>field(n,'number',v,'required min='+min+' max=999999')
const cities=['Delhi','Noida','Ghaziabad','Gurugram','Faridabad']
const flavour=()=>choices('Product',products.map(x=>x.name))
const proof=(path,title)=>`<p><a href="https://www.instagram.com/cup2eat/${path}/">${title} ↗</a></p>`
const faq=`<h2>FAQs</h2>${Object.entries({
'What does a cup cost?':'Request a quote with your quantity and delivery PIN for current rates and minimums.',
'Can I serve hot chai?':'Confirm suitable temperature, serving time and capacity with the team before use.',
'What about allergens and packaging?':'Ask for the current ingredient list, allergen declaration, seal, batch and best-before details before serving.',
'When will my box arrive?':'Delivery depends on availability and PIN. Confirm dispatch before planning an event.'
}).map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}`
const contact=`<h2>Talk to Cup2Eat</h2><a href="tel:+919818192575">+91 98181 92575</a><p><a href="https://maps.google.com/?q=1040+G+Nyay+Khand+1+Indirapuram+Ghaziabad">1040 G, Nyay Khand 1, Indirapuram, Ghaziabad, Uttar Pradesh ↗</a></p>${btn('draft','Draft WhatsApp message')}${proof('','@cup2eat')}`
const partner=`<h2>CHOCOP × Delhi NCR</h2><p>Cup2Eat announced exclusive marketing and distribution for CHOCOP across Delhi NCR. Confirm partner stock and delivery separately.</p>${choices('Territory',cities)}${btn('partner','Check availability')}${proof('p/DhhapuqBt1R','Partnership announcement')}`
const about=`<h2>Eat your drink.</h2><p>Meet Varun Khera, founder of Cup2Eat. When the drink is finished, the biscuit cup becomes dessert.</p>${proof('p/DdwPouREty8','Catalogue')}${proof('p/DdwYDEWkkAO','Events & certificates')}${proof('reel/DhhXdfkhfeU','Chocolate coating')}${proof('reel/DhiGX5GBQcb','Brand reel')}${proof('p/DhcaqO1ycue','Dispatch')}`
const bulk=`<h2>Serving a crowd?</h2><p>Plan a chai counter at a wedding, pair espresso with dessert in your café or ask about distribution.</p>${btn('quote','Wholesale quote')} ${link('calc','Café calculator')}`
const home=`<div class=hero><div><small>✦ &nbsp; Edible biscuit cups</small><h1>Beyond the<br><span>last sip.</span></h1><p>Pour your favourite drink into a biscuit cup. Sip it down, then crunch into dessert.</p><a class="btn primary" href="#cups">Explore cups &nbsp; ↓</a> &nbsp; ${btn('quote','Wholesale quote ↗','outline')}</div><figure>${photo.replace('loading=lazy','fetchpriority=high')}<figcaption>Concept illustration</figcaption></figure></div>
<div class=strip>✦ Pour ✦ Sip ✦ Crunch ✦ Repeat ✦</div>
<section><small>Flavour finder</small><div id=slide tabindex=0></div><div id=controls></div></section><section class=item>${bulk}</section><section>${partner}</section><section>${about}</section><section>${faq}</section><section>${contact}</section>`
function carousel(){
 const item=products[slide]
 $('#slide').innerHTML=`<h2>${item.name}</h2><p>Try pairing with ${['espresso','cold coffee','masala chai','mocha','rabri'][slide]}.</p>${link('cup/'+slide,'View cup')}`
 $('#controls').innerHTML=btn('prev','←')+products.map(x=>btn('slide/'+x.id,x.id===slide?'●':'○','outline')).join('')+btn('next','→')+btn('play',playing?'Pause':'Play')
}
setInterval(()=>{if(playing&&$('#slide')&&!document.hidden){slide=(slide+1)%5;carousel()}},4500)
function catalog(){
 const items=products.filter(x=>x.name.toLowerCase().includes($('#search').value.toLowerCase())&&(!$('#category').selectedIndex||($('#category').selectedIndex===1?x.id<3:x.id>=3)))
 $('#items').innerHTML=items.map(x=>`<div class=item>${photo}<h3>${x.name}</h3>${facts(x)}${link('cup/'+x.id,'Choose')}</div>`).join('')||'No matching cups.'
}
function facts(x){
 return '<p>'+[x.price?'₹'+esc(x.price):'Price on request',esc(x.pack)||'Pack pending',x.stock===''?'Check stock':Number(x.stock)?esc(x.stock)+' available':'Out of stock'].join(' · ')+'</p>'
}
function render(){
 dialog.close()
 $('nav').classList.remove('open')
 const [page,id]=location.hash.slice(1).split('/')
 const item=products[id]
 const pages={about,contact,faq,partner,bulk:bulk+btn('sample','Request sample'),cups:`<h2>Compare cups</h2>Concept illustration shared across flavours.${field('Search','search','','id=search')}${choices('Category',['All','Classic','Speciality']) .replace('<select','<select id=category')}<div class=grid id=items></div>${btn('sample','Build sample box')}`,
 calc:`<h2>Café profit calculator</h2>Illustrative inputs · ₹ per serving<form id=math class=grid>${['Current cup','Edible cup','Price uplift','Daily servings','Operating days'].map((n,i)=>field(n,'number','','required min=0 step='+(i<3?'0.01':'1')+(i===4?' max=31':''))).join('')}</form>Monthly incremental gross profit = (uplift + current cost − edible cost) × servings × days<h3 id=result>Enter assumptions</h3>Before other costs. Results vary.`,
 owner:local?'<h2>Owner workspace</h2><form id=login>'+field('Access key','password')+'<button>Unlock</button></form>':''}
 if(page==='cup'&&item)pages.cup=`<div class=grid><div>${photo}Concept illustration</div><div><h2>${item.name}</h2>${facts(item)}Confirm ingredients, allergens, capacity and serving instructions before use.<form id=add>${flavour()}${choices('Pack',[item.pack||'Confirm size','Custom mix'])}${step() }<button>Add to bag</button></form>${btn('sample','Request sample')}</div></div>`
 main.innerHTML=pages[page]?'<section>'+pages[page]+'</section>':home
 if($('#items'))catalog()
 if($('#add'))$('#add select').selectedIndex=Number(id)
 if($('#slide'))carousel()
 if(page==='owner'&&key)admin()
 scrollTo(0,0)
}
const step=()=>'<div class=row>'+btn('minus','−','outline')+num('Quantity',1)+btn('plus','+','outline')+'</div>'
function modal(html){$('article').innerHTML=html;dialog.showModal()}
const summary=()=>bag.map(x=>products[x.id].name+' × '+x.qty+' '+x.pack).join(', ')
function basket(){
 $('.bag b').textContent=bag.length
 modal('<h3>Enquiry bag</h3>'+bag.map((x,i)=>'<p>'+esc(products[x.id].name+' × '+x.qty+' '+x.pack)+btn('remove/'+i,'Remove')+'</p>').join('')+(bag.length?btn('checkout','Preview quote'):'Your bag is empty. '+link('cups','Browse cups')))
}
const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
let request,record
function enquiry(kind){
 request=crypto.randomUUID()
 modal(`<h3>${kind}</h3>Use fictional details only.<form id=lead>${kind==='Sample'?products.map(x=>num(x.name,x.id?0:1,0)).join(''):kind==='Wholesale'?choices('Business',['Café','Restaurant','Chai cart','Catering','Wedding','Corporate','Distributor','College event','Dessert parlour'])+flavour()+num('Guests',1)+num('Servings',1)+'<p id=estimate>1 cup</p>'+field('Date','date','','required min='+today()):esc(summary())}
 ${field('City')}${field('PIN','text','','required pattern="[1-9][0-9]{5}" inputmode=numeric')}${field('Name')}${field('Phone','tel','','required pattern="[0-9]{10}"')}${local?'<label><input name=consent type=checkbox required> Save synthetic enquiry locally</label>':''}<button>Review ${kind}</button></form>`)
 $('#lead').dataset.kind=kind
}
function draft(message){
 modal('<h3>WhatsApp draft</h3><p>'+esc(message)+'</p><a class=btn href="https://wa.me/919818192575?text='+encodeURIComponent(message)+'">Open WhatsApp ↗</a>')
}
async function api(path,data){
 const res=await fetch('api/'+path,{headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},method:data?'POST':'GET',body:JSON.stringify(data)})
 if(!res.ok)throw Error(String(res.status))
 return res.json()
}
function notice(msg){$('output').textContent=msg;setTimeout(()=>$('output').textContent='',3500)}
function error(){(dialog.open?$('article'):main).insertAdjacentHTML('afterbegin','<p role=alert>Request failed. Check access, connection and inputs.</p>')}
document.addEventListener('click',async e=>{
 if(/** @type {any} */ (e.target).closest('a'))dialog.close()
 const button=/** @type {any} */ (e.target).closest('button[data-action]')
 if(!button)return
 e.preventDefault()
 const [a,i]=button.dataset.action.split('/')
 switch(a){
 case 'menu':button.setAttribute('aria-expanded',$('nav').classList.toggle('open'));break
 case 'close':dialog.close();break
 case 'basket':basket();break
 case 'remove':bag.splice(Number(i),1);basket();break
 case 'plus':$('#add input').stepUp();break
 case 'minus':$('#add input').stepDown();break
 case 'checkout':enquiry('Basket');break
 case 'sample':enquiry('Sample');break
 case 'quote':enquiry('Wholesale');break
 case 'partner':draft('Please confirm CHOCOP stock and delivery in '+$('select').value);break
 case 'draft':draft('Please confirm pricing and availability for '+(record?.message||summary()||'a sample box in my city'));break
 case 'save':
 button.disabled=true
 try{const ref=await api('lead',record);modal('<h3>Saved locally</h3>'+esc(ref)+'<p>'+btn('draft','WhatsApp draft')+'</p>')}
 catch{button.disabled=false;error()}break
 case 'prev':case 'next':case 'slide':case 'play':
 playing=a==='play'&&!playing
 slide=i!==undefined?Number(i):(slide+(a==='prev'?4:a==='next'?1:0))%5
 carousel();break
 case 'logout':key='';render();break
 case 'repeat':bag=records.find(x=>x.id===i).items.slice();basket();break
 case 'csv':download();break
 }
})
document.oninput=e=>{
 if($('#items'))catalog()
 const f=/** @type {any} */ (e.target).form
 if(f?.id==='math'){
 const [a,b,c,d,n]=[...f.elements].map(x=>x.valueAsNumber)
 $('#result').textContent=f.matches(':valid')?'₹'+monthly(a,b,c,d,n).toFixed(2):'Enter valid assumptions'
 }
 if(f?.elements.Guests)$('#estimate').textContent=f.elements.Guests.value*f.elements.Servings.value+' cups'
}
document.onsubmit=async e=>{
 e.preventDefault()
 const f=/** @type {any} */ (e.target),d=/** @type {Record<string,string>} */ (Object.fromEntries(new FormData(f)))
 if(Object.values(d).some(v=>!v.trim())&&f.id==='lead')return notice('Complete every field')
 try{
 if(f.id==='login'){key=d['Access key'];await admin()}
 if(f.dataset.edit){await api('admin',{...d,id:f.dataset.edit});await admin();notice('Saved')}
 if(f.id==='add'){bag.push({id:f.elements.Product.selectedIndex,qty:+d.Quantity,pack:d.Pack});basket()}
 if(f.id==='lead'){
 const kind=f.dataset.kind
 const items=kind==='Sample'?products.map(x=>({id:x.id,qty:+d[x.name]})).filter(x=>x.qty):kind==='Basket'?bag.slice():[{id:f.elements.Product.selectedIndex,qty:Number(d.Guests)*Number(d.Servings)}]
 if(!items.length||items.some(x=>x.qty>999999))return notice('Choose 1–999999 cups per flavour')
 const message=kind+' · '+items.map(x=>products[x.id].name+' × '+x.qty+' '+(x.pack||'')).join(', ')+' · '+d.City+' '+d.PIN+' '+(d.Date||'')
 record={...d,id:request,items,message}
 modal('<h3>Quote preview</h3><p>'+esc(message)+'</p>Pricing and delivery require confirmation.<p>'+(local?btn('save','Save locally'):'Demo only. No submission.')+'</p>'+btn('draft','WhatsApp draft'))
 }
 }catch{error()}
}
let records=[]
async function admin(){
 records=await api('admin')
 const leads=records.filter(x=>typeof x.id==='string')
 main.innerHTML='<section><h2>Owner workspace</h2>'+btn('logout','Lock')+btn('csv','Export CSV')+'<p>'+leads.length+' enquiries · '+leads.filter(x=>x.status==='Delivered').length+' delivered · ₹'+leads.reduce((s,x)=>s+(x.status==='Delivered'?Number(x.sale):0),0)+' delivered sales</p><div class=grid>'+records.map(x=>`<form data-edit="${x.id}"><h3>${esc(x.name||x.Name)}</h3>${x.message?esc([x.id,x.message,x.Phone,x.Business].join(' '))+choices('status',['New','Quoted','Ordered','Dispatched','Delivered','Follow-up'].map(s=>s)).replace('<option>'+x.status,'<option selected>'+x.status)+btn('repeat/'+x.id,'Reorder'):''}${(x.message?['tracking','notes','sale']:['price','pack','stock','batch','expiry','notes']).map(k=>field(k,k==='expiry'?'date':['stock','price','sale'].includes(k)?'number':'text',x[k],'min=0 step=any')).join('')}<button>Save</button></form>`).join('')+'</div></section>'
}
function download(){
 const fields=['id','Name','Phone','message','status','tracking','sale','notes']
 const csv=[fields,...records.map(x=>fields.map(k=>x[k]??''))].map(row=>row.map(v=>'"'+String(v).replace(/^[\s=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='records.csv';a.click();URL.revokeObjectURL(a.href)
}
window.onhashchange=render
window.onscroll=()=>{if($('figure')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)$('figure').style.setProperty('--tilt',Math.min(scrollY/18,20)+'deg')}
document.onpointerdown=e=>{start=e.clientX}
document.onpointerup=e=>{if(/** @type {any} */ (e.target).closest('#slide')&&Math.abs(e.clientX-start)>45)$(e.clientX>start?'[data-action=prev]':'[data-action=next]').click()}
document.onkeydown=e=>{if(/** @type {any} */ (e.target).id==='slide'&&['ArrowRight','ArrowLeft'].includes(e.key))$(e.key==='ArrowRight'?'[data-action=next]':'[data-action=prev]').click()}
try{products=local?await api('products'):await (await fetch('products.json')).json();render()}catch{error()}
