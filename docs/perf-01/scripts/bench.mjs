import fs from 'node:fs'
import lighthouse from 'lighthouse'
import desktop from 'lighthouse/core/config/desktop-config.js'
import {launch} from 'chrome-launcher'
const phase=process.argv[2], dir='docs/perf-01/'+phase
fs.mkdirSync(dir,{recursive:true})
const origin='http://127.0.0.1:3170'
const routes={home:'/',category:'/category/grinders',product:'/product/manual-grinder'}
for(const path of Object.values(routes))await (await fetch(origin+path)).text()
for(let i=1;i<=3;i++)for(const profile of ['mobile','desktop'])for(const [key,path] of Object.entries(routes)){
 const file=dir+'/'+key+'-'+profile+'-'+i+'.json'
 if(fs.existsSync(file))continue
 const chrome=await launch({chromeFlags:['--headless=new','--disable-extensions','--no-first-run'],chromePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'})
 try{
 const {lhr}=await lighthouse(origin+path,{port:chrome.port,logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo'],throttlingMethod:'simulate',disableStorageReset:false},profile==='desktop'?desktop:undefined)
 if(lhr.runtimeError)throw Error(JSON.stringify(lhr.runtimeError))
 fs.writeFileSync(file,JSON.stringify(lhr))
 console.log(new Date().toISOString(),file,lhr.categories.performance.score,lhr.audits['largest-contentful-paint'].numericValue)
 }finally{try {await chrome.kill()} catch(e){if(e.code!=='EPERM'||e.syscall!=='rm')throw e;console.warn('Windows retained temp Chrome profile')}}
}