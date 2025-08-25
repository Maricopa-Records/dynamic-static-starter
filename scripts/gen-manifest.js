#!/usr/bin/env node
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const dist=path.join(process.cwd(),'dist'), data=path.join(dist,'data');
if(!fs.existsSync(dist)) fs.mkdirSync(dist,{recursive:true});
if(!fs.existsSync(data)) fs.mkdirSync(data,{recursive:true});
const files=fs.readdirSync(data).filter(f=>f.endsWith('.json')&&f!=='manifest.json').sort();
const hash=b=>crypto.createHash('sha1').update(b).digest('hex').slice(0,12);
const manifest={version:Date.now(),files:{}}; for(const f of files){manifest.files[`/data/${f}`]=hash(fs.readFileSync(path.join(data,f))); }
fs.writeFileSync(path.join(data,'manifest.json'), JSON.stringify(manifest));
const swSrc=path.join(process.cwd(),'scripts','sw.js'), swDest=path.join(dist,'sw.js');
if(fs.existsSync(swSrc)) fs.copyFileSync(swSrc, swDest);
console.log('[gen-manifest] ok');
