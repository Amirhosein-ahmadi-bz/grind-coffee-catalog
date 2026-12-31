import fs from 'node:fs'
import assert from 'node:assert/strict'
const root='docs/perf-01/'
const write=(name,data)=>fs.writeFileSync(root+name,data)
function csv(name,rows){
 const quote=s=>/[",\n]/.test(String(s))?'"'+String(s).replaceAll('"','""')+'"':s
 write(name,[Object.keys(rows[0]),...rows.map(r=>Object.values(r))].map(row=>row.map(quote).join(',')).join('\n')+'\n')
}
const metrics={lcp_ms:'largest-contentful-paint',fcp_ms:'first-contentful-paint',cls:'cumulative-layout-shift',tbt_ms:'total-blocking-time',speed_index_ms:'speed-index'}
const round=(n,d=2)=>Number(n.toFixed(d))
const med=a=>a.slice().sort((x,y)=>x-y)[1]
const profiles={},runs=[],results=[],inv=[],variants=[]
const routes={home:'/',category:'/category/grinders',product:'/product/manual-grinder'}
const read=file=>JSON.parse(fs.readFileSync(root+file+'.json','utf8'))
for(const phase of ['before','after']){
 if(!fs.existsSync(root+phase+'/browser.json'))break
 const {assets,rows}=read(phase+'/browser')
 for(const [path,a] of Object.entries(assets)){
  const origin=path.replace('responsive/','').replace(/-\d+\.webp$/,'.webp')
  const source=assets[origin]
  if(path!==origin)variants.push({path,...a,source:origin,source_bytes:source.bytes,saved_bytes:source.bytes-a.bytes,saved_pct:round(100*(1-a.bytes/source.bytes))})
  const uses=rows.filter(r=>'public'+r.selected===path)
  if(!uses.length)uses.push({})
  for(const r of uses){
   const used=r.width!==undefined
   const need=used?Math.round(Math.min(r.contentW,r.contentH*a.width/a.height)*r.dpr):null
   inv.push({phase,path,intrinsic_w:a.width,intrinsic_h:a.height,bytes:a.bytes,alpha:a.hasAlpha,route:r.path,role:r.role,viewport:r.width,height:r.height,dpr:r.dpr,box_w:used?round(r.w):'',box_h:used?round(r.h):'',content_w:used?round(r.contentW):'',content_h:used?round(r.contentH):'',fold:r.fold,loading:r.loading,priority:r.priority,src:r.src,currentSrc:r.selected,needed_px:need,source_to_need:used?round(a.width/need):'',oversized_gt_1_5x:used?a.width>1.5*need:'not selected'})
  }
 }
 for(const [route,path] of Object.entries(routes))for(const device of ['mobile','desktop']){
  const group=[]
  for(let run=1;run<=3;run++){
   const l=read(phase+'/'+route+'-'+device+'-'+run)
   const a=l.audits,c=l.configSettings,res=Object.fromEntries(a['resource-summary'].details.items.map(x=>[x.resourceType,x]))
   const profile=[l.lighthouseVersion,l.userAgent,c.throttlingMethod,c.throttling,c.screenEmulation,c.disableStorageReset,c.emulatedUserAgent]
   assert.equal(l.finalDisplayedUrl,'http://127.0.0.1:3170'+path)
   assert(!l.runtimeError)
   profiles[device]??=profile
   assert.deepEqual(profiles[device],profile)
   const row={}
   for(const k of ['performance','accessibility','best-practices','seo']){const s=l.categories[k].score;assert(Number.isFinite(s));row[k]=Math.round(s*100)}
   for(const [k,id] of Object.entries(metrics))row[k]=a[id].numericValue
   for(const k of ['total','image','script','stylesheet','font'])row[k+'_bytes']=res[k].transferSize
   row.requests=res.total.requestCount
   row.image_requests=res.image.requestCount
   assert(Object.values(row).every(Number.isFinite))
   const node=a['lcp-breakdown-insight'].details?.items?.find(n=>n.type==='node')
   runs.push({phase,path,device,run,utc:l.fetchTime,...row,lcp_element:node?.snippet||node?.selector||'unreported',warnings:l.runWarnings.join(' | ')})
   group.push(row)
  }
  results.push({phase,path,device,...Object.fromEntries(Object.keys(group[0]).map(k=>[k,med(group.map(x=>x[k]))]))})
 }
}
console.table(results)
if(results.length===12){
 csv('image-inventory.csv',inv)
 csv('variants.csv',variants)
 csv('runs.csv',runs)
 csv('medians.csv',results)
 const comparisons=[],tables=[]
 for(let i=0;i<6;i++){
 const b=results[i],a=results[i+6]
 const {path,device}=b
 tables.push('### '+device+' · '+path+'\n\n| Metric | Before | After | Δ | Δ % |\n|---|---:|---:|---:|---:|')
 for(const k of Object.keys(b).slice(3)){
 const change=a[k]-b[k],pct=b[k]?change*100/b[k]:null
 const fmt=x=>round(x,k==='cls'?6:2)
 const digits=k==='cls'?8:4
 comparisons.push({path,device,metric:k,before:round(b[k],digits),after:round(a[k],digits),delta:round(change,digits),percent:pct===null?'':round(pct)})
 tables.push('| '+[k,fmt(b[k]),fmt(a[k]),fmt(change),pct===null?'—':round(pct)].join(' | ')+' |')
 }
 tables.push('')
 }
 csv('measurements.csv',comparisons)
 write('tables.md',tables.join('\n'))
 console.log('warnings',runs.filter(r=>r.warnings).length,'profiles',profiles)
}