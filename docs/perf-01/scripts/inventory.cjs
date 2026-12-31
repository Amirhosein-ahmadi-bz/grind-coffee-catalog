const {chromium}=require('playwright-core')
const fs=require('fs'),sharp=require('sharp'),assert=require('node:assert/strict')
const root='docs/perf-01/'+process.argv[2]+'/'
const routes=['/','/category/grinders','/category/brewing','/category/accessories',...require(process.cwd()+'/app/data/products.json').map(x=>'/product/'+x.slug)]
;(async()=>{
const b=await chromium.launch({channel:'chrome'}), rows=[],assets={},runs=[]
try{
for (const f of fs.readdirSync('public/images',{recursive:true}).filter(f=>f.endsWith('.webp'))){
 const path='public/images/'+f.replaceAll('\\','/'),{width,height,hasAlpha}=await sharp(path).metadata()
 assets[path]={width,height,hasAlpha,bytes:fs.statSync(path).size}
}
for(const [width,height,dpr] of [[390,844,1],[390,844,2],[768,900,1],[1024,900,1],[1440,900,1],[1440,900,2]]){
 for(const [i,path] of routes.entries()){
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/hydration/i.test(m.text()))errors.push(m.text())})
 await p.addInitScript(()=>{
  window.lcps=[]
  new PerformanceObserver(l=>{for(const e of l.getEntries())window.lcps.push({element:e.element?.outerHTML.slice(0,120),url:e.url,time:e.startTime,size:e.size})}).observe({type:'largest-contentful-paint',buffered:true})
 })
 const response=await p.goto('http://127.0.0.1:3170'+path)
 assert.equal(response.status(),200)
 await p.waitForFunction(()=>document.querySelector('#__nuxt')?.__vue_app__)
 await p.evaluate(()=>document.fonts.ready.then(()=>true))
 await p.waitForTimeout([0,1,4].includes(i)?850:120)
 const info=await p.evaluate(()=>({lcp:window.lcps.at(-1),resources:performance.getEntriesByType('resource').map(e=>[e.name.split('/').pop(),e.transferSize,e.renderBlockingStatus]),overflow:document.documentElement.scrollWidth-innerWidth,images:[...document.images].map(e=>{
 const r=e.getBoundingClientRect(),c=getComputedStyle(e)
 return {src:e.getAttribute('src'),role:e.closest('.product-card')?'card':e.closest('.category-tile')?'tile':e.closest('.category-intro')?'banner':e.closest('.hero-media')?'hero':e.className,loading:e.loading,priority:e.fetchPriority,fold:r.top<innerHeight?'above':'below',top:r.top,w:r.width,h:r.height,contentW:e.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight),contentH:e.clientHeight-parseFloat(c.paddingTop)-parseFloat(c.paddingBottom)}
 })}))
 assert.equal(info.overflow,0)
 const selected=await p.evaluate(async()=>{const out=[];for(const e of document.images){if(!e.complete)e.scrollIntoView();await e.decode();out.push(new URL(e.currentSrc).pathname)}return out})
 assert.deepEqual(errors,[])
 const {images,...rest}=info
 runs.push({path,width,height,dpr,...rest})
 images.forEach((im,j)=>{const chosen=assets['public'+selected[j]],source=assets['public'+im.src];assert.equal(chosen.hasAlpha,source.hasAlpha);assert.equal(chosen.width*source.height,chosen.height*source.width);rows.push({path,width,height,dpr,...im,selected:selected[j]})})
 await p.close()
 }
 console.log(width,dpr,'all ten pages OK')
}
fs.writeFileSync(root+'browser.json',JSON.stringify({assets,runs,rows},null,2))
}finally{await b.close()}
})()