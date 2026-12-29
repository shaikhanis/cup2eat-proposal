import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {randomUUID,timingSafeEqual,createHash} from 'node:crypto'
const db=new DatabaseSync(process.env.DATABASE||'pitch.db')
db.exec('CREATE TABLE IF NOT EXISTS records(id TEXT PRIMARY KEY, data TEXT)')
const save=db.prepare('INSERT OR REPLACE INTO records VALUES(?,?)')
const get=id=>JSON.parse(String(db.prepare('SELECT data FROM records WHERE id=?').get(id)?.data||'null'))
const all=()=>db.prepare('SELECT data FROM records ORDER BY id').all().map(row=>JSON.parse(String(row.data)))
if(!get('0')) for(const item of JSON.parse(readFileSync('public/products.json','utf8').replace(/^\uFEFF/,''))) save.run(String(item.id),JSON.stringify(item))
const hash=value=>createHash('sha256').update(value).digest()
let hits=0
setInterval(()=>hits=0,60000).unref()
createServer(async(req,res)=>{
 const send=(code,data)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
 try{
 const path=req.url.slice(1)||'index.html'
 if(!path.startsWith('api/')){
 const type={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',woff2:'font/woff2'}[path.split('.').pop()]
 if(!type||!/^[\w.-]+$/.test(path))return send(404,null)
 const bytes=readFileSync('public/'+path)
 res.writeHead(200,{'Content-Type':type+'; charset=utf-8'})
 return res.end(bytes)
 }
 if(++hits>120)return send(429,null)
 if(path==='api/products')return send(200,all().filter(x=>typeof x.id==='number'))
 if(path!=='api/lead'&&(!process.env.OWNER_KEY||!timingSafeEqual(hash(req.headers.authorization||''),hash('Bearer '+process.env.OWNER_KEY))))return send(401,null)
 if(path==='api/admin'&&req.method==='GET')return send(200,all())
 if(req.method!=='POST'||req.headers['content-type']!=='application/json')return send(400,null)
 let body=''
 req.setEncoding('utf8')
 for await(const chunk of req){body+=chunk;if(body.length>10000)return send(413,null)}
 const data=JSON.parse(body)
 const id=String(data.id)
 const old=get(id)
 if(path==='api/lead'){
 if(!/^[a-f0-9-]{36}$/.test(id)||!data.consent||!/^\d{6}$/.test(data.PIN)||!/^\d{10}$/.test(data.Phone)||!data.City?.trim()||!data.Name?.trim()||!data.items?.length||!data.items.every(x=>Number.isInteger(x.qty)&&x.qty>0&&x.qty<=999999&&Number.isInteger(x.id)&&x.id>=0&&x.id<5))return send(422,null)
 if(!old)save.run(id,JSON.stringify({...data,status:'New',tracking:'',notes:'',sale:''}))
 return send(200,id)
 }
 if(path!=='api/admin'||!old)return send(404,null)
 const fields=typeof old.id==='number'?['price','pack','stock','batch','expiry','notes']:['status','tracking','notes','sale']
 for(const key of fields)if(typeof data[key]==='string')old[key]=data[key]
 save.run(id,JSON.stringify(old))
 send(200,true)
 }catch(error){send(error.code==='ENOENT'?404:400,null)}
}).listen(4173,'127.0.0.1')
