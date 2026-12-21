'use strict'
window.S={v:{city:{"a":[[0.8987940549850464,0.4383711516857147,0.0],[0.2638183534145355,-0.5409077405929565,-0.7986354827880859],[0.35009875893592834,-0.7178088426589966,0.6018150448799133]],"c":[491.0416259765625,518.367431640625,27.118972778320312],"w":1362.5714235839841,"ratio":1.49}}}
const $=q=>document.querySelector(q),$$=q=>Array.from(document.querySelectorAll(q)),R='#5e1e2c',G='#5e7863',B='#477680',K='#262623',A='assets/',pad=n=>String(n).padStart(2,'0'),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),url=Delivery.url
const icons={next:'M3 12h18m-7-7 7 7-7 7',prev:'M21 12H3m7-7-7 7 7 7',up:'M5 19 19 5 M6 5h13v13',menu:'M2 5h20M2 12h20M2 19h20',full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',ink:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M12 2v20',zoom:'M17 17l5 5M19 11a8 8 0 1 0-16 0 8 8 0 1 0 16 0M11 7v8M7 11h8',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',rain:'M6 15a4 4 0 0 1 0-8 6 6 0 0 1 11.6 1.2A3.5 3.5 0 0 1 18 15M9 13l-3 8m8-8-3 8m8-8-3 8',play:'M6 3v18l14-9Z',pause:'M7 4v16M17 4v16',down:'M12 2v14m-6-6 6 6 6-6M3 17v4h18v-4',cube:'M12 2 2 7.5v10L12 23l10-5.5v-10L12 2ZM2 7.5 12 13l10-5.5M12 13v10'}
function ic(k,s=19){return '<svg viewBox="0 0 24 24" width="'+s+'" height="'+s+'" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="'+icons[k]+'"/>'+(k==='ink'?'<path d="M12 2A10 10 0 0 1 12 22Z" fill="currentColor"/>':'')+'</svg>'}
const pages=[
 ['start','第二岸线','The Second Shore','city',0,home],
 ['plan','一平方公里的两道岸','Master plan','plan',0,plan],
 ['model','把城市转过来','City in 3D','city',0,city],
 ['flood','水涨了，市集去哪儿','Rising water','park_w',1,flood],
 ['bus','当两条横街都关闭','Bus dispatch','gate',2,bus],
 ['walk','穿过街坊，少绕多远','Walkability','yards',2,walk],
 ['deck','沿着高廊走一段','Promenade','arc',2,deck],
 ['metro','从二层走到站台','Interchange','gate',2,metro],
 ['river','抵达第一道岸','River landing','pier',2,pier],
 ['hall','大草场的两侧','Public rooms','hall_open',3,hall],
 ['street','街谷剖透视','Section perspective','sky',3,street],
 ['systems','一滴雨的去向','Living systems','pool',4,systems],
 ['cuts','两岸之间的高差','Sections','bank',4,cuts],
 ['atlas','图纸与设计导则','Drawing set','plan',5,atlas]]
const order=pages.map((_,i)=>i)
const chapters=['城市','水位','交通','街坊','系统','图集'],jump=['plan','flood','bus','hall','systems','atlas'].map(k=>pages.findIndex(p=>p[0]===k))
let presenter=null,resumeEnd=0
let page=0,sub='',clean=[],zoomTarget=null,runId=0
const on=(q,fn,ev='click')=>{let el=typeof q==='string'?$(q):q;if(el)el['on'+ev]=fn}
const out=(q,s)=>{$(q).innerHTML=s},each=(q,f)=>$$(q).forEach(f),go=(n,t='')=>{location.hash=pages[n][0]+(t?'/'+t:'')}
function im(k,cl='',alt=''){return '<img draggable="false" class="'+cl+'" src="'+url(k)+'" alt="'+alt+'">'}
function thumb(k,alt=''){return '<img draggable="false" class="monoimg" width="234" src="'+Delivery.thumb(k)+'" alt="'+alt+'">'}
function choice(id,names,sel=0,cls='tabs'){return '<div id="'+id+'" class="'+cls+'">'+names.map((v,i)=>'<button class="'+(sel===i?'sel':'')+'" aria-pressed="'+(sel===i)+'" data-i="'+i+'">'+v+'</button>').join('')+'</div>'}
function mark(id,i){each('#'+id+' button',(b,j)=>{b.classList.toggle('sel',i===j);b.setAttribute('aria-pressed',i===j)})}
function bind(id,fun){each('#'+id+' button',(b,i)=>on(b,()=>{mark(id,i);fun(i)}))}
function metric(v,unit,label){return '<div><div class="metric">'+v+'<em>'+unit+'</em></div><small>'+label+'</small></div>'}
function metrics(...s){return '<div class="metrics">'+s.join('')+'</div>'}
function legend(arr,cls=''){return '<div class="legend">'+arr.map(([n,c])=>'<span><i style="background:'+c+'" class="'+cls+'"></i>'+n+'</span>').join('')+'</div>'}
function note(s){return '<div class="note">'+s+'</div>'}
function select(id,arr,idx){return Chooser.control(id,arr,idx)}
function pickRow(id,n){const el=$('#'+id);el.value=n;Chooser.refresh(el)}
function slider(id,n,max,label,min=0,step=1){return '<input type="range" id="'+id+'" aria-label="'+label+'" min="'+min+'" max="'+max+'" value="'+n+'" step="'+step+'" style="--p:'+100*(n-min)/(max-min)+'%">'}
function setRange(el,v){el.value=v;el.style.setProperty('--p',100*(v-el.min)/(el.max-el.min)+'%')}
function slide(id,fn){let el=$('#'+id);on(el,()=>{stop();setRange(el,+el.value);fn(+el.value)},'input')}
function play(id='play',label='播放'){return '<button class="play" id="'+id+'" data-label="'+label+'">'+ic('play',15)+label+'</button>'}
let playing=false,activePlayer
function stop(){cancelAnimationFrame(runId);playing=false;if(activePlayer){activePlayer.innerHTML=ic('play',15)+activePlayer.dataset.label;activePlayer=null}}
function animate(id,sec,fn,from=0){let btn=$('#'+id);if(playing&&btn===activePlayer){stop();return}stop();playing=true;activePlayer=btn;btn.innerHTML=ic('pause',15)+'暂停';let st=performance.now()-sec*1000*(from>.998?0:from);function step(now){let f=clamp((now-st)/1000/sec,0,1);fn(f);if(f>=1)stop();else runId=requestAnimationFrame(step)}runId=requestAnimationFrame(step)}
function view(title,caption,src){out('#title',title);out('#cap',caption);zoomTarget=src;$('#zoom').hidden=!src;$('#zoom').style.display=src?'':'none'}
function art(s){out('#stage','<div class="art">'+s+'</div>')}
function frame(intro,ctl,nt='',title=pages[page][1]){
 const p=pages[page];out('#root','<div class="page fadein"><aside><div class="eyebrow"><span>'+pad(order.indexOf(page))+'</span>'+p[2]+'</div><h2>'+title+'</h2><p>'+intro+'</p><div id="ctl">'+ctl+'</div>'+note(nt)+'</aside><div class="view"><div class="row"><b id="title"></b><div class="tools"><div id="act"></div><button id="zoom" title="放大查看" aria-label="放大查看">'+ic('zoom')+'</button></div></div><div class="stage" id="stage"></div><div class="caption"><span class="id">FIG. '+pad(order.indexOf(page))+'</span><span id="cap" class="sub"></span><span id="extra"></span></div></div></div>')
 on('#zoom',()=>expand(typeof zoomTarget==='function'?zoomTarget():zoomTarget,$('#title').innerText))
}
const path=(d,c=R,w=3,ext='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" '+ext+'/>',fill=(d,c,opacity=1)=>'<path d="'+d+'" fill="'+c+'" fill-rule="evenodd" opacity="'+opacity+'"/>',dot=(x,y,r,c=R,s='white',w=2,ext='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'" '+ext+'/>',tx=(x,y,t,size=16,c=K,anchor='middle',ext='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="'+anchor+'" fill="'+c+'" '+ext+'>'+t+'</text>'
const svg=(vb,content,cls='map')=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'" class="'+cls+'">'+content+'</svg>',pic=(k,x=0,y=0,w=1000,h=1000,a=1)=>'<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" opacity="'+a+'" href="'+url(k)+'" preserveAspectRatio="none"/>'
function map(s='',vb='0 0 1000 1000',a=.56,k='plan'){return svg(vb,pic(k,0,0,1000,1000,a)+s)}
function hit(q,f){each(q,(e,i)=>{e.setAttribute('tabindex','0');e.setAttribute('role','button');on(e,()=>f(+e.dataset.i,e));on(e,ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();f(+e.dataset.i,e)}},'keydown')})}
function tag(x,y,n,i,cl='point',r=13,c=R){return '<g class="hot '+cl+'" data-i="'+i+'" aria-label="'+n+'">'+dot(x,y,r,c,'white',r*.14)+tx(x,y+.34*r,n,r*.89,'white')+'</g>'}
function proj(key,x,y,z=0){const {a,c,w,ratio}=S.v[key];return a.slice(0,2).map((r,i)=>(.5+r.reduce((t,u,j)=>t+u*([x,y,z][j]-c[j]),0)*(i?ratio:1)/w)*100)}
function photo(k,title,cap){art(im(k,'',title));view(title,cap,k)}
function nav(){
 Chooser.shut();presenter=null;stop();clean.splice(0).forEach(f=>f());window.scrollTo(0,0);zoomTarget=null
 let [v,subid]=location.hash.slice(1).split('/');if(v==='front'||v==='block'){v='street';subid='';history.replaceState(null,'','#street')}page=Math.max(pages.findIndex(p=>p[0]===v),0);sub=subid||''
 const p=pages[page];out('nav',chapters.map((n,i)=>'<a class="'+(p[4]===i&&page?'on':'')+'" href="#'+pages[jump[i]][0]+'">'+n+'</a>').join(''))
 document.title=page?p[1]+' · 第二岸线':'第二岸线 · The Second Shore'
 const num=order.indexOf(page),prev=pages[order[num-1]],next=pages[order[(num+1)%pages.length]]
 out('footer',page?'<a class="pn" href="#'+prev[0]+'">'+ic('prev')+'<span>'+(page===1?'首页':prev[1])+'</span></a><div class="stepper"><button id="guideBack" aria-label="上一步">'+ic('prev',16)+' 上一步</button><button id="guide"  title="空格键逐步讲解"></button><b>'+pad(order.indexOf(page))+' / '+(pages.length-1)+'</b>'+order.slice(1).map(j=>pages[j]).map((p,i)=>'<a class="'+(i+1===num?'on':'')+'" href="#'+p[0]+'" title="'+p[1]+'" aria-label="'+p[1]+'"><i></i></a>').join('')+'</div><a class="pn" href="#'+next[0]+'"><span>'+(num===pages.length-1?'回到首页':next[1])+'</span>'+ic('next')+'</a>':'')
 Delivery.loadPage(page,()=>{p[5]();guide()})
}
function home(){
 const anchors=[[320,660,5,'北埠站',7],[505,492,0,'内岸草场',3],[680,488,13,'学园',9],[628,85,1,'河湾码头',8]]
 const links=[[3,'park_w','涨水以后','Waterline'],[6,'arc','高廊漫游','Promenade'],[9,'hall_open','揭开屋顶','Cutaway'],[pages.length-1,'plan','技术图集','Drawings']]
 out('#root','<div class="home fadein"><section class="hero"><div class="intro"><div class="kicker">ETOPIA　/　1 KM²</div><h1>第二岸线</h1><div class="eng">The Second Shore</div><div class="shoreAuthor" aria-label="设计者与学校"><strong>黄成飞</strong><span>同济大学建筑与城市规划学院</span></div><p>南河划出第一道岸。雨季来临，城中的草场和浅谷蓄起雨水，另一道岸随之显现。人们把市集搬到廊下，沿高处继续穿过城市。</p><div class="enter"><a class="action" href="#plan">开始讲解 '+ic('next',21)+'</a><a class="link" href="#model">'+ic('cube',17)+'三维探索</a></div>'+Delivery.controls()+'</div><div class="heroart"><div class="modelcanvas">'+im('city','monoimg','南河与内岸的城市鸟瞰')+('<img class="over monoimg" draggable="false" alt="控制水位情景" src="data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==">')+anchors.map(([x,y,z,n,j])=>{let [u,v]=proj('city',x,y,z);return '<a href="#'+pages[j][0]+(j===9?'/school':'')+'" class="pin" style="left:'+u+'%;top:'+v+'%"><i></i><span>'+n+'</span></a>'}).join('')+'</div>'+choice('weather',[ic('sun',17)+'晴日',ic('rain',17)+'蓄水'],0,'switcher')+'<button class="zoomBtn square" aria-label="放大鸟瞰">'+ic('zoom')+'</button></div></section><div class="homerail">'+links.map(([j,k,t,en])=>'<a class="railitem" href="#'+pages[j][0]+'"><div class="crop">'+thumb(k,t)+'</div><div><small>'+en+'</small><b>'+t+'</b></div>'+ic('up',16)+'</a>').join('')+'</div></div>')
 const lay=()=>{let t=$('.modelcanvas');if(!t)return;let w=t.clientWidth,h=t.clientHeight;let lines=''
 each('.pin',(e,j)=>{let x=parseFloat(e.style.left),y=parseFloat(e.style.top);let [u,v]=[[14,16],[66,9],[92,72],[77,96]][j];let dx=(u-x)*w/100,dy=(v-y)*h/100
 e.style.setProperty('--dx',dx+'px');e.style.setProperty('--dy',dy+'px')
 let bend=u+(u<x?5:-5)
 lines+=path('M'+x+' '+y+'L'+bend+' '+(v+3.6)+'H'+(2*u-bend),R,.8)
 });t.querySelector('.leaders')?.remove();t.insertAdjacentHTML('beforeend','<svg class="leaders" viewBox="0 0 100 100" preserveAspectRatio="none">'+lines+'</svg>')}
 lay();let observe=new ResizeObserver(lay);observe.observe($('.modelcanvas'));clean.push(()=>observe.disconnect())
 let wet=0;bind('weather',i=>{const el=$('.over');wet=i;el.style.opacity=0;if(i){el.onload=()=>{if(wet)el.style.opacity=1};if(el.getAttribute('src')!==url('city_w'))el.src=url('city_w');else if(el.complete&&el.naturalWidth)el.style.opacity=1};$$('.pin span')[1].textContent=i?'内岸水面':'内岸草场'});on('.zoomBtn',()=>expand(wet?'city_w':'city','第二岸线 · 城市鸟瞰'))
}
function expand(src,title){
 if(!src)return
 const box=$('#lens');out('#large b',title);box.innerHTML=src.startsWith('<')?src:im(src,'',title);box.className='monoimg';$('#large').showModal();Delivery.enhance(box)
 let z=1,x=0,y=0,drag=null;const pts=new Map(),draw=()=>{let w=box.clientWidth,h=box.clientHeight;x=clamp(x,-w*(z-1)/2,w*(z-1)/2);y=clamp(y,-h*(z-1)/2,h*(z-1)/2);box.firstElementChild.style.transform='translate('+x+'px,'+y+'px) scale('+z+')'}
 const scale=(v,a=0,b=0)=>{let k=clamp(v,1,16);x=a+(x-a)*k/z;y=b+(y-b)*k/z;z=k;draw()}
 on('#plus',()=>scale(z*1.5));on('#minus',()=>scale(z/1.5));on('#fit',()=>scale(1));on('#shut',()=>$('#large').close())
 box.onwheel=e=>{e.preventDefault();let r=box.getBoundingClientRect();scale(z*Math.exp(-e.deltaY*.0015),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)}
 function diff(){let a=[...pts.values()];return a.length<2?0:Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])}
 box.onpointerdown=e=>{box.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY])}
 box.onpointermove=e=>{let a=pts.get(e.pointerId);if(!a)return;let d=diff();pts.set(e.pointerId,[e.clientX,e.clientY]);if(d)scale(z*diff()/d);else{x+=e.clientX-a[0];y+=e.clientY-a[1];draw()}}
 box.onpointerup=box.onpointercancel=e=>pts.delete(e.pointerId);box.ondblclick=()=>scale(z>1?1:2.5)
}


// Shared, north-up survey drawing. All colour fills use model-surface rings.
function streetSurface(kind,active=-1){
 const t=ROADFACES,plan=pic('plan',0,0,1000,1000,kind===2?1:kind===0?.69:.52)
 if(kind===2)return plan
 const base=plan.replace('<image ','<image style="filter:grayscale(.42)" ')
 let s=base+fill(t.streetwalk,'#f8f7f2',.36)+fill(t.curbs,'#e3e5e1',.9)
 if(kind===0){
  for(let j=0;j<3;j++){
   const c=t.color[j]
   s+='<g data-class="'+j+'" class="roadPatch" opacity="'+(active<0||active===j?1:.10)+'">'+fill(t.faces[j],c,.34)+fill(t.through[j],c,.88)+'</g>'
  }
  return s+path(t.curbs,'#464d4a',.29,'opacity=".57"')+fill(t.stripes,'#fff',.71)
 }
 return s
}
// Each survey layer is expressed in the southwest-origin model grid, flipped once for north-up display.
function laneDrawing(garden,box,level,selected=-1){
 const t=ROADFACES,e=t.lane17,[x,y,w,h]=box,all=level===0,near=level===2
 const q=v=>+v.toFixed(3),a=w/1000
 const live=([u,v,U,V])=>U>x&&V>y&&u<x+w&&v<y+h
 const surface=(d,c,b='none',sw=0,opacity=1)=>d?'<path d="'+d+'" fill-rule="evenodd" fill="'+c+'" stroke="'+b+'" stroke-width="'+q(sw)+'" stroke-linejoin="round" stroke-linecap="round" opacity="'+opacity+'"/>':''
 const layer=(key,...ar)=>surface(GROUND[key].filter(live).map(u=>u[4]).join(''),...ar)
 const circle=(u,v,r)=>'M'+q(u-r)+','+q(v)+'a'+q(r)+','+q(r)+' 0 1,0 '+q(2*r)+',0a'+q(r)+','+q(r)+' 0 1,0 '+q(-2*r)+',0Z'
 const base=garden?'#bd8d8d':'#85a69a',edge=garden?'#844c54':'#406b60',side=garden?'#dfbdb6':'#c3d3c8'
 let s='<rect x="0" y="0" width="1000" height="1000" fill="#fafaf7"/>'
 const pat=(id,width,height,d,c,sw)=>'<pattern id="'+id+'" width="'+width+'" height="'+height+'" patternUnits="userSpaceOnUse"><path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+sw+'"/></pattern>'
 s+='<defs>'+pat('courtTile',3,1.5,'M0 0H3 M0 .75H3 M.75 0V.75 M2.25 .75V1.5','#c9c8bc',.023)+pat('deckSlat',.33,.33,'M0 0V.33','#f5fcf7',.033)+pat('bedLine',.65,.65,'M0 .65L.65 0','#dfe9d9',.066)+'</defs>'
 // The block plan deliberately omits roof shadows and the overhead promenade.
 s+=layer('gardens','#edf1e8','#d9e1d5',.37*a)+layer('water','#dfedf0','#bad2d3',.66*a)
 s+=surface(e.courts,'#efeee8','#deded5',.52*a)
 if(!all)s+=surface(e.courts,'url(#courtTile)','none',0,near?.76:.45)
 s+=surface(e.forum,'#efeee8','#d4d5cc',.56*a)
 s+=surface(e.publicway,'#fff','#b5bdb5',.7*a)+layer('bikes','#e7ece8','#c9d3cb',.52*a)
 s+=surface(t.curbs,'#e4e6e4','#a4aaa6',.66*a)+surface(t.stripes,'#fff')
 s+=layer('platforms','#f9f9f6','#b1b5ac',.6*a)+layer('steps','#efefea','#bfc1b9',.45*a)+layer('pier','#fdfdfb','#758888',.9*a)
 s+=surface(t.creeks,'#bbd3d3','#749699',.65*a)
 if(!all)s+=surface(e.forum,'url(#courtTile)')+surface(e.furniture,'#fdfdf9','#858983',.77*a)+surface(e.benches,'#efe9de','#95988e',.62*a)
 // Doors are secondary paving. Only connected crossings receive the street tint.
 s+=surface(e.landings,all?'#e5e2d9':'#e6dfd3','#b5b1a5',.44*a)
 if(!all)s+=surface(e.stone,'#f2ebdf','#a69e8d',.65*a)
 s+=surface(t.paving,base,edge,all?.48:.83*a)
 s+=surface(e.seams,garden?'#cca09a':'#98b5aa')
 s+=surface(e.walkons,all?side:'#f1eee9')
 s+=surface(t.crossings,edge,'none',0,all?.82:.75)
 if(!all){
  s+=surface(e.joins,edge,'none',0,near?.43:.64)+surface(e.detail,'#fff','none',0,.54)
  s+=surface(t.cycleX,side,'none',0,.55)+surface(e.cycleMarks,edge)
 }
 s+=surface(e.beds,garden?(all?'#769077':'#a5b99a'):'#cad5c2',garden?'#4e7054':'#9db19b',.59*a)
 if(!all)s+=surface(e.beds,'url(#bedLine)')
 // Ground-floor entrances retain their surveyed recesses. Delicate contact shadows are limited to the base.
 s+='<g transform="translate('+q(a*1.7)+' '+q(a*2.1)+')">'+surface(e.walls,'#45504d','none',0,.1)+'</g>'
 s+=surface(e.walls,'#fff','#727b77',all?.68:1.35*a)
 if(!all){
  s+=surface(e.inset,'none','#babfba',.52*a)+surface(e.setback,'none','#a8a8a0',.58*a)+surface(e.posts,'#6c716c')+surface(e.sills,'#565955')+surface(e.doors,'#343835')
 }
 const crowns=['','',''];let bark='',ring=''
 for(const [u,v,r,j] of GROUND.trees){
  if(u+r<x||v+r<y||u-r>x+w||v-r>y+h)continue
  crowns[j]+=circle(u,v,r)
  if(!all){bark+=circle(u,v,Math.min(.17,.07*r));ring+=circle(u,v,r*.77)}
 }
 crowns.forEach((d,j)=>{s+=surface(d,['#d1ddcc','#bfd2c0','#d5dfc9'][j],'#8ea68a',all?.28:.61*a,all?.47:.53)})
 if(!all)s+=path(ring,'#8e9e87',.5*a,'stroke-dasharray="'+q(a*2.1)+' '+q(a*2.7)+'" opacity=".63"')+surface(bark,'#687a60')
 s+=surface(e.decks,'#9eb6b7','#3a626b',.7*a)+surface(t.bridges,'#3a626b')+surface(t.ribs,'#89a8ab')
 if(!all)s+=surface(e.decks,'url(#deckSlat)')+path(e.decks,'#315963',a*1.2)
 if(near){
  const [u,v,b,h0]=e.boards[selected],dx=u+b/2,dy=v+h0/2
  // A short dimension line describes the actual crossing element, without hiding the grate.
  const top=v-3.15
  s+=path('M'+u+' '+(v-.4)+'V'+(top-.26)+'M'+(u+b)+' '+(v-.4)+'V'+(top-.26)+'M'+u+' '+top+'h'+b,'#274d54',a*.94)
  for(const z of [u,u+b])s+=path('M'+(z-.16)+' '+(top+.16)+'l.32 -.32','#274d54',a*1.5)
  s+=tx(dx,top-.56,b.toFixed(2)+' m',a*19,'#244d52')
 }
 if(!all){
  s+='<!--scale-->'
  let len=near?10:20,xx=x+2*a,yy=y+h+22*a
  s+=path('M'+xx+' '+(yy-a*6)+'v'+a*6+'h'+len+'v-'+a*6+'M'+(xx+len/2)+' '+yy+'v-'+a*4,'#3d4644',1.3*a)
  s+=tx(xx+len+a*9,yy,len+' m',a*16,'#353e3d','start')
 }
 return s
}

function laneExplorer(garden){
 const t=ROADFACES,blocks=t.lane17.blocks
 let n=1,i=5
 const mode=m=>{if(garden)mark('rainMode',m)}
 const display=(box,body)=>{
  if(box[2]===1000)return art(svg(box.join(' '),body,garden?'map rainSurvey':'map roadSurvey'))
  const [x,y,w,h]=box,p=body.indexOf('<!--scale-->'),scale=body.slice(p),inner=body.slice(0,p)
  art(svg([x,y,w,h+.032*w].join(' '),'<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="'+box.join(' ')+'" overflow="hidden">'+inner+'</svg>'+scale,garden?'map rainSurvey':'map roadSurvey'))
 }
 const arrows=(id,sel,total)=>'<div class="switcher localPager"><button id="'+id+'Prev" aria-label="上一处">'+ic('prev',18)+'</button><b>'+pad(sel+1)+' / '+pad(total)+'</b><button id="'+id+'Next" aria-label="下一处">'+ic('next',18)+'</button></div>'
 const tip=(title,caption)=>view(title,caption,()=>$('.map').outerHTML)
 function overview(){
  mode(0)
  const box=[0,0,1000,1000]
  let draw=laneDrawing(garden,box,0)
  const hits=blocks.map(([code,name,x,y],j)=>'<g class="hot laneBlock" role="button" tabindex="0" aria-label="查看'+name+'"><title>'+name+' · 街坊平面</title><rect x="'+(x-69)+'" y="'+(y-81)+'" width="138" height="162" fill="transparent"/></g>').join('')
  const offsets=[[44,26],[-29,-30],[-31,26],[27,27],[30,-25],[-31,30],[-32,30]]
  const keys=t.centers.map(([x,y,name],j)=>{
   const [dx,dy]=offsets[j],u=x+dx,v=y+dy,c='#264e54'
   return '<g class="hot bridgeHot" data-i="'+j+'" role="button" tabindex="0" aria-label="'+name+'"><title>'+name+' · 跨沟处</title>'+path('M'+x+' '+y+'l'+dx*.72+' '+dy*.72,c,1)+dot(x,y,3.4,c,'#fff',.95)+tx(u,v+5,pad(j+1),17,c,'middle','font-weight="620"')+path('M'+x+' '+y+'L'+u+' '+v,'transparent',31,'stroke-linecap="round"')+'</g>'
  }).join('')
  display(box,draw+hits+(garden?keys:''))
  tip(garden?'雨庭与院街':'院街步行面',garden?'点街坊看首层平面，点编号看跨沟板。':'点街坊放大。条纹表示过街位置，浅色为门前铺地。')
  out('#extra','<div class="switcher localPager"><button id="laneIn">街坊放大 '+ic('next',16)+'</button></div>')
  on('#laneIn',block)
  function tap(q,fn){
   each(q,(el,j)=>{on(el,()=>fn(j));on(el,e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();fn(j)}},'keydown')})
  }
  tap('.laneBlock',j=>{i=j;block()});tap('.bridgeHot',j=>{n=j;board()})
 }
 function block(){
  mode(-1)
  const [code,name,x,y]=blocks[i],box=[clamp(x-128,0,744),clamp(y-100,0,800),256,200]
  display(box,laneDrawing(garden,box,1))
  tip(code+' · '+name,garden?'灰红为院街，斜纹为雨庭，三角标出主入口。':'绿色为院街，条纹为过街处，三角标出主入口。')
  out('#extra','<div class="blockTurn"><button id="laneOut">全区</button>'+arrows('lane',i,15)+'</div>')
  on('#laneOut',overview);on('#lanePrev',()=>{i=(i+14)%15;block()});on('#laneNext',()=>{i=(i+1)%15;block()})
 }
 function board(){
  mode(1)
  const [x,y,name]=t.centers[n],box=[x-30,y-23,60,46]
  display(box,laneDrawing(true,box,2,n))
  tip(name,'蓝灰色为跨沟板，标注为板面东西向尺寸。')
  out('#extra',arrows('board',n,7))
  on('#boardPrev',()=>{n=(n+6)%7;board()});on('#boardNext',()=>{n=(n+1)%7;board()})
 }
 if(garden){
  out('#act',choice('rainMode',['全区','跨沟处'],0,'switcher'))
  bind('rainMode',j=>j?board():overview())
 }
 overview()
}
function rainPanel(){laneExplorer(true)}
function roadPanel(){
 const t=ROADFACES
 let mode=0,active=-1
 out('#act',choice('roadMode',['车行','院街','底图'],0,'switcher'))
 function draw(){
  const k=mode
  const head=['车行道分级','院街步行面','总平面'][k]
  const desc=['浅色是站湾和路口加宽处。点图例可单看一级道路。','铺地在车道边收住，横道以条纹表示。','切换车行或院街，对照路缘和铺地。'][k]
  const network=metrics(metric(1,'条','主干路'),metric(2,'条','次干路'),metric(22,'段','支路'))
  out('#mapInfo',k===1?metrics(metric(33,'条','街坊内院街'),metric(34,'段','街坊间接路'))+'<p>从楼门走入院街，沿斑马线到对面街坊。遇到路边草沟，用短跨板把两侧铺地接起来。</p>':network+'<p>西公交街贯通南北。东公交街与南横街分流，支路进入街坊。车辆绕开中央草场。</p>')
  const key=k===1?legend([['院街铺地','#608c7e'],['跨沟板','#3a626b']],'sq'):k===0?'<div class="legend" id="roadKey">'+t.names.slice(0,3).map((name,j)=>'<button aria-pressed="'+(j===active)+'"><i class="sq" style="background:'+t.color[j]+'"></i>'+name+'</button>').join('')+'</div>':''
  out('#mapKey',key+(k===1?'<a class="link" href="#systems">看雨庭与院街 ':'<a class="link" href="#bus">试一次公交绕行 ')+ic('next',16)+'</a>')
  if(k===1)return laneExplorer(false)
  out('#extra','北 ↑　1 km × 1 km')
  art(svg('0 0 1000 1000',streetSurface(k,active),'map roadSurvey'))
  view(active<0?head:['西公交街','东公交街与南横街','22 段城市支路'][active],desc,()=>$('.map').outerHTML)
  each('#roadKey button',(btn,j)=>on(btn,()=>{active=active===j?-1:j;draw()}))
 }
 bind('roadMode',k=>{mode=k;active=-1;draw()});draw()
}
function plan(){
 const sites=[[285,348,'北埠站',7],[494,504,'内岸草场',3],[355,450,'西岸大堂',9],[659,489,'学园',9],[176,83,'花市穿堂',5],[630,919,'河湾码头',8],[485,608,'南湾长弧',6],[916,591,'站东街',10]]
 const uses=['居住与旅宿','办公、商业与工坊','公共服务与市集','教育与运动'],cols=['#f4df9a','#efa9a5','#c6b1df','#76947f']
 frame('南河在城市南缘。八处低地从北向南串起公园，十五个混合街坊分列两侧。大草场留在中间，两岸用市场和学校围出日常生活的边界。',choice('layers',['场所','功能','道路','绿网'])+'<div id="mapInfo"></div><div id="mapKey"></div>', '西南角为原点，图上方为北。模型中的建筑面积按各层投影估算。')
 function draw(k){
  out('#act','');out('#extra','北 ↑　1 km × 1 km')
  let el='',info,key=''
  if(!k){
   out('#act','<a class="overviewLink" href="#atlas/2">看整合图 '+ic('up',16)+'</a>')
   sites.forEach(([x,y,n,id],i)=>{el+=tag(x,y,pad(i+1),i,'place',19)})
   info=metrics(metric('1.515','','全域毛容积率'),metric('1.66','万','估算居住人口'))+'<p>约 60.63 万平方米住宅楼面，按户均 95 平方米、每户 2.6 人估算。</p>'
   key=choice('locations',sites.map((s,i)=>'<small>'+pad(i+1)+'</small>'+s[2]),-1,'locationgrid')
  }else if(k===1){
   // Draw upper residential volumes after the ground-floor uses they overlap.
   el=[1,2,0,3].map(i=>fill(S.use[i],cols[i],i===0 ? .95 : .82)).join('')
   info=metrics(metric('151.52','万 m²','全域地上建筑面积'))+'<p>北埠集聚办公和交易，西侧结合生产与展售。东侧的居住街坊靠近学园、剧场和社区服务。</p>'
   key=legend(uses.map((n,i)=>[n,cols[i]]),'sq')+note('图中按主要体量归类。商铺可与楼上的住宅、办公叠置。')
  }else if(k===2){
   return roadPanel()
  }else{
   el=fill(ROADFACES.rain,G)+S.basins.map((b,i)=>path(waterD(b,1),G,2)+tag(...center(b),i+1,i,'basin',16,G)).join('')
   info=metrics(metric(8,'处','季节性蓄水低地'))+'<p>院落雨庭留出树根和蓄水空间，沿街草沟接向公园浅谷。南河滩地保留乔灌和芦草带。</p>'
   key=choice('locations',S.basins.map((b,i)=>'<small>'+pad(i+1)+'</small>'+b.n),-1,'locationgrid')
  }
  out('#mapInfo',info);out('#mapKey',key)
  art(map(el,'-6 -6 1012 1012',[1,.39,.46,.78][k]))
  hit('.place',j=>go(sites[j][3],j===3?'school':j===7?'east':''));hit('.basin',j=>go(11,'b'+j))
  bind('locations',i=>k===3?go(11,'b'+i):go(sites[i][3],i===3?'school':i===7?'east':''))
  view(['场所索引 · 点选编号','主要功能分布','机动车与院街通道','公园与街坊雨庭'][k],'场地边长 1,000 m　 /　'+['点图上的八处地点进入对应讲解。','浅灰建筑为保留体量及其他设施。','点图例单看一类道路，再点一次恢复全图。','点选低地，查看盆底与控制水位的高差。'][k],()=>$('.map').outerHTML)
  out('#extra','北 ↑　 0 ─── 100 m'.replace('0 ─── 100 m','1 km × 1 km'))
 }
 bind('layers',draw);draw(0)
}
function city(){
 frame('从南河回望城市，楼群退到两侧。转动模型，观察塔身如何错开，以及暗红色的公共高廊在哪里接上二层。',choice('cam',['全城','草场','北埠','花市'])+choice('layers',['建筑群','高廊','抬走屋盖','蓄水','光伏'],0,'buttons')+'<div class="divider"></div><div class="row">'+play('turn','自动环绕')+'<button class="play" id="homeCam">重置视角</button></div><p id="explain" class="note"></p>', '三维浏览采用模型简化网格。地面铺装、树木、栏杆和人物详见技术图。')
 out('#stage','<div id="orbit" class="art"><canvas aria-label="可旋转的城市模型" tabindex="0"></canvas><div class="meshCover">'+im('city','monoimg','城市模型预览')+'</div></div>' )
 view('城市模型','拖动旋转，滚轮缩放。按住 Shift 拖动可平移，触屏双指可缩放。',null)
 let alive=true;clean.push(()=>{alive=false})
 out('#explain','正在载入可旋转模型…')
 const start=()=>{if(!alive)return;$('#orbit .meshCover')?.remove();out('#explain','');try{clean.push(orbit())}catch(e){fallback()}presenter?.restoreModel()}
 function fallback(){if(!alive)return;out('#explain','');let i=0;function show(k){let name=['city','park','gate','yards'][i];if(k===1)name='arc';if(k===2)name='hall_open';if(k===3)name='park_w';if(k===4)name='sun';photo(name,'城市轴测 · 定向视图','三维模型暂不可用，当前显示模型定向图。')};bind('cam',j=>{i=j;show(0)});bind('layers',show);$('#turn').style.display='none';on('#homeCam',()=>{i=0;show(0)});show(0)}
 if(window.MESH)start()
 else Delivery.script(Delivery.mesh).then(()=>window.MESH?start():fallback(),fallback)
}
function center(b){return [0,1].map(k=>b.lo.reduce((n,p)=>n+(k?1000-p[k]:p[k])/b.lo.length,0))}
function waterD(b,t){
 let ratio=(b.z+(-.3-b.z)*t-b.z)/(-b.z)
 return 'M'+b.lo.map(([x,y],i)=>[(x+(b.hi[i][0]-x)*ratio).toFixed(2),(1000-y-(b.hi[i][1]-y)*ratio).toFixed(2)].join(',')).join(' ')+'Z'
}
function flood(){
 frame('晴天，从市集穿过低场就到学校西门。收到预警，18 个摊位先撤到西岸，步行改走北侧。等人离开，草场才开始蓄水。','<div class="row"><b id="phase"></b>'+play('film','演示涨水')+'</div>'+slider('waterline',0,100,'预警与蓄水进程')+choice('phases',['晴日','移摊','蓄水','控制水位'],0,'track')+'<div id="floodInfo"></div><div class="divider"></div>'+choice('scene',['场地图解','全景','市集近看'],0,'buttons')+'<a class="link" href="#bus">如果两条横街也关了 '+ic('next',16)+'</a>', '水线按模型的盆底、坡顶和控制标高插值。预警顺序为设计情景，水位和道路封闭分别设定。')
 let t=0,mode=0
 const frames=['park','park_clear','park_start','park_mid','park_high','park_w']
 const marks=[12,32,39,67,84,100]
 function panorama(){
  const panels=frames.map((key,j)=>'<image class="parkFrame" data-state="'+key+'" href="'+url(key)+'" width="1460" height="1000" preserveAspectRatio="none" opacity="'+(j?0:1)+'"/>').join('')
  art(svg('0 0 1460 1000',panels+'<g id="parkKey"></g>'))
 }
 function prepare(){
  if(!mode){
   let s=pic('clearlawn',290,367,388,233,.81)+'<path id="poolFill" fill="#bcdce5" stroke="#668996" stroke-width=".6" opacity=".92"/>'+S.cross.map((r,i)=>'<g id="way'+i+'">'+path(r.g,'white',3.75)+path(r.g,i?R:K,1.65,i?'stroke-dasharray="4 1.4"':'')+'</g>').join('')+
   '<g id="stalls">'+S.stalls.slice(0,18).map(()=>'<rect width="3" height="3" fill="#581d2c" stroke="white" stroke-width=".33"/>').join('')+'</g>'+
   dot(308,500,2.9,K,'white',.9)+dot(619.5,500,2.9,K,'white',.9)+
   [[351,453,'市民大堂'],[353,477,'移摊雨廊'],[497,428,'北侧高路'],[649,502,'学校西门'],[500,538,'内岸草场']].map(([x,y,n])=>tx(x,y,n,5.4,K,'middle','class="lbl"')).join('')+
   path('M302 585h50M302 583v4M352 583v4',K,.6)+tx(327,583,'50 m',4.6)+dot(308,500,2.3,R,'#fff',.9,'id="runner"')
   art(svg('290 367 388 233',s))
  }else if(mode===1)panorama()
  else art(im('market')+im('rain_open','over'))
  update(t)
 }
 function update(value){
  t=value;setRange($('#waterline'),t)
  let ph=t<12?0:t<=36?1:t<100?2:3,wet=clamp((t-36)/64,0,1),moved=clamp((t-12)/20,0,1),div=t>=12,b=S.basins[3]
  mark('phases',ph)
  const phase=['晴天开市',moved===1?'移摊完成 · 草场清空':'预警 · 摊位撤离','草场蓄水','水到控制线'][ph]
  out('#phase',phase)
  out('#floodInfo',metrics(metric(div?'370.2':'311.5','m','市集至学园'),metric(wet?(-1.2+.9*wet).toFixed(2):'−1.20','m',wet?'水面标高':'草场底标高'))+'<p>'+['摊位排成两列，低场东西向步行带保持畅通。','先封低路，沿高地绕行，多走 58.7 米。摊位移至市民大堂南侧，留出 4 米中巷。','低场容纳来水，摊贩在雨廊营业。地面高路与架空步廊各自保持连续。','草场中央水深达到 0.90 米。低路待退水、清淤和巡检后再开放。'][ph]+'</p>')
  if(!mode){
   $('#poolFill').setAttribute('d',wet?waterD(b,wet):'')
   $('#way0').style.opacity=div?.12:1;$('#way1').style.opacity=div?1:.14
   each('#stalls rect',(e,i)=>{let v=clamp(moved*1.45-(i%9)*.055,0,1),p=S.stalls[i],q=S.stalls[i+18];e.setAttribute('x',p[0]-1.5+(q[0]-p[0])*v);e.setAttribute('y',p[1]-1.5+(q[1]-p[1])*v-Math.sin(v*Math.PI)*12)})
   let line=$('#way'+(+div)+' path'),p=line.getPointAtLength(line.getTotalLength()*(div?(t-12)/88:t/12));$('#runner').setAttribute('cx',p.x);$('#runner').setAttribute('cy',p.y)
  }else if(mode===1){
   // The evacuation finishes before any water is admitted. Exact key frames are also used for zoom.
   const levels=marks.map((end,i)=>{let start=i===2?36:marks[i-1];return i?clamp((t-start)/(end-start),0,1):1})
   each('.parkFrame',(im,i)=>im.setAttribute('opacity',levels[i+1]===1?0:levels[i]))
   const lab=moved===1?(wet?'草场蓄水':'草场已清空'):moved?'撤场中':'草场市集'
   let pointer=path('M750 595L790 626H812',R,1.45)+dot(750,595,4.4,R,'none',0)+tx(819,633,lab,19,R,'start')
   if(moved===1)pointer+=path('M295 628L295 681H278',R,1.45)+dot(295,628,4.4,R,'none',0)+tx(270,688,'雨廊 · 18 摊',19,R,'end')
   out('#parkKey',pointer)
  }else $('.over').style.opacity=moved
  const desc=ph===0?'18 个摊位在草场，西岸雨廊留空。':moved<1?'低路关闭，摊位从草场撤往西岸。':!wet?'18 个摊位已转入西岸雨廊。草场只剩地面标线，尚未进水。':'市集留在西岸雨廊，内岸草场水深 '+(.9*wet).toFixed(2)+' 米。'
  view(['低场与高路 · 拖动水位进程','草场全景　/　'+phase,'两处摊位 · 从草地到廊下'][mode],['方块表示 3 × 3 m 摊位的去向，移动仅示意换场。深色线为当前步行路线。',desc,'晴天看低场的临时摊棚，预警后揭开雨廊看两列摊位。'][mode],mode!==2?()=>$('.map').outerHTML:(moved>.5?'rain_open':'market'))
 }
 bind('phases',i=>{stop();update([0,32,67,100][i])});slide('waterline',update);bind('scene',i=>{mode=i;prepare()})
 on('#film',()=>animate('film',13,p=>update(Math.round(p*100)),t/100));prepare()
}


const zoomBox=(ds,ratio=1.45,pad=26)=>{
 let pts=ds.join(' ').replace(/[MLZ]/g,' ').trim().split(/\s+/).map(v=>v.split(',').map(Number))
 const span=j=>[Math.min(...pts.map(v=>v[j])),Math.max(...pts.map(v=>v[j]))], [x,X]=span(0),[y,Y]=span(1),w=Math.max(X-x+2*pad,(Y-y+2*pad)*ratio)
 return [(x+X-w)/2,(y+Y-w/ratio)/2,w,w/ratio]
}
function tabsOn(id,fn){bind(id,i=>{stop();fn(i)})}
function mapResize(fn){
 let tid
 const update=()=>{clearTimeout(tid);tid=setTimeout(fn,130)}
 window.addEventListener('resize',update)
 clean.push(()=>{clearTimeout(tid);window.removeEventListener('resize',update)})
}
function bus(){
 const T=TRANSIT,N=S.doors.length,colors=T.colors,miss='#a44d58',gain='#47877d'
 let m=0,door=28,dist=300,close=false,which=-1,focusLeg=-1
 const area=i=>S.places.find(v=>S.doors[i][0].startsWith(v.id)).n
 const reach=(p,i)=>Math.max(p[3][i][1],p[3][i][3])
 const streetName=['西公交街','西公交街','河岸街','东公交街','东公交街','南横街','南横街','北横街','北横街','西公交街']
 const service=i=>i<5||i===9?0:i<7?1:2
 frame('南、北横街同时封闭。86 个主门中，有多少能在步行上限内到达往返两个站台？',
  choice('scheme',['仅开 B1','两线绕行','加设北圩西'],0)+'<div id="coverage"></div><div id="busLimit"><div class="row"><span>步行距离上限</span><b id="limit"></b></div>'+slider('threshold',dist,400,'到站距离上限',200,10)+'<div class="row"><small>200 m</small><button id="reset" class="play">恢复 300 m</button><small>400 m</small></div></div><div id="journeyHead" class="row"><b>从哪栋楼出发</b><button id="missed" class="play">下一处超距入口 '+ic('next',15)+'</button></div><div class="busChoice">'+select('door',S.doors.map((d,i)=>d[0]+'　'+area(i)),door)+'<button class="play" id="trace"></button></div><div id="journey"></div>',
  '统计 86 处主门，按两个站台中较远的步行距离判断。假设建议过街可用，未计等灯和候车。')
 $('.page').classList.add('busPage')
 out('#act',choice('focus',['公交路网','步行到站'],0,'switcher'))
 const tip=(n,col)=>'<span class="tKey"><i style="background:'+col+'"></i>'+n+'</span>'
 function renderStats(cnt,lift,bad,e,f){
  const station=S.stops[2*f[0]][0].split('·')[0],diff=reach(e,m)-dist
  $('.busPage').classList.toggle('atDoor',close)
  let explanation=['B1 走南侧河岸街，连接东西两岸，北端接入区外。','B2、B3 都经河岸街外绕，分别转入东里南街、东公交街。','在西公交街北段增设站台，服务北苑花市。'][m]
  let bar='<div class="busMeter" aria-hidden="true"><i style="width:'+100*(cnt-lift)/N+'%"></i><i style="width:'+100*lift/N+'%"></i></div>'
  out('#coverage',metrics(metric(cnt,'/ '+N,'双向可达主门'),metric((cnt/N*100).toFixed(1),'%','入口覆盖率'))+bar+'<div class="row busCount"><span>'+(m?'新增 '+lift+' 处可达':'沿河线覆盖 '+cnt+' 处')+'</span><span>'+ (N-cnt)+' 处超距</span></div><p>'+explanation+'</p>')
  out('#limit',dist+' m');$('#missed').disabled=cnt===N;$('#reset').disabled=dist===300
  out('#trace',close?'回到全城':'追踪到站')
  const label='<b>'+station+'站</b> <span class="sub">'+streetName[f[0]]+'</span>'
  const journey='<div class="row busArrival"><span>'+label+'</span><span class="'+(bad?'overLimit':'inLimit')+'">'+(bad?'超出 '+diff.toFixed(1)+' m':'双向可达')+'</span></div>'
  const lengths=S.stops.slice(2*f[0],2*f[0]+2).map(([n],i)=>'<button data-leg="'+i+'" aria-pressed="'+(focusLeg===i)+'" class="leg'+i+'"><i></i>'+n.split('·')[1]+' '+f[1+i*2].toFixed(1)+' m</button>').join('')
  out('#journey',close?journey+'<div class="busDists"><button data-leg="-1" aria-pressed="'+(focusLeg===-1)+'">双向</button>'+lengths+'</div>':'')
  each('#journey [data-leg]',btn=>on(btn,()=>{let a=+btn.dataset.leg;focusLeg=focusLeg===a?-1:a;draw()}))
  mark('focus',+close);mark('scheme',m)
 }
 function closures(){
  let g=''
  for(const [x,X,y,name] of T.cuts){
   const mid=(x+X)/2,ink='#86505a'
   for(const [a,b] of [[x,mid-72],[mid+72,X]]){
    g+=path('M'+a+' '+y+'H'+b,'#e3ced0',7,'opacity=".62"')
    let slash=''
    for(let u=a+4;u<b-2;u+=7)slash+='M'+(u-2.3)+' '+(y+3.3)+'l4.6 -6.6'
    g+=path(slash,ink,1.02,'opacity=".74"')
   }
   for(const v of [x,X])g+=path('M'+(v-3)+' '+(y-6)+'l6 12m-6 0l6 -12',ink,2.2)
   g+=tx(mid,y+5.6,name+'  /  封闭',17.3,'#70414a','middle','style="font-weight:650;letter-spacing:1.7px"')
  }
  return g
 }
 function stationMarks(){
  let marks='',labels=''
  T.st.slice(0,[5,9,10][m]).forEach(([j,x,y,u,v,anc,n],i)=>{
   const color=colors[j]
   if(which!==-1&&which!==j)return
   const selected=i===9
   if(selected)marks+=dot(x,y,18,'none',color,1.5,'opacity=".56"')+dot(x,y,14,color,'none',0,'opacity=".14"')
   const end=anc==='start'?u-6:anc==='end'?u+6:u
   if(i===7&&which===-1){
    labels+=path('M246.5 350L288 311.5','#5d5148',1.6,'stroke-dasharray="3 4"')
   }else{
    labels+=path('M'+x+' '+y+'L'+end+' '+(v-(anc==='middle'?(v>y?21:-7):6)),'#444844',1.01)
    labels+=tx(u,v,selected?n+'  ＋':n,selected?21:20,selected?R:'#252724',anc,'style="font-weight:660;letter-spacing:1px"')
   }
   marks+=dot(x,y,8.3,'white',color,3.35)+dot(x,y,2.35,color,'none',0)
  })
  return labels+marks
 }
 function network(){
  let roads='',points='',labels='',route='',caps='',active=''
  const indices=(m?[0,1,2]:[0])
  T.buildings.forEach((d,i)=>{
   const e=S.doors[i],outside=reach(e,m)>dist,newly=m&&!outside&&reach(e,m-1)>dist
   const c=outside?miss:newly?gain:'#939990'
   let fillOpacity=which!==-1 ? .065 : outside ? .42 : newly ? .52 : .096
   let mark=which===-1?dot(e[1],e[2],outside||newly?3.8:2.05,outside?R:newly?'#126358':'#858a81','white',outside||newly ? 1.1 : .6):''
   const title=area(i)+' · '+e[0]+'　较远站台 '+reach(e,m).toFixed(1)+' m'
   points+='<g class="doorpt hot" data-i="'+i+'" aria-label="'+title+'"><title>'+title+'</title><path d="'+d+'" stroke="'+c+'" stroke-width="'+(which===-1&&(newly||outside)?1.2:.55)+'" stroke-opacity="'+(which>=0 ? .26 : .85)+'" fill="'+c+'" fill-opacity="'+fillOpacity+'" fill-rule="evenodd"/>'+mark+dot(e[1],e[2],6.1,'transparent','none',0)+'</g>'
  })
  roads=fill(ROADFACES.faces[2],'#b3b9b6',.32)+fill(ROADFACES.stripes,'#fff',.65)
  const idNow=which===-1?indices:[which]
  for(const j of idNow){
   const ink=colors[j],d=T.routes[j],weight=which===-1?T.weights[j]:5.8
   route+=path(d,'#fcfcf9',weight+2.6)+path(d,ink,weight)
   let pos=j===0?[[288,178],[838,205]]:j===1?[[94,685],[941,685]]:[[94,350],[955,350]]
   for(const [x,y]of pos){
    caps+='<rect x="'+(x-17)+'" y="'+(y-12.5)+'" width="34" height="25" rx="3" fill="'+ink+'"/>'+tx(x,y+6.3,'B'+(j+1),17.5,'white','middle','style="font-weight:760"')
   }
   T.tips[j].forEach(([x,y,angle])=>caps+='<path d="M3 0L-9 -6L-7 0L-9 6Z" transform="translate('+x+' '+y+')rotate('+angle+')" fill="'+ink+'"/>')
   if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    const duration=(S.bus[j].closedD/85).toFixed(1)
    active+='<g class="transitMove"><rect x="-8" y="-3.3" width="16" height="6.6" rx="2.4" stroke="'+ink+'" stroke-width="1.8" fill="white"/><path d="M2 -1.2H5V1.2H2Z" fill="'+ink+'"/><animateMotion rotate="auto" path="'+d+'" dur="'+duration+'s" begin="-'+(2+5*j)+'s" repeatCount="indefinite"/></g>'
   }
  }
  labels+=tx(506,515,'内 岸 草 场',16,'#537375','middle','style="letter-spacing:3px"')
  labels+=tx(503,963,'南　 河',17,'#4b777f','middle','style="letter-spacing:9px"')
  labels+=tx(518,829,'河 岸 街',15,'#505754','middle','style="letter-spacing:3px"')
  labels+=path('M29 970h101M29 965v9M79 965v9M129 965v9','#4e605d',1.75)+tx(29,955,'0',13,'#394e4e','start')+tx(129,955,'100 m',14,'#394e4e','end')
  labels+='<path d="M963 933L957 967L963 961L969 967Z" fill="#435955"/>'+tx(963,926,'N',15,'#435955')
  const under=pic('transit',0,0,1000,1000,.62)
  // The rail line labels and entrance footprints are independent, so the full building remains a target.
  art(svg('-10 -12 1020 1015',under+roads+points+'<g pointer-events="none">'+closures()+labels+route+active+caps+stationMarks()+'</g>','map transitPlan'))
  hit('.doorpt',i=>{door=i;pickRow('door',i);close=true;focusLeg=-1;draw()})
  let key=tip('超过 '+dist+' m','#d79c9f')+(m?tip('新增可达','#8bbdb2'):'')+tip('其余可达','#d2d5ce')
  view('',which===-1?'<span class="tLegend">'+key+'</span>':'线路按街道走向平行错开。距离按原线路计算。',()=>$('.art .map').outerHTML)
  const buttons=indices.map(j=>'<button data-route="'+j+'" style="--line:'+colors[j]+'" class="'+(which<0||j===which?'active':'')+'" aria-pressed="'+(which===j)+'"><i></i>B'+(j+1)+' '+T.names[j]+'</button>').join('')
  out('#title','<div id="routeKey">'+(m?'<button data-route="-1" class="allBus '+(which===-1?'active':'')+'">全部</button>':'')+buttons+'</div>')
  each('#routeKey button',btn=>on(btn,()=>{const sel=+btn.dataset.route;which=which===sel?-1:sel;draw()}))
  const summary=which<0?'点击建筑查看步行路线':'区内单程 '+(S.bus[which].closedD/1000).toFixed(2)+' km'
  out('#extra',summary)
 }
 function journey(e,f){
  const st=service(f[0]),n=S.stops[f[0]*2][0].split('·')[0],leg=S.stops[2*f[0]+Math.max(focusLeg,0)][0].split('·')[1]
  const description=focusLeg<0?'从主门分别步行到往返站台，按较远一侧判断是否超距。':'已突出显示通往'+leg+'站台的步行路线。'
  view(area(door)+'　→　'+n+'站',description,()=>$('.art .map').outerHTML)
  out('#extra','<span class="serviceKey" style="--line:'+colors[st]+'">B'+(st+1)+' '+T.names[st]+'</span>')
  art(StreetPlan.bus(e,f,door,st,focusLeg,m))
 }
 function draw(){
  let e=S.doors[door],f=e[3][m],cnt=S.doors.filter(d=>reach(d,m)<=dist).length
  let before=m?S.doors.filter(d=>reach(d,m-1)<=dist).length:cnt
  renderStats(cnt,cnt-before,reach(e,m)>dist,e,f)
  if(close)journey(e,f);else network()
 }
 bind('scheme',i=>{m=i;which=-1;focusLeg=-1;draw()})
 bind('focus',i=>{close=!!i;focusLeg=-1;draw()})
 on('#trace',()=>{close=!close;focusLeg=-1;draw()})
 slide('threshold',v=>{dist=v;draw()})
 mapResize(()=>{if(close)draw()})
 on('#reset',()=>{dist=300;setRange($('#threshold'),dist);draw()})
 on('#door',e=>{door=+e.target.value;close=true;focusLeg=-1;draw()},'change')
 on('#missed',()=>{for(let k=1;k<=N;k++){let i=(door+k)%N;if(reach(S.doors[i],m)>dist){door=i;pickRow('door',i);close=true;focusLeg=-1;draw();break}}})
 draw()
}
function walk(){
 let i=0,t=0
 frame('同一起点，同一终点。两人以相同步速出发，一人沿原路走，一人走开放后的街巷。',select('pair',S.walk.map(([n],i)=>pad(i+1)+'　'+n),0)+'<div id="lengths"></div><div class="row">'+play('race','一起出发')+'<span id="time" class="sub"></span></div>'+slider('clock',0,1000,'同步步行进度')+'<div id="analysis"></div><a class="link" href="#street">看街谷剖透视 '+ic('next',16)+'</a>','17 组步行样本，合计距离从 2,977.2 米降至 2,124.2 米。')
 function step(f){
  t=f;setRange($('#clock'),1000*f)
  let max=S.walk[i][1][0]
  each('.raceLine',(p,k)=>{let q=S.walk[i][1+k],a=Math.min(f*max/q[0],1),pt=p.getPointAtLength(a*p.getTotalLength()),e=$('#man'+k);p.setAttribute('stroke-dashoffset',1-a);e.setAttribute('cx',pt.x);e.setAttribute('cy',pt.y)})
  out('#time',Math.round(f*max/1.2)+' 秒 · 1.2 m/s')
 }
 function draw(){
  stop()
  let [n,b,a]=S.walk[i],gap=b[0]-a[0]
  const same=b[1]===a[1]
  const legend=same?'两条路线完全重合。':'<span class="walkingKey"><span class="beforePath"><i></i>原路</span><span><i></i>开放后</span></span>'
  view(n,legend,()=>$('.art .map').outerHTML)
  out('#extra','步速 1.2 m/s　·　加速演示')
  art(StreetPlan.walk(n,b,a))
  out('#lengths',metrics(metric(b[0].toFixed(1),'m','沿原路走'),metric(a[0].toFixed(1),'m','新路径')))
  out('#analysis','<p>'+(gap>.01?'少走 <b class="tag">'+gap.toFixed(1)+' 米</b>，按示意步速节约约 '+Math.round(gap/1.2)+' 秒。':'两条路线等长。新巷没有缩短这次步行。')+'</p>'+svg('0 0 300 52',S.walk.map((v,k)=>{let dx=v[1][0]-v[2][0];return '<g class="sample hot" data-i="'+k+'"><title>'+v[0]+'</title><rect x="'+(k*17.7)+'" width="14" y="'+(45-dx*.38)+'" height="'+(dx*.38+2)+'" fill="'+(k===i?R:'#c8cdc5')+'"/></g>'}).join(''),'barplot')+'<small>17 条路线，柱子越高，少走的路越多。</small><div class="divider"></div>')
  hit('.sample',k=>{i=k;pickRow('pair',k);draw()});step(0)
 }
 mapResize(()=>{art(StreetPlan.walk(...S.walk[i]));step(t)})
 on('#pair',e=>{i=+e.target.value;draw()},'change');slide('clock',j=>step(j/1000));on('#race',()=>animate('race',9,step,t));draw()
}
function deck(){
 let i=4,t=.45;const images=['foot','walk','works','bank','arc','sports','school'],details=['阅览室一侧抬到 +4.60 米，折向大堂时逐渐回落。','缓弯将大堂与水庭接在同一条岸廊上，入口处放宽供人停下。','直段从水庭向南接地，给检修和出入留出明确边界。','从市集向东横过草场北端。桥下的地面高路与桥上分层通行。','长弧绕向南湾，廊架在停留处加密，视线从细肋之间望回大草场。','步廊经过学校外侧，校内另设连班廊。公众无需进入教学区。','这一小段把环廊接到东南岸的站前步道。']
 frame('七段高廊沿地形转折，合计约 719 米。选择一段，拖动里程标，观察它在总图里的走向、标高和沿路的公共空间。',select('span',S.spans.map((v,i)=>pad(i+1)+'　'+v.n),i)+'<div id="spanMap"></div><div id="miles"></div><div class="row">'+play('hike','沿廊行走')+'<small id="position"></small></div>'+slider('dist',450,1000,'沿廊里程')+'<p id="deckText"></p>', '七段为支路与主线合计，分段长度按水平投影统计。')
 function update(f){
  t=f;setRange($('#dist'),f*1000)
  const q=S.spans[i],line=$('#deckline'),v=line.getPointAtLength(f*line.getTotalLength()),pts=q.pts,idx=Math.round(f*(pts.length-1)),z=pts[idx][2]
  $('#spot').setAttribute('cx',v.x);$('#spot').setAttribute('cy',v.y);out('#position',(q.length*f).toFixed(1)+' m　/　+'+z.toFixed(2)+' m')
  let [x,y]=proj(images[i],v.x,1000-v.y,z);const pt=$('#eye')
  pt.style.display=x>1&&y>1&&x<99&&y<99?'':'none';pt.style.left=x+'%';pt.style.top=y+'%'
 }
 function draw(){
  stop();let q=S.spans[i],d=images[i],r=S.v[d].ratio
  let line='M'+q.pts.map(([x,y])=>x+','+(1000-y)).join(' ')
  out('#spanMap',StreetPlan.deck(line))
  $('#spanMap').setAttribute('role','button');$('#spanMap').tabIndex=0;$('#spanMap').title='放大高廊平面'
  on('#spanMap',()=>expand($('#spanMap svg').outerHTML,'高位慢行 · '+q.n))
  on('#spanMap',e=>{if(e.key==='Enter')$('#spanMap').click()},'keydown')
  out('#miles','<div class="row"><b>'+q.n+'</b><span>'+q.length.toFixed(1)+' m</span></div>');out('#deckText',details[i]);out('#stage',`<div class="art"><div class="viewpic" style="--ratio:${r}">${im(d)}<i id="eye"></i></div></div>`)
  view('0'+(i+1)+'　/　'+q.n,'圆环表示你所在的位置。走出画面后，继续在小地图上看路线。',d)
  update([.9,.34,.07,.48,.5,.35,.6][i])
 }
 on('#span',e=>{i=+e.target.value;draw()},'change');slide('dist',j=>update(j/1000));on('#hike',()=>animate('hike',11,update,t));draw()
}
function metro(){
 frame('选一个出发点，比较从建筑内部和街面进站各要走多远。','<div id="stControls"></div>','远期轨道方案。距离不计候梯、乘梯和安检。')
 view('北埠站 · 立体换乘','酒红色线表示所选路线，虚线表示换层。站厅与周边地下空间相连，汛时须设防淹隔断。',null)
 $('#root .page').classList.add('station');clean.push(window.station9($('#stage'),$('#stControls')))
}
function pier(){
 frame('沿高地走到南河，岸台通过铰接桥接浮趸。外河水位变化时，浮趸随之升降，桥面相对固定岸台转动。',choice('pierTab',['河湾平面','浮趸剖意'],1)+'<div id="landing"></div><div id="tideCtl"><div class="row"><small>外河标高</small>'+play('tidePlay','看潮位变化')+'</div>'+slider('tide',-300,-270,'外河水位厘米',-330)+'<div class="track"><span>−3.30 m</span><span>−2.70 m</span></div></div>', '单泊位为条件预留，尚未计入通勤网络。通航、无障碍登船与停航水位仍需专项核定。')
 let t=-300,k=1
 function update(v){t=v;setRange($('#tide'),v);let y=114-(v+300)*.66,hy=y-48
  out('#landing',metrics(metric((v/100).toFixed(2),'m','外河水面'),metric((v/100+.75).toFixed(2),'m','浮趸面层'))+svg('0 0 330 156',`<path d="M4 45H97V149H4Z" fill="#e4e4df"/><path d="M97 ${y}H330V149H97Z" fill="#d6e8ec"/><path d="M94 43L209 ${hy}" stroke="${R}" stroke-width="4"/><rect x="202" y="${hy}" width="96" height="57" fill="#e6e6e3" stroke="#646967"/><path d="M272 23V149" stroke="#555" stroke-width="4"/>`+dot(94,43,4)+dot(209,hy,4)+tx(44,35,'固定岸台',12)+tx(147,32,'铰接桥',12)+tx(238,hy+22,'浮趸',12)+tx(287,16,'导桩',11),'tidesketch')+note('示意剖面放大竖向变化，浮趸干舷按 0.75 米演示。'))
 }
 function draw(){if(k)photo('pier','南河 · 岸台与单泊浮趸','对照左侧剖意和常水位轴测，观察岸台和浮趸连接处。');else{view('河湾站与码头','两侧站台分设在河岸街南北。候船廊经固定栈桥和活动引桥接向浮趸。',()=>$('.map').outerHTML);art(StreetPlan.river())}}
 mapResize(()=>{if(!k)art(StreetPlan.river())})
 bind('pierTab',v=>{k=v;draw()});slide('tide',update);on('#tidePlay',()=>animate('tidePlay',7,f=>update(Math.round(-300+30*Math.sin(f*Math.PI*2)))));update(t);draw()
}


const streetPink='#c8989c',wallInk='#111111'
function streetSpace(d,context,w,focus=false){
 const base=fill(context.block,focus?'#f6f6f4':'#efefed')+path(context.outline||context.front,'#c1c1bf',.18*w)
 return base+fill(d.space,streetPink)+path(d.front,wallInk,w,'stroke-linejoin="miter" stroke-linecap="butt"')
}
function insetBox(){return '<div id="locator"></div>'}
function curtain(id,fn){
 let range=$('#'+id),wrap=range.parentElement
 function sync(){let v=+range.value;wrap.style.setProperty('--split',v+'%');fn(v)}
 on(range,sync,'input');sync()
}
function hall(){
 let v=sub==='school'?2:0,pos=39,k=0
 let places=[['市民大堂','hall','双拱之下，一条东西通街连起市场和公园。看台把首层街道引上 +4.16 米的公共楼板，向东接到岸廊。','4,625','+4.16'],['水庭工坊','works','屋顶雨水引到内庭，环廊围住观察池。东门接入 +4.20 米的高廊，地面检修通道独立保留。','1,677','+4.20'],['学园','school','四栋教学楼分成南北两组，朝向户外课堂和实验庭院。校内连班廊只接教学空间，校园保持独立出入。','15,203','+3.90'],['艺体馆','sports','弧形屋面跨过 28 × 15 米球场。看台接到校内连廊，西侧公共高廊经过场馆外侧。','2,320','+3.90']]
 frame('公园西侧向市民开放，东侧保留独立管理的学校。拖开屋盖，比较公共高廊与校内连班廊的去向。',choice('rooms',places.map(v=>v[0]),v)+'<div id="inside"></div>'+choice('roof',['合上屋盖','剖开对照','看室内'],1,'buttons')+'<a class="link" href="#street">看街谷剖透视 '+ic('next',16)+'</a>','实景尺度的方案剖轴测。黑色人物示意活动及空间尺度。')
 function draw(){
  $('#roof').style.display='';let [name,d,t,a,h]=places[v],r=S.v[d].ratio
  out('#inside',metrics(metric(a,'m²','楼面估算'),metric(h,'m',v<2?'高廊接口':'校内连廊'))+'<p>'+t+'</p>')
  art(`<div class="swipe" style="--ratio:${r}">${im(d)}<div class="sheetB">${im(d+'_open')}</div><div class="blade"></div>${slider('roofSlider',pos,100,'拖动揭开屋顶')}</div>`)
  curtain('roofSlider',j=>{pos=j;mark('roof',j===0?2:j===100?0:1)})
  view(name+' · 屋盖与内部空间','拖动分界线。左边保留屋盖，右边显示室内和步行接口。',()=>d+(pos>65?'':'_open'))
  out('#act',choice('roomThumb',v?['局部','两岸位置']:['局部','看台','两岸位置'],0,'switcher'));bind('roomThumb',j=>{if(j){if(!v&&j===1)photo('room_open','市民大堂 · 共享看台','两列坐阶夹住中央梯段，把东西通街接到二层。');else photo('park','西岸公共建筑与东岸学园','由左向右依次为市民大堂、内岸草场与学园。');$('#roof').style.display='none'}else draw()})
 }
 bind('rooms',i=>{v=i;pos=39;draw()});bind('roof',i=>{pos=[100,48,0][i];draw()});draw()
}
function street(){
 const streets=[...new Set(S.shadeLines.map(t=>t[0]))];let j=0,i=0,arr=[],detail=0
 frame('把街道横着剖开，面向街道深处。拖动测点，看两侧街墙多高、相隔多远。',select('road',streets,0)+'<div id="sampleCtl"></div><div id="streetMetrics"></div>'+insetBox()+'<div class="buttons" id="studyCuts"><button id="middle">典型街墙</button><button id="worst">上段最紧</button><button id="civicCut">大堂挑空</button><button id="schoolCut">教学连桥</button></div>','19 条街道，共 587 处测点。楼层按建筑层段绘制，梁柱、楼梯及室内布置为设计示意。')
 out('#act',choice('cutDetail',['整街','左侧放大','右侧放大'],0,'switcher'))
 bind('cutDetail',v=>{detail=v;draw()})
 function draw(){
  if(!navigator.onLine&&location.protocol!=='file:'&&!ShoreConfig.sections.includes(S.shadeLines.indexOf(arr[i]))){
   const available=arr.map((z,j)=>[j,S.shadeLines.indexOf(z)]).filter(([j,idx])=>ShoreConfig.sections.includes(idx))
   if(available.length)i=available.sort((a,b)=>Math.abs(a[0]-i)-Math.abs(b[0]-i))[0][0]
  }
  let [name,m,x,y,w,l,r,f,b,L,H,F]=arr[i]
  let idx=S.shadeLines.indexOf(arr[i]),e=PROFILES[idx],pt=e.p,ux=e.f[0],uy=-e.f[1],xx=pt[0],yy=1000-pt[1]
  let back=pic('sections/'+idx,0,0,1000,640)
  const targets=[midIdx,maxIdx,21,219]
  mark('studyCuts',targets.indexOf(idx))
  const z=e.params[0],sg=detail===1?-1:1,face=500+z*(sg*e[detail===1?'left':'right'][1]-e.params[1])
  const sw=Math.min(z*23,Math.min(face,1000-face)+z*5),sh=sw*.64
  const xCut=clamp(face+(sg<0?-sw+z*4:z*-4),0,1000-sw)
  const vb=detail?[xCut,553-sh+z*.88,sw,sh].join(' '):'0 0 1000 640'
  const inside='<image href="assets/sections/'+idx+'.svg" x="0" y="0" width="1000" height="640" preserveAspectRatio="none"/>'
  let section=back+inside+PLATES[idx][0]+(detail?'':PLATES[idx][1])
  if(detail)section='<svg x="'+xCut+'" y="'+(553-sh+z*.88)+'" width="'+sw+'" height="'+sh+'" viewBox="'+vb+'" overflow="hidden">'+section+'</svg>'
  art(svg(vb,section))
  let left=e.left[1],right=e.right[1]
  let marker=path("M"+(xx+uy*left)+" "+(yy-ux*left)+"L"+(xx-uy*right)+" "+(yy+ux*right),R,3.3)+path("M"+xx+" "+yy+"l"+ux*42+" "+uy*42,R,3)+dot(xx,yy,4,R,"white",1)
  let angle=Math.atan2(uy,ux)*180/Math.PI
  marker+='<path d="M0 0L-11 5V-5Z" fill="'+R+'" transform="translate('+(xx+ux*45)+' '+(yy+uy*45)+')rotate('+angle+')"/>'
  const ctx=STREETFRONTS[name]
  const locatePlan=svg([xx-87,yy-87,174,174].join(' '),streetSpace(ctx,ctx,2.35,true)+marker,'map streetFront')
  out('#locator','<button class="streetLocator" aria-label="放大'+name+'街道平面">'+locatePlan+'</button><small>剖线与视向<br>北向上　放大平面 ↗</small>')
  on('#locator',()=>expand(locatePlan,name+' · 剖线与视向'))
  out('#streetMetrics',metrics(metric(f.toFixed(2),'','街墙高宽比'),metric(F.toFixed(2),'','上段高宽比'))+'<p>'+(F>1.6?'这一处上部围合较强，需要进一步检查低层日照和行人风环境。':'街墙高宽比 ＝ 两侧街墙平均高度 ÷ 街墙净距。')+'</p>')
  out('#sampleNo',(i+1)+' / '+arr.length);setRange($('#sample'),i)
  const tip=idx===219?'右侧教学楼二层临街，三层连桥后退 6.64 米。':idx===21?'右侧市民大堂的二层在市场上方挑空，高侧窗引入天光。':''
  const caption=detail===2&&tip?tip:detail?'黑色横线为楼板，板下灰带为梁，深灰竖向构件为柱。':tip||'粗黑线勾出剖切轮廓，暗红标尺标出街墙高度。选择左右侧可放大看楼层。'
  view(name+'　/　距起点 '+m+' m',(!navigator.onLine&&location.protocol!=='file:'?'离线展示代表测点。':'')+caption,()=>$('.map').outerHTML)
 }
 function init(x,idx){j=x;arr=S.shadeLines.filter(v=>v[0]===streets[j]);i=idx?arr.indexOf(idx):0;pickRow('road',j);out('#sampleCtl','<div class="row"><small>沿街移动测点</small><b id="sampleNo"></b></div>'+slider('sample',i,Math.max(1,arr.length-1),'沿街测点'));slide('sample',v=>{i=Math.min(v,arr.length-1);draw()});draw()}
 on('#road',e=>init(+e.target.value),'change')
 function locate(v){detail=0;mark('cutDetail',0);init(streets.indexOf(v[0]),v)}
 const midIdx=352,maxIdx=S.shadeLines.indexOf([...S.shadeLines].sort((a,b)=>b[11]-a[11])[0])
 on('#worst',()=>locate(S.shadeLines[maxIdx]));on('#middle',()=>locate(S.shadeLines[midIdx]))
 on('#civicCut',()=>locate(S.shadeLines[21]));on('#schoolCut',()=>locate(S.shadeLines[219]));init(sub==='east'?streets.indexOf('站东街'):0)
}


function systems(){
 let k=sub.startsWith('b')?1:0,i=clamp(+sub.slice(1)||0,0,7)
 frame('从街坊屋面到草场，雨水先后遇到花池、树庭和低地。让屋面暂存一部分雨水，也就给地面的通行争取了时间。',choice('sys',['院落','低地','屋顶','暂存'],k)+'<div id="sysCtl"></div><div id="sysFig"></div><div id="sysText"></div>','水量按几何空间估算。此处比较暂存空间，实际洪峰及溢流量需水力模型校核。')
 function draw(){
  let el='',vb='0 0 1000 1000',key='plan',name='雨庭与院街',s='',copy='',cap='',p=.5
  if(k===0){
   rainPanel()
   s=metrics(metric('6,961','m²','雨庭去重投影'),metric(7,'段','跨沟短板'))
   copy='雨庭沿树下和庭院边缘布置，绕开楼门和步行铺地。院街跨过草沟时，行人从板上走，雨水从板下流。';cap='深绿为雨庭，灰红为院街与通道。';s+=legend([['雨庭','#769077'],['院街','#bd8d8d'],['跨沟板','#3a626b']],'sq')
  }else if(k===1){
   let b=S.basins[i];name=b.n+' · 盆底至控制水位'
   el=S.basins.map((a,j)=>fill(waterD(a,1),j===i?B:'#9ec9d1',.7)+tag(...center(a),j+1,j,'bpt',15,j===i?R:B)).join('')
   s=metrics(metric(b.z.toFixed(2),'m','盆底标高'),metric((-.3-b.z).toFixed(2),'m','到控制线的高差'))+svg('0 0 300 90',fill('M41 31H261L217 74H85Z','#d1e5e9')+path('M0 21H31L85 74H217L271 21H300',G,2)+path('M20 31H280',B,1,'stroke-dasharray="4 3"')+tx(150,23,'−0.30 m',13,B)+tx(150,64,b.z.toFixed(2)+' m',14),'tidesketch')
   copy='水在最低处摊开，逐渐淹过缓坡。岸边保留较高的步行带，让水位变化时仍有路可走。';cap='八处低地按同一控制标高显示。小剖面仅比较高差。';key='plan_w';p=.78
  }else if(k===2){
   name='光伏与屋面采光';el=fill(S.pv,'#37383a');s=metrics(metric(1.69,'ha','光伏预排面积'),metric('1,548','m²','教学楼预排范围'))
   copy='教学楼屋顶排布光伏，市民大堂在两道拱顶之间保留采光缝。把采光优先的公共屋面与可发电的屋面分开。';cap='深色表示光伏预排范围。未扣板缝、检修与天空遮挡，不代表实际发电量。'
  }else{
   name='给屋面雨水留多少空间';el=S.tanks.map(([name,x,y,a,q])=>dot(x,y,Math.sqrt(q)*1.5,B,'white',1.6,`class="hot tank" data-i="${S.tanks.findIndex(e=>e[0]===name)}"`)).join('')
   s='<div class="row"><small>假设每平方米暂存</small><b id="litres"></b></div>'+slider('save',30,30,'屋面暂存深度',0,1)+'<div id="volume"></div><div id="tankDetail"></div>'
   copy='86 处地下净空按 30 毫米上限比选。点图上的圆，查看这栋建筑能预留的空间。';cap='圆的面积对应各栋预留体积，拖动左侧标尺比较不同暂存量。'
  }
  if(k){out('#act','');out('#extra','');art(map(el,vb,p,key));view(name,cap,()=>$('.map').outerHTML)}
  out('#sysFig',s);out('#sysText','<p>'+copy+'</p>');out('#sysCtl',k===1?select('basins',S.basins.map(b=>b.n),i):'')
  if(k===1){on('#basins',e=>{i=+e.target.value;draw()},'change');hit('.bpt',j=>{i=j;draw()})}
  if(k===3){
   let t=0;function update(v){
    let q=S.tanks[t];out('#litres',v+' L')
    out('#volume',metrics(metric(Math.round(S.tanks.reduce((a,q)=>a+q[3],0)*v/1000).toLocaleString(),'m³','全部屋面暂存量')))
    out('#tankDetail','<div class="row"><b>'+q[0]+'</b><span>'+(q[3]*v/1000).toFixed(1)+' m³</span></div><div class="divider"></div>')
    each('.tank',(e,i)=>{e.setAttribute('r',Math.max(3,Math.sqrt(S.tanks[i][4]*v/30)*1.5));e.setAttribute('fill',t===i?R:v?B:'#aaa')})
   }hit('.tank',n=>{t=n;update(+$('#save').value)});slide('save',update);update(30)
  }
 }bind('sys',j=>{k=j;draw()});draw()
}
const cutSet=[
 ['aa','市民大堂 → 科学院落',309,548,'大堂的坐阶抬升到二层，市民经 +4.16 米的平台接上公共高廊。校园内部有独立的连班廊。',['大堂','双汀之间','北岸','科学庭院'],[353,437,569,643]],
 ['bb','水庭工坊 → 艺体馆',321,462,'工坊南侧树庭接住公园来路。草场压低，东岸高廊和学校之间留出独立的通行边界。',['工坊南缘','西市岸廊','低场','艺体馆'],[368,422,497,643]],
 ['cc','南横街 → 芦苇浅谷',296,500,'南湾长弧和北侧步骑桥跨过不同高度的低地，中央保留给水。地面横街封控时，公交外绕。',['南横街','南湾长弧','内岸草场','北横街'],[315,391,500,650]],
 ['dd','移摊雨廊 → 校内街',307,510,'大堂南侧两排摊位之间留出 4 米中巷。预警时市集撤上高地，低场转作蓄水。',['雨廊','西岸','草场','学园内街'],[354,421,500,661]]]
function cuts(){
 let i=0
 frame('在平面上选一条剖线，从西到东或从南到北读两岸。每次切换都会同步定位，局部窗口可以沿剖线移动。',choice('cutchoose',cutSet.map(([id,n],j)=>'<b>'+String.fromCharCode(65+j)+'—'+String.fromCharCode(65+j)+'</b> '+n),0,'stack')+'<div id="cutStory"></div>'+slider('cutPos',50,100,'剖面放大位置')+'<div class="track"><span id="a0">西</span><span>移动放大窗口</span><span id="a1">东</span></div>', '全段长 394 米。剖切模型后投影前方约 36 米内的建筑和植物，建筑线深、远景浅。')
 function draw(){
  let [id,n,start,line,copy,labels,pt]=cutSet[i],vert=i===2
  let cut=vert?`M${line},${1000-start}v-394`:`M${start},${1000-line}h394`
  let g=path(cut,'white',5)+path(cut,R,2.4)
  out('#cutStory','<p>'+copy+'</p>');out('#a0',vert?'南':'西');out('#a1',vert?'北':'东')
  let scale=1000/394
  let base=pic(id,0,42,1000,44*scale)+pt.map((x,j)=>tx((x-start)*scale,18,labels[j],13.4,K)+path(`M${(x-start)*scale} 25v23`,'#726c67',.85)).join('')
  art(`<div class="cutwrap"><div class="cutLocator">${map(g,'257 243 500 510',.85)}</div>${svg('0 0 1000 172',base+'<rect id="magnify" x="355" y="42" width="290" height="113" stroke="'+R+'" fill="transparent"/>','entire')}<div class="cutZoom">${svg('355 42 290 112',pic(id,0,42,1000,44*scale),'detail')}</div></div>`)
  view('剖面 '+id.toUpperCase().split('').join('—')+'　/　'+n,'中间为完整剖面，下方为选中区段放大。点放大镜可查看全长高清线稿。',id)
  function update(v){let x=v*7.1;$('#magnify').setAttribute('x',x);$('.detail').setAttribute('viewBox',x+' 42 290 112')}
  slide('cutPos',update);update(+$('#cutPos').value)
  on('.entire',e=>{let b=e.currentTarget.getBoundingClientRect(),v=clamp(((e.clientX-b.x)/b.width*1000-145)/7.1,0,100);setRange($('#cutPos'),v);update(v)})
 }
 bind('cutchoose',j=>{i=j;draw()});draw()
}
const sheets=['第二岸线 · 城市总平面','理论、系统与空间','低场与高路','跨园交通与公交绕行','高位慢行与立体换乘','草场两岸的公共建筑','城市剖面与街道断面','街谷剖透视','院街设计导则']
function atlas(){
 let i=/^[1-9]$/.test(sub)?Number(sub)-1:0
 frame('九张横向 A1 图纸，从城市总平面读到院街设计导则。点击图纸可放大，选下方链接下载整套图。',choice('sheets',sheets.map((s,j)=>'<b>'+pad(j+1)+'</b>'+s),i,'stack')+'<a class="link" href="assets/atlas.pdf?v=0d7f9673da" download="第二岸线_城市设计图集_A1.pdf">'+ic('down',16)+'下载完整图集</a>', '图集约 74 MB。打印采用 A1 横向，按实际大小输出。')
 const regions=[
  ['整图','all','0 0 841 594','点选总平面或右侧的 A、B、C 区，放大阅读。'],
  ['总平面','map','20 59 451 501','字母对应三组图解。图中叠加了蓄水和封街两种独立情景。'],
  ['A 绿地','a','480 57 342 139','借鉴田园城市的公共土地理念，让每个街坊都能步行进入公园。'],
  ['B 交通','b','480 199 342 201','步行到同一站的两个站台，按较远一侧判断是否在 300 米内。'],
  ['C 雨洪','c','480 403 342 156','草场平时供人使用，雨季兼顾蓄水。摊位移入雨廊，行人沿高处绕行。']
 ]
 function readPart(part){
  const [,slug,rect,caption]=regions[part]
  mark('parts02',part)
  const tile='<image href="'+url('sheet2')+'" x="0" y="0" width="841" height="594" preserveAspectRatio="none"/>'
  const [ox,oy,w,h]=rect.split(' ')
  const crop='<svg x="'+ox+'" y="'+oy+'" width="'+w+'" height="'+h+'" viewBox="'+rect+'" overflow="hidden">'+tile+'</svg>'
  const diagram=content=>'<svg class="sheetDetail" xmlns="http://www.w3.org/2000/svg" viewBox="'+rect+'" role="img" aria-label="'+sheets[1]+' · '+regions[part][0]+'">'+crop+content+'</svg>'
  const areas=part?'':regions.slice(1).map(([name,,rect],index)=>{
   const [x,y,w,h]=rect.split(' ')
   return '<rect data-read="'+(index+1)+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"><title>查看'+name+'</title></rect>'
  }).join('')
  const section=(r,alt)=>'<svg class="cut02" viewBox="'+r+'" role="img" aria-label="'+alt+'">'+tile+'</svg>'
  const mini=part===2?'<b>田园城市 · 先留公共绿地，再落街坊</b>'+section('482 76 171 116','公园与两岸街坊')+'<p>公园从北圩延伸到南河。15 个混合街坊沿两侧高地展开，院街接入公园，约 719 米高廊连通建筑二层。</p>':
   part===3?'<b>交通可达性 · 从主门量到两个站台</b>'+section('483 238 173 82','北苑花市到北圩西站两侧的模型步行路径')+'<p>两街都封闭时，B2、B3 沿河绕行。试设北圩西站后，花市这扇门到较远站台的路程从 413.6 米缩短到 284 米。</p>'+section('665 240 155 134','86 处主门的双向步行覆盖率'):
   part===4?'<b>哥本哈根的启发 · 市集先上岸，草场再蓄水</b><p>借鉴恩厄公园的分时使用方式，把城市草场留作雨季的临时蓄水空间。</p>'+['晴日开市|从草场直穿到学园，步行 311.5 米。','预警移摊|18 个摊位移入西岸雨廊，留出 4 米中巷。','低场蓄水|改走北侧高路，全程 370.2 米，多走 58.7 米。'].map((t,j)=>'<div>'+section((485+j*114.5)+' 444 104 66',t.split('|')[0])+'<p><strong>'+t.split('|')[0]+'</strong>'+t.split('|')[1]+'</p></div>').join(''):''
  $('.view').dataset.part=slug
  art(diagram(areas)+(mini?'<div class="read02">'+mini+'</div>':''))
  if(part&&navigator.onLine&&!navigator.connection?.saveData)Delivery.enhance($('#stage'),true)
  view('02　/　'+sheets[1],caption,diagram(''))
  on('.art',e=>{
   const hit=e.target.closest('[data-read]')
   if(hit)choosePart(+hit.dataset.read)
   else $('#zoom').click()
  })
 }
 function savePosition(part){
  const anchor='#atlas/'+(i+1)+(part?'/'+regions[part][1]:'')
  if(location.hash!==anchor)history.replaceState(history.state,'',anchor)
 }
 function choosePart(part){readPart(part);savePosition(part)}
 function draw(part=0){
  const key='sheet'+(i+1)
  $('.view').classList.toggle('synthesis',i===1)
  out('#act','')
  if(i===1){
   out('#act',choice('parts02',regions.map(r=>r[0]),part,'switcher'))
   bind('parts02',choosePart)
   readPart(part)
  }else{
   photo(key,pad(i+1)+'　/　'+sheets[i],'A1　841 × 594 mm　 ·　 放大后滚轮缩放、拖动平移。')
   $('.art').style.cursor='zoom-in'
   on('.art',()=>$('#zoom').click())
  }
  out('#extra','<a class="play" target="_blank" href="assets/atlas.pdf?v=0d7f9673da#page='+(i+1)+'">打开 PDF ↗</a>')
 }
 bind('sheets',j=>{
  i=j;draw();savePosition(0);presenter?.syncSheet(i)
 })
 draw(i===1?Math.max(0,regions.findIndex(r=>r[1]===location.hash.split('/')[2])):0)
}

function setup(){
 for(let k of ['ink','full','menu'])out('#'+k,ic(k,20))
 function menu(){out('#list',Delivery.controls()+'<p class="prepText"></p><div class="keyHint">空格或 → 下一步　 ← 上一步　 PageUp / PageDown 翻页</div>'+order.map((id,j)=>{let [slug,t,en,img]=pages[id];return `<a class="indexline ${id===page?'on':''}" href="#${slug}"><b>${pad(j)}</b>${thumb(img,t)}<span>${t}</span>${ic('up',16)}</a>`}).join(''));each('#list a',e=>on(e,()=>$('#index').close()));Delivery.status();$('#index').showModal()}
 on('#menu',menu);on('#index .dhead button',()=>$('#index').close())
 on('#ink',()=>$('#ink').setAttribute('aria-pressed',document.body.classList.toggle('mono')))
 on('#full',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){document.body.classList.toggle('focusMode')}})
 each('dialog',d=>on(d,e=>{if(e.target===d)d.close()}))
 window.addEventListener('hashchange',nav)
 document.addEventListener('keydown',e=>{
  if($('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.target.matches('textarea,[contenteditable=true],input:not([type=range]),select'))return
  const key=e.code==='Space'?' ':e.key
  if(!['ArrowLeft','ArrowRight',' ','PageUp','PageDown'].includes(key)){
   if(key.toLowerCase()==='m'&&!e.repeat)menu()
   return
  }
  e.preventDefault();e.stopPropagation()
  if(e.repeat)return
  const pos=order.indexOf(page)
  if(key==='PageDown'||key==='PageUp'){
   resumeEnd=0
   go(order[(pos+(key==='PageDown'?1:-1)+order.length)%order.length]);return
  }
  if(!page){if(key!=='ArrowLeft')go(1);return}
  presenter?.move(key==='ArrowLeft'?-1:1)
 },true)

 nav()
}
setup()


// A stop describes the whole illustration at that point. Returning to it
// skips intermediate animations and does not toggle controls a second time.
function guide(){
 presenter=null
 if(!page)return
 const click=q=>$(q)?.click()
 const tab=(id,k)=>$$('#'+id+' button')[k]?.click()
 const selectAt=(id,k)=>{
  const el=$('#'+id);el.value=k;el.dispatchEvent(new Event('change',{bubbles:true}))
 }
 const rangeAt=(id,k)=>{
  const el=$('#'+id);el.value=k;el.dispatchEvent(new Event('input',{bubbles:true}))
 }
 const steps=[
  [],['看功能分布','看道路分级','看院街铺地','看八处低地'],['靠近草场','揭开公共屋盖','看控制水位'],
  ['先把摊位搬走','看雨廊内部','看草场蓄水','看蓄水全景'],
  ['让两线外绕','加开北圩西','看超距的门口'],['同步试走','看书市捷径'],
  ['沿长弧走','转到西市岸廊'],['改走街面','只看站厅','查看全部楼层'],
  ['看水位升降','定位公交与码头'],['揭开大堂屋盖','看水庭','看艺体馆','揭开艺体馆'],
  ['看左侧梁柱','看右侧楼层','看典型断面','上段最紧','大堂挑空','教学连桥'],
  ['看跨沟处','沿雨庭到低地','看看屋顶','看暂存容量'],['看艺体馆剖面','纵切公园','看雨廊剖面'],
  sheets.slice(1).map((n,i)=>'看图 '+pad(i+2))
 ]
 const items=steps[page],last=items.length
 const num=order.indexOf(page),next=order[num+1]
 let j=page===13&&/^[1-9]$/.test(sub)?Number(sub)-1:(page===11&&sub.startsWith('b'))?2:0
 function show(n,back=false){
  stop()
  switch(page){
   case 1:tab('layers',[0,1,2,2,3][n]);if(n===3)tab('roadMode',1);break
   case 2:{
    if(!$('#homeCam')?.onclick)return
    click('#homeCam')
    if(n)tab('cam',1)
    if(n>=2)tab('layers',2)
    if(n===3)tab('layers',3)
    break
   }
   case 3:tab('scene',[0,0,2,0,1][n]);tab('phases',[0,1,1,3,3][n]);break
   case 4:{
    tab('focus',0)
    if(+$('#threshold').value!==300)click('#reset')
    tab('scheme',Math.min(2,n))
    if(n===3){
     const i=S.doors.findIndex(e=>Math.max(e[3][2][1],e[3][2][3])>300)
     if(i>=0)selectAt('door',i)
    }
    break
   }
   case 5:selectAt('pair',n===2?4:0);if(n)back?rangeAt('clock',1000):click('#race');break
   case 6:selectAt('span',n===2?1:4);if(n===1)back?rangeAt('dist',1000):click('#hike');break
   case 7:{
    const way='[data-way="'+(n===0?0:1)+'"]',floor='[data-floor="'+(n===2?2:-1)+'"]'
    if($(way)?.getAttribute('aria-pressed')!=='true')click(way)
    if($(floor)?.getAttribute('aria-pressed')!=='true')click(floor)
    break
   }
   case 8:tab('pierTab',n===2?0:1);rangeAt('tide',n&&back?-270:-300);if(n===1&&!back)click('#tidePlay');break
   case 9:tab('rooms',[sub==='school'?2:0,0,1,3,3][n]);if(n===1||n===4)tab('roof',2);break
   case 10:
    if(n<3){if(back||!n)selectAt('road',sub==='east'?[...new Set(S.shadeLines.map(r=>r[0]))].indexOf('站东街'):0);tab('cutDetail',n)}
    else click(['#middle','#worst','#civicCut','#schoolCut'][n-3])
    break
   case 11:tab('sys',[0,0,1,2,3][n]);if(n===1)tab('rainMode',1);break
   case 12:tab('cutchoose',n);break
   case 13:tab('sheets',n);break
  }
 }
 function sync(){
  const label=j<last?items[j]:next?'下一页':'回到首页'
  out('#guide','<span class="spacekey">空格 / →</span>'+label+' '+ic('next',16))
  const btn=$('#guide')
  btn.dataset.step=j;btn.dataset.last=last;btn.title='空格或 → 下一步　← 上一步　PageUp / PageDown 翻页'
  const prev=$('#guideBack')
  if(prev)prev.title=j?'上一步':'上一页的最后一步'
 }
 function move(dir){
  if(j+dir>last){go(next||0);return}
  if(j+dir<0){
   const prev=order[num-1]
   if(prev)resumeEnd=prev
   go(prev);return
  }
  j+=dir;show(j,dir<0);sync()
  if(document.activeElement?.matches('button,input,canvas'))document.activeElement.blur()
 }
 presenter={move,syncSheet(i){if(page===13){j=i;sync()}},restoreModel(){if(page===2&&j)show(j,true)}}
 on('#guide',()=>move(1));on('#guideBack',()=>move(-1))
 if(resumeEnd===page){j=last;show(last,true)}
 resumeEnd=0
 sync()
}
