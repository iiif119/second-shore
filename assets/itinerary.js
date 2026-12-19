/* Street-scale plans. All distances and endpoints come from the measured paths.
 * The drawing uses metres for the Rhino layers and a common 1000-unit sheet
 * for the typographic and cartographic marks. */
window.StreetPlan=(()=>{
 const burgundy='#74233a',teal='#146971',graphite='#373e3d',slate='#536361'
 const pts=d=>d.slice(1).trim().split(/\s+/).map(t=>t.split(',').map(Number))
 const q=n=>+n.toFixed(3)
 const between=(v,a,b)=>v>=a&&v<=b
 const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 function fit(ds,ratio,minimum=143){
  const xy=ds.flatMap(pts),limits=j=>[Math.min(...xy.map(p=>p[j])),Math.max(...xy.map(p=>p[j]))]
  const [x,X]=limits(0),[y,Y]=limits(1)
  const w=Math.max(minimum,(X-x)*1.47,(Y-y)*ratio*1.51),h=w/ratio
  const center=(low,high,size,pad)=>Math.min(low-size*pad,Math.max(high-(1-pad)*size,Math.min(1000-size,Math.max(0,(low+high-size)/2))))
  return [center(x,X,w,.11),center(y,Y,h,.14),w,h]
 }
 function soft(points,r){
  let d='M'+points[0]
  for(let k=1;k<points.length-1;k++){
   const a=points[k-1],b=points[k],c=points[k+1]
   const u=len(a,b),v=len(b,c),t=Math.min(r,u*.44,v*.44)
   if(t<.01)continue
   const to=(p,m)=>b.map((x,i)=>q(x+(p[i]-x)*t/m))
   d+='L'+to(a,u)+'Q'+b+' '+to(c,v)
  }
  return d+'L'+points.at(-1)
 }
 function ground(b,mini=false){
  const [x,y,w,h]=b,a=w/1000,hi=w<360
  const live=([u,v,U,V])=>U>x&&V>y&&u<x+w&&v<y+h
  const data={},get=key=>data[key]??(data[key]=GROUND[key].filter(live).map(t=>t[4]).join(''))
  const layer=(key,fill,edge='none',weight=.6,attr='')=>{
   const d=get(key)
   return d?'<path d="'+d+'" fill-rule="evenodd" fill="'+fill+'" stroke="'+edge+'" stroke-width="'+q(weight*a)+'" '+attr+'/>':''
  }
  let s='<rect x="0" y="0" width="1000" height="1000" fill="#fafaf7"/>'
  s+=layer('gardens','#e8efe2','#cbd7c5')+layer('water','#dcecef','#abc6c9',1)
  s+=layer('court','#f5f4ef','#d7d7cc')+layer('walks','#fff','#c9ccc4',.8)
  s+=layer('bikes','#eef0ea','#b9c4b8')+layer('roads','#e8e9e7','#9da5a2',1.06)
  s+=layer('stripes','#fff','#c5c9c6',.43)+layer('platforms','#fafaf5','#8c9690',1)
  if(!mini&&hi)s+=layer('seams','#dcded9','none',0,'opacity=".8"')
  s+=layer('steps','#e6e5dd','#adafa4',.72)+layer('pier','#fdfdfb','#6f807f',1.3)
  if(!mini)s+=layer('piles','#919e97','#85948c',.46)
  s+=layer('canopy','#e0e4da','#808a87',.88)
  // Short contact shadows distinguish street walls without obscuring the sidewalks.
  s+=layer('base','#565c5a','none',0,'transform="translate('+q(5*a)+' '+q(6*a)+')" opacity=".115"')
  s+=layer('base','#fdfdfc','#7e8583',1.1)
  if(!mini)s+=layer('parapet','none','#c0c4c0',.65)+layer('tower','#f5f5f2','#a6ada8',.86)
  if(!mini&&hi)s+=layer('fanlight','#f5f5f1','#d2d5d0',.48)+layer('door','#d6dad5','#a2aaa6',.36)
  // Crown footprints use each modelled tree's centre, spread and species.
  const leaves=['#d2dfc9','#c4d6c2','#dbe4d1'],rim=['#93a88e','#8ca493','#abb99f']
  let trees=['','',''],bark='',shadow='',rings=''
  const circle=(x,y,r)=>'M'+q(x-r)+','+q(y)+'a'+r+','+r+' 0 1,0 '+q(2*r)+',0a'+r+','+r+' 0 1,0 '+q(-2*r)+',0Z'
  for(const [u,v,r,i]of GROUND.trees){
   if(u+r<x||v+r<y||u-r>x+w||v-r>y+h)continue
   const d=circle(u,v,r)
   trees[i]+=d;shadow+=circle(u+r*.31,v+r*.35,r*.93)
   if(!mini&&r/a>4.8){
    bark+=circle(u,v,q(Math.min(.22,r*.084)))
    rings+=circle(u,v,q(r*.79))
   }
  }
  s+=fill(shadow,'#6d856e',.1)
  trees.forEach((d,i)=>{s+='<path d="'+d+'" fill="'+leaves[i]+'" fill-opacity=".7" stroke="'+rim[i]+'" stroke-width="'+q(.68*a)+'"/>'})
  if(rings)s+=path(rings,'#a3b59f',.53*a,'stroke-dasharray="'+a+' '+(a*1.75)+'"')+fill(bark,'#8b9c8a')
  return s
 }
 function plan(box,mini=false){
  const [x,y,w,h]=box,a=w/1000,H=h/a
  const point=([u,v])=>[q((u-x)/a),q((v-y)/a)]
  const world=s=>'<g transform="scale('+(1/a)+') translate('+(-x)+' '+(-y)+')">'+s+'</g>'
  const geo=world(ground(box,mini))
  const street=(d,c,th,attrs='')=>path(soft(pts(d).map(point),Math.min(8,1.4/a)),c,th,attrs)
  const occupied=[],tracks=[]
  function avoid(t){
   const arr=pts(t).map(point)
   for(let i=1;i<arr.length;i++){
    let u=arr[i-1],v=arr[i],n=Math.ceil(len(u,v)/7)
    for(let k=0;k<n;k++)tracks.push(u.map((z,j)=>z+(v[j]-z)*k/n))
   }
   tracks.push(arr.at(-1))
  }
  function collide(r,s,pad=5){return r[0]<s[2]+pad&&r[1]<s[3]+pad&&r[2]>s[0]-pad&&r[3]>s[1]-pad}
  function hits(r,pad){return tracks.reduce((n,[u,v])=>n+(between(u,r[0]-pad,r[2]+pad)&&between(v,r[1]-pad,r[3]+pad)),0)}
  const reserve=([u,v],k=15)=>occupied.push([u-k,v-k,u+k,v+k])
  const small=window.innerWidth<901
  const size=small?31:window.innerWidth<1400?23:20.5
  function label(p,name,sub,color=graphite,dx=0,dy=0){
   const [u,v]=point(p),candidates=[]
   const width=str=>Array.from(str).reduce((n,s)=>n+(/[^\x00-\xff]/.test(s)?1.02:.6),0)
   const W=Math.max(width(name)*size,width(sub)*size*.92),L=size*(sub?2.27:1.15)
   for(const r of [36,65,103,152,210])for(const j of [1,-1])for(const k of [-1,1,0]){
    let gap=k?r:r*1.27
    let tx=u+j*gap,ty=v+k*(gap*.7+L*.5)
    let rect=[tx+(j<0?-W:0),ty-L/2,tx+(j>0?W:0),ty+L/2]
    if(rect[0]<12||rect[1]<14||rect[2]>988||rect[3]>H-12)continue
    let loss=occupied.filter(s=>collide(s,rect,11)).length*500+hits(rect,11)*13+r*.23-j*dx*6-k*dy*7+(k?0:4)
    candidates.push({loss,rect,j,k,xx:tx,yy:ty})
   }
   const best=candidates.sort((m,n)=>m.loss-n.loss)[0]
   if(!best)return ''
   let {j,k,xx,yy,rect}=best;occupied.push(rect)
   const l=xx-j*7,z=yy+(k===0?0:-k*(L/2-6)),align=j>0?'start':'end'
   const first=yy+(sub?-.17:.35)*size
   return '<g class="wayLabel">'+path('M'+u+' '+v+'L'+(l-j*14)+' '+z+'H'+l,color,1.35)+
    tx(xx,first,name,size,color,align,'style="font-weight:710;letter-spacing:.03em"')+
    (sub?tx(xx,first+1.06*size,sub,size*.94,color,align,'style="font-weight:630"'):'')+'</g>'
  }
  function compass(){
   const m=[5,10,20,25,50,100,200].filter(t=>t/a<=160).at(-1)||5,b=m/a,u=30,y=H-28
   const ink='#475450',s=small?23:16.6
   occupied.push([15,H-88,b+55,H-8],[922,5,996,112])
   return '<g class="measure">'+path('M'+u+' '+y+'h'+b+'m0 -5v9M'+u+' '+(y-5)+'v9m'+(b/2)+' -9v9',ink,1.56)+
    path('M'+u+' '+(y-1.5)+'h'+(b/2),ink,3)+tx(u,y-13,'0',s,ink,'start')+tx(u+b,y-13,m+' m',s,ink,'end')+
    '<path d="M960 50L951 87L960 79L969 87Z" fill="'+ink+'"/>'+tx(960,41,'N',s+2,ink)+'</g>'
  }
  function streets(consider){
   let out=''
   for(const j of consider){
    const st=S.street[j],[[x0,y0],[x1,y1]]=pts(st.g),hor=y0===y1,n=st.n
    const fs=small?23:17.1
    for(const f of [.5,.72,.28,.84,.16,.61,.39]){
     const u=hor?1000*f:point([x0,y0])[0],v=hor?point([x0,y0])[1]:H*f
     const half=fs*n.length*.71
     const rect=hor?[u-half,v-fs*.7,u+half,v+fs*.7]:[u-fs*.7,v-half,u+fs*.7,v+half]
     if(rect[0]<14||rect[1]<14||rect[2]>986||rect[3]>H-14||hits(rect,14)||occupied.some(s=>collide(rect,s,17)))continue
     const real=hor?x+u*a:y+v*a
     if(real<Math.min(hor?x0:y0,hor?x1:y1)+half*a||real>Math.max(hor?x0:y0,hor?x1:y1)-half*a)continue
     const xy=hor?[u,v]:[u,v]
     out+='<g transform="translate('+xy+') rotate('+(hor?0:90)+')">'+tx(0,fs*.33,n,fs,'#5f6b66','middle','style="letter-spacing:.26em;font-weight:610"')+'</g>'
     occupied.push(rect)
     break
    }
   }
   return out
  }
  const finish=(art,cl='')=>svg('0 0 1000 '+H,geo+art,'map districtMap '+cl)
  return {point,world,geo,finish,street,avoid,reserve,compass,label,streets,a,H}
 }

 function mark(p,ink,primary=false,r=9){
  let [x,y]=p
  return dot(x,y,r+2,'#fff','white',1.3)+dot(x,y,r,'white',ink,3.2)+dot(x,y,primary?r*.51:r*.34,ink,'none',0)
 }
 const ratio=()=>{const stage=$('#stage');return Math.max(1.05,Math.min(1.95,stage.clientWidth/Math.max(stage.clientHeight,1)))}
 function trace(d,rev,p){
  let arr=pts(d)
  if(rev)arr.reverse()
  return soft(arr.map(p.point),Math.min(9,1.48/p.a))
 }
 function running(d,ink,delay=0){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return ''
  return '<circle r="5.8" fill="'+ink+'" stroke="white" stroke-width="1.9"><animateMotion path="'+d+'" dur="9s" begin="'+delay+'s" repeatCount="indefinite"/></circle>'
 }
 function bus(e,f,door,st,solo,scheme){
  const T=TRANSIT,ds=[f[2],f[4]],b=fit(ds,ratio())
  const p=plan(b),line=T.colors[st],o=e.slice(1,3),ink=[burgundy,teal]
  const stops=S.stops.slice(f[0]*2,f[0]*2+2)
  const dir=stops.map(s=>s[0].split('·')[1]),locs=stops.map(s=>s.slice(1))
  const alert=T.buildings[door]
  let below=p.world(fill(alert,burgundy,.105)+path(alert,burgundy,p.a*1.52,'opacity=".89"'))
  const compass=p.compass()
  // The city map separates services for legibility. At street scale use their real alignments.
  const route=S.bus[st],buses=[route.closed,route.reverse].filter(Boolean)
  below+=buses.map(d=>p.street(d,line,buses.length>1?1.6:2.25,'opacity=".52"')).join('')
  buses.forEach(p.avoid)
  for(const [x,X,y]of T.cuts){
   const d='M'+x+','+y+' '+X+','+y
   let a=p.point([x,y]),b=p.point([X,y])
   if(a[1]<-20||a[1]>p.H+20||b[0]<0||a[0]>1000)continue
   below+=p.street(d,'#d7bfc0',7,'opacity=".52"')+p.street(d,'#95535f',4,'opacity=".8" stroke-dasharray="1 9"')
   for(const [u,v]of [a,b])below+=path('M'+(u-6)+' '+(v-8)+'l12 16m-12 0l12 -16','#844451',2.4)
   p.avoid(d)
  }
  const tracks=ds.map(d=>trace(d,true,p))
  let front='',lines='',motion='',notes='',glow=''
  const small=window.innerWidth<=900,ww=small?7.9:5.2
  for(let j of [1,0]){
   const active=solo<0||solo===j,dim=active?1:.18
   const dash=j?'':' stroke-dasharray="'+(ww*2.05)+' '+(ww*1.65)+'"'
   const d=tracks[j],c=ink[j],w=solo===j?ww*1.2:ww
   glow+=path(d,'#fffffd',w+3.2,'opacity="'+(active?.92:.42)+'"')
   lines+=path(d,c,w,'opacity="'+dim+'"'+dash)
   if(active)motion+=running(d,c,-j*1.95)
   const loc=p.point(locs[j]);p.reserve(loc);p.avoid(ds[j])
   front+=mark(loc,c,false,small?11:8.4)
  }
  p.reserve(p.point(o),17)
  for(let j of [0,1]){
   const [x,y]=locs[j],v=locs[1-j],c=ink[j]
   const name=dir[j]+'站台',dist=f[j*2+1].toFixed(1)+' m'
   notes+=p.label([x,y],name,dist,c,Math.sign(x-v[0]),Math.sign(y-v[1]))
  }
  notes+=p.label(o,'主门',e[0],graphite,Math.sign(o[0]-locs[0][0]),-1)
  front+=mark(p.point(o),graphite,true,small?11:9.55)
  const roads=p.streets([0,1,2,3,4,7,8,9])
  return p.finish(below+roads+glow+lines+motion+notes+front+compass,'arrivalPlan')
 }
 function walk(n,b,a){
  const ds=[b[1],a[1]],box=fit(ds,ratio(),126),p=plan(box)
  const points=pts(b[1]),start=points[0],end=points.at(-1),u=p.point(start),v=p.point(end)
  const names=n.includes('至')?n.split('至'):['西里艺巷','园北街']
  const compass=p.compass(),cl=[slate,burgundy],same=b[1]===a[1]
  ds.forEach(p.avoid);p.reserve(u);p.reserve(v)
  const label=p.label(start,'起点',names[0],graphite,Math.sign(start[0]-end[0]),-1)+p.label(end,'终点',names[1],burgundy,Math.sign(end[0]-start[0]),1)
  let edge='',lines='',moving=''
  ds.forEach((t,k)=>{
   const d=trace(t,false,p),ink=cl[k],w=innerWidth<=900?8:5.3
   edge+=path(d,'#fffffd',w+3)
   if(!same||k)lines+=path(d,ink,w,k?'':'stroke-dasharray="'+(w*2.05)+' '+(w*1.65)+'"')
   moving+=dot(...u,k?w*1.1:w*1.6,ink,'white',1.85,'id="man'+k+'"')
   lines+=path(d,'none',0,'pathLength="1" class="raceLine"')
  })
  const roads=p.streets([0,1,2,3,4,7,8,9,10,11,12,13])
  return p.finish(roads+edge+lines+label+mark(u,graphite,true)+mark(v,burgundy)+moving+compass,'walkPlan')
 }
 function river(){
  const h=182,w=ratio()*h
  const p=plan([644-w/2,782,w,h]),scale=p.compass(),stops=S.stops.slice(4,6),west=stops[0].slice(1),east=stops[1].slice(1)
  const jetty=[634.5,928.3],ramp=[634.5,917],pavilion=[642,858.2]
  const points=[west,east,jetty,ramp,pavilion]
  points.forEach(v=>p.reserve(p.point(v)))
  p.avoid(S.bus[0].normal)
  let s=p.street(S.bus[0].normal,burgundy,2.8,'opacity=".74"')+
   p.label(west,'河湾站 · 西行','',burgundy,1,-1)+p.label(east,'河湾站 · 东行','',burgundy,1,1)+
   p.label(pavilion,'候船廊','',graphite,-1,-1)+p.label(jetty,'单泊浮趸','',teal,-1,1)+p.label(ramp,'活动引桥','',teal,1,-1)
  s+=p.streets([4])+mark(p.point(west),burgundy)+mark(p.point(east),burgundy)
  for(const v of [jetty,ramp,pavilion])s+=dot(...p.point(v),5.5,v===pavilion?graphite:teal,'#fff',1.5)
  return p.finish(s+scale,'landingPlan')
 }
 function deck(line){
  const b=[328,345,370,328]
  let s=ground(b,true)+fill(S.spine,'#bdb8ae',.94)+path(S.spine,'#7d8079',.56)
  s+=path(line,'#fff',7.1)+path(line,burgundy,4.7,'id="deckline"')
  const a=pts(line)
  s+=mark(a[0],burgundy,false,3.75)+mark(a.at(-1),burgundy,false,3.75)+dot(0,0,7,burgundy,'white',2,'id="spot"')
  return svg(b.join(' '),s,'map promenadePlan')
 }
 return {bus,walk,deck,river,ground}
})()
