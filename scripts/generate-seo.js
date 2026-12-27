const fs=require('fs');const path=require('path');
const DATE='2026-12-27';const BASE='https://yingmuk.com';
const TITLE='YUYU TOY | Wholesale Shoe Charms, Focal Beads, Keychains & Bags';
const DESC='Wholesale PVC shoe charms, focal beads for beadable pens, keychains, straw toppers, rings and bags. 460+ designs, low MOQ, custom logo welcome. Send an enquiry to YUYU TOY.';
const OGIMG=BASE+'/images/gemini_google_com_20261223-102459_image.webp';
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const raw=JSON.parse(fs.readFileSync('data.json','utf8'));
const products=Array.isArray(raw)?raw:(raw.products||raw.items||[]);
console.log('products',products.length);
const seen=new Map();const fallbacks=[];const urls=[];
fs.mkdirSync('product',{recursive:true});
for(const p of products){
let sku=String(p.sku||'').trim();
if(!sku||seen.has(sku)){const orig=sku;sku=String(p.id||'').trim();fallbacks.push({id:p.id,sku:orig||'(missing)',used:sku});}
if(seen.has(sku)){sku=sku+'-'+p.id;fallbacks.push({id:p.id,sku:'(dup-id)',used:sku});}
seen.set(sku,p.id);
const file=sku.replace(/[^A-Za-z0-9._-]/g,'-');
const name=p.name||sku;const cat=p.category||'';
const imgs=[];const add=u=>{if(u&&!imgs.includes(u))imgs.push(u);};
add(p.image);(p.images||[]).forEach(add);(p.gallery||[]).forEach(add);
const abs=u=>/^https?:/.test(u)?u:BASE+'/'+String(u).replace(/^\//,'');
const descText=String(p.description||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const meta=(name+' ('+sku+') - wholesale from YUYU TOY. '+(descText||'PVC shoe charms, focal beads, keychains and bags, low MOQ, custom logo welcome.')).slice(0,300);
const price=p.price||p.price_range||'';
const rows=[['SKU',sku],['Category',cat],['Price',price],['MOQ',p.moq],['Lead Time',p.lead_time],['Supply Ability',p.supply_ability],['Material',p.material],['Size',p.size],['Weight',p.weight],['Packing',p.packing],['Port',p.port],['Payment Terms',p.payment_terms]].filter(r=>r[1]);
const html='<!DOCTYPE html>\n<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
+'<title>'+esc(name)+' '+esc(sku)+' | YUYU TOY Wholesale</title>'
+'<meta name="description" content="'+esc(meta)+'">'
+'<meta property="og:title" content="'+esc(name)+' '+esc(sku)+' | YUYU TOY">'
+'<meta property="og:description" content="'+esc(meta)+'">'
+(imgs[0]?'<meta property="og:image" content="'+esc(abs(imgs[0]))+'">':'')
+'<link rel="canonical" href="'+BASE+'/product/'+encodeURIComponent(file)+'.html">'
+'<style>body{font-family:Arial,sans-serif;max-width:1000px;margin:0 auto;padding:24px;color:#222}a{color:#b7791f}.main{max-width:640px;width:100%}.gal img{width:150px;margin:6px}table{border-collapse:collapse}td{border:1px solid #ddd;padding:8px 14px}</style></head><body>'
+'<nav><a href="/">Home</a> &gt; <a href="/#products">'+esc(cat||'Products')+'</a></nav>'
+'<h1>'+esc(name)+'</h1><p>SKU: '+esc(sku)+'</p>'
+(imgs[0]?'<img class="main" src="'+esc(abs(imgs[0]))+'" alt="'+esc(name)+' '+esc(sku)+'">':'')
+'<div class="gal">'+imgs.slice(1).map(u=>'<img src="'+esc(abs(u))+'" alt="'+esc(name)+'">').join('')+'</div>'
+'<table>'+rows.map(r=>'<tr><td><strong>'+r[0]+'</strong></td><td>'+esc(r[1])+'</td></tr>').join('')+'</table>'
+'<h2>Description</h2><div>'+(p.description||esc(descText))+'</div>'
+'<p><a href="/">Back to home</a> | <a href="/#products">Back to '+esc(cat||'category')+'</a></p>'
+'</body></html>\n';
fs.writeFileSync(path.join('product',file+'.html'),html);
urls.push(BASE+'/product/'+encodeURIComponent(file)+'.html');
}
console.log('fallbacks',JSON.stringify(fallbacks));
fs.writeFileSync('robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+BASE+'/sitemap.xml\n');
const sm=['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">','<url><loc>'+BASE+'/</loc><lastmod>'+DATE+'</lastmod></url>'].concat(urls.map(u=>'<url><loc>'+u+'</loc><lastmod>'+DATE+'</lastmod></url>')).concat(['</urlset>','']).join('\n');
fs.writeFileSync('sitemap.xml',sm);
console.log('sitemap urls',urls.length+1);
let idx=fs.readFileSync('index.html','utf8');
const before=idx;
idx=idx.replace(/<title>[^<]*<\/title>/,'<title>'+TITLE+'</title>');
idx=idx.replace(/<meta name="description"[^>]*>\n?/g,'').replace(/<meta property="og:(title|description|image)"[^>]*>\n?/g,'');
idx=idx.replace('</title>','</title>\n<meta name="description" content="'+DESC+'">\n<meta property="og:title" content="'+TITLE+'">\n<meta property="og:description" content="'+DESC+'">\n<meta property="og:image" content="'+OGIMG+'">');
idx=idx.replace("document.title=site.site_name||'YINGMUK';","document.title='"+TITLE+"';");
const oldWrap="showCategory=function(idx,page){document.getElementById('searchBox').value='';origShowCategory(idx,page);};";
const newWrap="showCategory=function(idx,page,sub){document.getElementById('searchBox').value='';origShowCategory(idx,page,sub);};";
if(idx.includes(oldWrap)){idx=idx.replace(oldWrap,newWrap);console.log('subcategory wrapper fixed');}
else if(idx.includes(newWrap)){console.log('subcategory wrapper already fixed');}
else{console.log('WARNING wrapper pattern not found');}
if(idx!==before)fs.writeFileSync('index.html',idx);
console.log('done');
let idx2=fs.readFileSync('index.html','utf8');
const fixed=idx2.replace(/showCategory=function\(idx,page\)\{([\s\S]*?)origShowCategory\(idx,page\);/, 'showCategory=function(idx,page,sub){$1origShowCategory(idx,page,sub);');
console.log('wrapper regex changed', fixed!==idx2);
if(fixed!==idx2)fs.writeFileSync('index.html',fixed);
let idx3=fs.readFileSync('index.html','utf8');
const fixed3=idx3.split('return origShowCategory(idx,page);').join('return origShowCategory(idx,page,arguments[2]);');
console.log('arguments fix changed',fixed3!==idx3);
if(fixed3!==idx3)fs.writeFileSync('index.html',fixed3);
let idx4=fs.readFileSync('index.html','utf8');
const fixed4=idx4.split('document.title=site.site_name||"YINGMUK";').join("document.title='"+TITLE+"';");
console.log('title fix changed',fixed4!==idx4);
if(fixed4!==idx4)fs.writeFileSync('index.html',fixed4);
