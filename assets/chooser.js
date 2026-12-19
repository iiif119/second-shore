/* One local popup for all the chapter lists. The select remains the data source. */
window.Chooser=(()=>{
 const fields={basins:'低地',road:'街道',pair:'步行路线',span:'高廊',blockList:'街坊',door:'建筑主门'}
 let current=null
 const popup=document.createElement('div')
 popup.id='choicePopup';popup.hidden=true
 document.body.append(popup)
 const tick='<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65"><path d="m3 10 4.6 4.6L17 5"/></svg>'
 const arrow='<svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m4 7 6 6 6-6"/></svg>'
 const title=(t,i)=>{
  const a=t.split('　')
  return '<span class="choiceCode">'+(a.length>1?a.shift():String(i+1).padStart(2,'0'))+'</span><span class="choiceName">'+a.join(' ')+'</span>'
 }
 function control(id,arr,idx){
  const label='选择'+fields[id]
  return '<div class="chooser" data-for="'+id+'"><select aria-hidden="true" tabindex="-1" id="'+id+'">'+arr.map((t,i)=>'<option value="'+i+'" '+(idx===i?'selected':'')+'>'+t+'</option>').join('')+'</select><button type="button" class="choiceBtn" aria-label="'+label+'，'+arr[idx]+'" aria-haspopup="listbox" aria-expanded="false" aria-controls="choiceList">'+title(arr[idx],idx)+arrow+'</button></div>'
 }
 function refresh(e){
  const b=e.nextElementSibling,i=e.selectedIndex,name=e.options[i]?.text
  if(!b||!name||b.dataset.row===String(i))return
  b.innerHTML=title(name,i)+arrow
  b.setAttribute('aria-label','选择'+fields[e.id]+'，'+name)
  b.dataset.row=String(i)
 }
 function shut(restore=false){
  if(!current)return
  const b=current.btn
  current=null;popup.hidden=true;popup.innerHTML=''
  b.setAttribute('aria-expanded','false')
  if(restore&&b.isConnected)b.focus({preventScroll:true})
 }
 function place(){
  if(!current)return
  const {btn,entries,search}=current
  const r=btn.getBoundingClientRect(),pad=12
  const bottom=innerHeight-r.bottom-pad-5,top=r.top-pad-5
  const h=Math.min(entries.length*parseFloat(getComputedStyle(popup).fontSize)*2.4+14+(search?54:0),innerHeight*.57)
  const up=bottom<h&&top>bottom
  const w=Math.min(innerWidth-2*pad,Math.max(r.width,search?340:270))
  popup.style.cssText='width:'+w+'px;left:'+Math.max(pad,Math.min(r.left,innerWidth-pad-w))+'px;max-height:'+Math.min(innerHeight*.62,up?top:bottom)+'px;'+(up?'bottom:'+(innerHeight-r.top+5):'top:'+(r.bottom+5))+'px'
 }
 function activate(index,scroll=true){
  const c=current
  if(!c)return
  const buttons=[...c.list.querySelectorAll('[role=option]')]
  const n=buttons[index]
  c.pos=index
  buttons.forEach(b=>b.classList.toggle('pointed',n===b))
  if(!n){c.focus.removeAttribute('aria-activedescendant');return}
  c.focus.setAttribute('aria-activedescendant',n.id)
  if(scroll){
   const r=c.list.getBoundingClientRect(),v=n.getBoundingClientRect()
   if(v.top<r.top)c.list.scrollTop-=r.top-v.top
   if(v.bottom>r.bottom)c.list.scrollTop+=v.bottom-r.bottom
  }
 }
 function choose(index){
  const c=current
  if(!c)return
  const n=c.visible[index]
  if(!n)return
  const el=c.el,kept=el.id
  shut()
  if(n.i!==el.selectedIndex){
   el.selectedIndex=n.i
   el.dispatchEvent(new Event('change',{bubbles:true}))
  }
  const active=document.getElementById(kept)
  if(active){refresh(active);active.nextElementSibling.focus({preventScroll:true})}
 }
 function options(){
  const c=current,query=(c.search?.value||'').toLowerCase().replace(/\s/g,'')
  c.visible=c.entries.filter(e=>e.t.toLowerCase().replace(/\s/g,'').includes(query)||String(e.i+1).padStart(2,'0')===query)
  c.list.innerHTML=c.visible.map(({t,i},k)=>'<div role="option" data-pos="'+k+'" id="optRow'+i+'" aria-selected="'+(i===c.el.selectedIndex)+'">'+title(t,i)+tick+'</div>').join('')||'<div class="emptyChoice">没有匹配项</div>'
  place()
  activate(Math.max(0,c.visible.findIndex(o=>o.i===c.el.selectedIndex)))
 }
 function open(btn){
  if(current?.btn===btn){shut(true);return}
  shut()
  const el=btn.previousElementSibling,entries=[...el.options].map((o,i)=>({t:o.text,i})),name=fields[el.id]
  btn.setAttribute('aria-expanded','true')
  popup.innerHTML=(entries.length>=12?'<div class="choiceSearch"><svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.55" fill="none"><circle cx="8.4" cy="8.4" r="5.9"/><path d="m13 13 5 5"/></svg><input role="combobox" aria-label="搜索'+name+'" aria-expanded="true" aria-controls="choiceList" autocomplete="off" placeholder="搜索'+name+'名称或编号"></div>':'')+'<div id="choiceList" role="listbox" aria-label="'+name+'" tabindex="-1"></div>'
  const list=popup.querySelector('#choiceList'),search=popup.querySelector('input')
  current={el,btn,list,entries,search,focus:search||list}
  if(search)search.oninput=options
  popup.hidden=false
  options()
  current.focus.focus({preventScroll:true})
 }
 document.addEventListener('change',e=>{if(e.target.matches('.chooser select'))refresh(e.target)})
 document.addEventListener('click',e=>{
  const btn=e.target.closest('.choiceBtn')
  if(btn){open(btn);return}
  const item=e.target.closest('#choiceList [data-pos]')
  if(item)choose(+item.dataset.pos)
 })
 popup.addEventListener('pointermove',e=>{
  const t=e.target.closest('[data-pos]')
  if(t&&current&&e.pointerType==='mouse'&&current.pos!==+t.dataset.pos)activate(+t.dataset.pos,false)
 })
 document.addEventListener('pointerdown',e=>{if(current&&!popup.contains(e.target)&&!current.btn.contains(e.target))shut()},true)
 document.addEventListener('scroll',e=>{if(current&&!popup.contains(e.target))shut()},true)
 window.addEventListener('resize',()=>shut())
 window.addEventListener('hashchange',()=>shut())
 document.addEventListener('keydown',e=>{
  if(!current){
   if(e.target.matches('.choiceBtn')&&['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();e.stopImmediatePropagation();open(e.target)
   }
   return
  }
  e.stopImmediatePropagation()
  if(e.isComposing)return
  const {visible,pos,search}=current
  const k=e.key
  if(k==='Tab'){shut(true);return}
  if(k==='Escape'){e.preventDefault();shut(true);return}
  if(k==='Enter'||(!search&&k===' ')){e.preventDefault();choose(pos);return}
  const row={ArrowDown:pos+1,ArrowUp:pos-1,Home:0,End:visible.length-1,PageUp:pos-7,PageDown:pos+7}[k]
  if(row!==undefined){e.preventDefault();activate(Math.max(0,Math.min(visible.length-1,row)))}
 },true)
 return {control,shut,refresh}
})()
