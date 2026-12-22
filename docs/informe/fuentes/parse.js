const fs=require('fs');
const base=process.argv[2], out=process.argv[3];
const x=fs.readFileSync(base+'/word/document.xml','utf8');
const rels=fs.readFileSync(base+'/word/_rels/document.xml.rels','utf8');
const relMap={}; for(const m of rels.matchAll(/<Relationship [^>]*?Id="([^"]+)"[^>]*?Target="([^"]+)"/g)) relMap[m[1]]=m[2];
for(const m of rels.matchAll(/<Relationship [^>]*?Target="([^"]+)"[^>]*?Id="([^"]+)"/g)) relMap[m[2]]=m[1];
const dec=s=>s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'");
const body=x.match(/<w:body>([\s\S]*)<\/w:body>/)[1];
function runs(p){ const r=[]; for(const m of p.matchAll(/<w:r[ >][\s\S]*?<\/w:r>/g)){ const t=[...m[0].matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map(a=>dec(a[1])).join(''); if(!t) continue; r.push({t, b:/<w:b w:val="1"/.test(m[0]), i:/<w:i w:val="1"/.test(m[0])}); } return r; }
function pinfo(p){ const st=(p.match(/<w:pStyle w:val="([^"]+)"/)||[])[1]||''; const rr=runs(p); const text=rr.map(a=>a.t).join(''); const img=(p.match(/r:embed="([^"]+)"/)||[])[1]; const list=/<w:numPr>/.test(p); const jc=(p.match(/<w:jc w:val="([^"]+)"/)||[])[1]||''; return {st,text,runs:rr,img:img?relMap[img]:null,list,jc}; }
const blocks=[];
const re=/<w:tbl>[\s\S]*?<\/w:tbl>|<w:p[ >][\s\S]*?<\/w:p>/g; let m;
// las tablas pueden anidar párrafos: se recorre por posición
let pos=0; const toks=[]; 
const rt=/<w:tbl>|<\/w:tbl>|<w:p[ >]/g;
let depth=0, start=-1; 
for(const mm of body.matchAll(/<w:tbl>|<\/w:tbl>|<w:sdt>|<\/w:sdt>/g)){ }
// versión simple: tablas no anidadas
const parts=body.split(/(<w:tbl>[\s\S]*?<\/w:tbl>)/);
for(const part of parts){
  if(part.startsWith('<w:tbl>')){
    const rows=[...part.matchAll(/<w:tr[ >][\s\S]*?<\/w:tr>/g)].map(r=>[...r[0].matchAll(/<w:tc>[\s\S]*?<\/w:tc>/g)].map(c=>[...c[0].matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map(p=>pinfo(p[0]).text).filter(Boolean).join('\n')));
    blocks.push({k:'table',rows});
  } else {
    for(const p of part.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)){ const i=pinfo(p[0]); if(!i.text.trim() && !i.img) continue; blocks.push({k:'p',...i}); }
  }
}
fs.writeFileSync(out,JSON.stringify(blocks,null,1));
console.log(blocks.length, blocks.filter(b=>b.k==='table').length);
