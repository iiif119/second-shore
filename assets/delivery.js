/* Fast entry and chapter data. The entry page runs independently of the drawing files. */
const Delivery=(()=>{
 const cfg=window.ShoreConfig,root='assets/',loaded=new Map(),version=cfg.version
 const online=location.protocol!=='file:'
 const url=k=>k.startsWith('sections/')?root+k+'.webp':k==='city'?cfg.cover:root+'fast/'+k+'.webp'
 const thumb=k=>cfg.tiles[k]||root+'thumb/'+k+'.webp'
 const scripts=['data','ground','roadfaces','transit','station','streets','streets3d','plates','itinerary','orbit']
 const ids=['S','GROUND','ROADFACES','TRANSIT','station9','STREETFRONTS','PROFILES','PLATES','StreetPlan','orbit']
 const needs=[[],[0,2,1],[9],[0],[0,1,2,3,8],[0,1,8],[0,1,8],[4],[0,1,8],[0],[0,5,6,7],[0,1,2],[0],[]]
 const path=k=>root+k+'.js'
 const check=k=>k==='data'?!!window.S?.doors:!!window[ids[scripts.indexOf(k)]]
 const mainPage=()=>'<a class="localAlt" href="'+cfg.mirror+encodeURI(location.hash).replace(/"/g,'%22')+'">'+cfg.other+'</a>'
 const controls=()=>'<div class="prepRow"><button type="button" class="stash">缓存课堂演示</button>'+mainPage()+'</div>'
 let current='',gen=0,registration,preparing=false
 const delay=t=>new Promise(y=>setTimeout(y,t))
 function script(src){
  return new Promise((yes,no)=>{
   const e=document.createElement('script')
   const stop=setTimeout(()=>{e.remove();e.onerror=e.onload=null;no(new Error('slow'))},20000)
   e.src=src
   e.onload=()=>{clearTimeout(stop);yes()}
   e.onerror=()=>{clearTimeout(stop);e.remove();no(new Error('network'))}
   document.head.appendChild(e)
  })
 }
 function get(k){
  if(check(k))return Promise.resolve()
  if(loaded.has(k))return loaded.get(k)
  const task=(async()=>{
   for(let j=0;j<2;j++){
    try{
     if(!check(k))await script(path(k)+(j?'?retry=1':''))
     if(!check(k))throw Error(k)
     if(k==='data'){S.stops[18][0]='北圩西·北行';S.stops[19][0]='北圩西·南行'}
     return
    }catch(err){if(j)throw err;await delay(450)}
   }
  })().finally(()=>loaded.delete(k))
  loaded.set(k,task)
  return task
 }
 function loadPage(index,render){
  const token=++gen,items=needs[index].map(j=>scripts[j]).filter(k=>!check(k))
  const pos=()=>token===gen&&index===page
  const finish=()=>{if(pos()){render();status()}}
  if(!items.length){finish();return}
  const show=(failed=false)=>{
   if(!pos())return
   const label=pages[index][1]
   out('#root','<section class="waitPanel"><small>'+pad(index)+'　 /　 '+pages[index][2]+'</small><h2>'+label+'</h2><p role="status">'+(failed?'这一页暂时未能载入。可以重试，或切换线路。':'正在载入图纸…')+'</p><div>'+(failed?'<button class="play" id="retryChapter">重新加载</button>':'')+mainPage()+'</div></section>')
   const retry=document.getElementById('retryChapter')
   if(retry)retry.onclick=()=>loadPage(index,render)
  }
  out('#root','');const t=setTimeout(show,180)
  Promise.all(items.map(get)).then(()=>{clearTimeout(t);finish()},()=>{clearTimeout(t);show(true)})
 }
 function enhance(box,force=false){
  if(!navigator.onLine||!online)return
  const nodes=box.querySelectorAll('img,image')
  for(const el of nodes){
   const a=el.tagName.toLowerCase()==='img'?'src':'href',preview=el.getAttribute(a)
   if(!preview)continue
   if(el.classList.contains('parkFrame')&&Number(el.getAttribute('opacity'))===0)continue
   let k=preview===cfg.cover?'city':preview.startsWith(root+'fast/')?preview.slice((root+'fast/').length,-5):''
   if(!k)continue
   const u=root+k+'.webp'+(k==='sheet2'?'?v=0d7f9673da':'')
   const full=new Image();full.fetchPriority=force?'low':'high'
   full.onload=()=>{if(el.isConnected&&box.contains(el))el.setAttribute(a,u)}
   full.src=u
  }
 }
 function update(text){
  current=text
  document.querySelectorAll('.stash').forEach(b=>{
   b.textContent=text||'缓存课堂演示'
   b.disabled=preparing||text==='课堂演示已缓存'
   b.title='缓存 13 页讲解、三维模型和各街道代表测点。全部测点、高清原图与 PDF 另行加载。'
  })
  const note=document.querySelector('.prepText')
  if(note)note.textContent=text==='课堂演示已缓存'?'保存在当前浏览器。无网时可讲解 13 页、切换图集并浏览各街道代表测点。':'含 13 页讲解、三维模型、各街道代表测点和图集预览。高清图、其余测点及 PDF 需联网。'
 }
 const status=()=>update(current)
 function setupCache(){
  if(!online||!('serviceWorker' in navigator)||!('caches' in window)||!isSecureContext){
   current='';document.documentElement.classList.add('noCache');return
  }
  registration=navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready)
  registration.then(()=>isStored()).catch(()=>{if(!preparing)document.documentElement.classList.add('noCache')})
 }
 const parts=()=>['./','assets/mark.svg','assets/CabinetGrotesk-Variable.woff2','assets/SourceHanSansCN-VF.woff2',...scripts.map(path),cfg.mesh,...cfg.photos.map(url),...cfg.small.map(thumb),...cfg.sections.flatMap(i=>[url('sections/'+i),root+'sections/'+i+'.svg'])]
 const bucket='shore-'+new URL('./',location).pathname+'-'+version
 async function isStored(){
  if(preparing)return
  const c=await caches.open(bucket)
  const keys=new Set((await c.keys()).map(r=>r.url))
  if(!preparing&&parts().every(v=>keys.has(new URL(v,location).href)))update('课堂演示已缓存')
 }
 async function save(){
  if(preparing)return
  preparing=true;update('正在准备…')
  try{
   await Promise.race([registration,delay(13000).then(()=>{throw Error('registration')})])
   const c=await caches.open(bucket),list=parts(),total=list.length
   let i=0,done=0,miss=0
   async function job(){
    while(i<total){
     const file=list[i++]
     try{
      if(!await c.match(file)){
       let stored=false
       for(let j=0;j<2&&!stored;j++){
        const cancel=new AbortController(),t=setTimeout(()=>cancel.abort(),35000)
        try{
         const r=await fetch(file,{signal:cancel.signal,cache:'force-cache'})
         if(!r.ok||r.redirected||(!file.endsWith('/')&&/text\/html/i.test(r.headers.get('content-type')||'')))throw Error('missing')
         await c.put(file,r);stored=true
        }catch(e){if(j)throw e}
        finally{clearTimeout(t)}
       }
      }
     }catch(e){miss++}
     update('正在缓存 '+Math.floor(++done*100/total)+'%')
    }
   }
   await Promise.all([job(),job(),job()])
   if(miss)throw Error('partial')
   preparing=false;update('课堂演示已缓存')
  }catch(e){preparing=false;update('缓存未完成，点此重试')}
 }
 document.addEventListener('click',e=>{if(e.target.closest('.stash'))save()})
 function retryImage(e){
  const el=e.target
  if(!el.matches?.('img,image')||el.dataset.reloaded)return
  const key=el.tagName.toLowerCase()==='img'?'src':'href',src=el.getAttribute(key)
  if(!src||!src.startsWith(root))return
  el.dataset.reloaded='yes'
  setTimeout(()=>{if(el.isConnected&&navigator.onLine&&el.getAttribute(key)===src)el.setAttribute(key,src+(src.includes('?')?'&':'?')+'retry=1')},600)
 }
 document.addEventListener('error',retryImage,true)
 window.addEventListener('load',setupCache,{once:true})
 return {url,thumb,loadPage,controls,enhance,script,status,mesh:cfg.mesh}
})()
