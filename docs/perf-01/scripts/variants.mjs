import sharp from 'sharp'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const root = 'public/images'
fs.mkdirSync(root+'/responsive',{recursive:true})
for (const file of fs.readdirSync(root).filter(f=>f.endsWith('.webp') && f!=='hero-lifestyle.webp')) {
  const name=file.slice(0,-5)
  const widths=name==='hero'?[432,576,720,840,1152]:name==='guide-brewing'?[352,512,704,960]:
    name.startsWith('category-')?[160,224,320,448]:[160,272,352,512,704]
  const path=root+'/'+file
  const meta=await sharp(path).metadata()
  for(const width of widths) {
    assert(width<meta.width)
    const dest=root+'/responsive/'+name+'-'+width+'.webp'
    const info=await sharp(path).resize({width,withoutEnlargement:true}).webp({quality:84,alphaQuality:100,smartSubsample:true,effort:6}).toFile(dest)
    assert.equal(info.height*meta.width,width*meta.height)
    assert.equal((await sharp(dest).metadata()).hasAlpha,meta.hasAlpha)
    if(info.size>=fs.statSync(path).size) console.warn('Larger variant',dest,info.size)
  }
}