const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const db = require('./database');
const port = 3000;
const host = '127.0.0.1';
const folder = path.join(__dirname,'public');
function valid(d,orders){
  const fields={customer:100,email:150,phone:24,...(orders?{address:250}:{subject:120,message:1500})};
  if(!d || Object.entries(fields).some(([k,max])=>typeof d[k]!=='string'||!d[k].trim()||d[k].length>max))return false;
  if(d.customer.trim().length<2||!/^\+?[\d ()-]+$/.test(d.phone)||!/^\d{7,15}$/.test(d.phone.replace(/\D/g,''))||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))return false;

  return !orders || (d.address.trim().length>=8 && Array.isArray(d.items)&&d.items.length>0&&d.items.length<=48&&
    d.items.every(x=>x&&Number.isSafeInteger(x.id)&&x.id>0&&['S','M','L','XL'].includes(x.size)&&
      Number.isInteger(x.qty)&&x.qty>0&&x.qty<=99));
}

const server=http.createServer(async(req,res)=>{
  const json=(code,value)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(value))};
  try{
    if(![host+':'+port,'localhost:'+port].includes(req.headers.host))return json(403,false);
    const url=req.url.split('?')[0];
    const table=url.slice(5);
    if(req.method==='GET'){
      if(['/api/posts','/api/products'].includes(url))return json(200,db.list(table));

      const file=url==='/'?'/index.html':url;
      if(!/^\/(images\/)?[\w.-]+\.(html|css|js|jpg)$/.test(file))return json(404,false);
      const data=await fs.promises.readFile(path.join(folder,file));
      const mime={html:'text/html',css:'text/css',js:'text/javascript',jpg:'image/jpeg'};
      res.writeHead(200,{'Content-Type':mime[file.split('.').pop()]});return res.end(data);
    }
    if(req.method!=='POST'||!['/api/orders','/api/messages'].includes(url))return json(404,false);
    if(!/^application\/json\b/i.test(req.headers['content-type']||''))return json(415,false);
    let body='';req.setEncoding('utf8');
    for await(const chunk of req){body+=chunk;if(body.length>20000)return json(413,false)}
    let data;
    try{data=JSON.parse(body)}catch{return json(400,false)}
    if(!valid(data,table==='orders'))return json(400,false);

    const result = table==='orders' ? db.order(data) : db.message(data);
    return result ? json(201,result) : json(400,false);
  }catch(error){console.error(error);json(error.code==='ENOENT'?404:500,false)}
});
server.listen(port,host,()=>console.log('Open http://'+host+':'+port));
