function orbit(){
 const canvas=$('#orbit canvas'),gl=canvas.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:true})
 if(!gl)throw Error('WebGL')
 const g=gl,program=g.createProgram()
 function shader(t,s){
  let m=g.createShader(t);g.shaderSource(m,s);g.compileShader(m);if(!g.getShaderParameter(m,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(m));g.attachShader(program,m)
 }
 shader(g.VERTEX_SHADER,`attribute vec3 pos,normal;uniform vec3 center,ux,uy,uz;uniform vec2 scale;uniform vec3 color;varying vec3 v;
 void main(){vec3 p=pos*.05-center;vec3 n=normal;if(dot(n,uz)<0.)n=-n;
 float f=.78+.18*max(0.,dot(n,normalize(vec3(-.55,.6,1.))))+.065*abs(n.z);
 v=color*min(f,1.);gl_Position=vec4(dot(p,ux)*scale.x,dot(p,uy)*scale.y,-dot(p,uz)/1700.,1.);}`)
 shader(g.FRAGMENT_SHADER,'precision mediump float;varying vec3 v;void main(){gl_FragColor=vec4(v,1.);}')
 g.linkProgram(program);g.useProgram(program);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.clearColor(1,1,1,1)
 const loc=n=>g.getUniformLocation(program,n),pos=g.getAttribLocation(program,'pos'),normal=g.getAttribLocation(program,'normal')
 g.enableVertexAttribArray(pos);g.enableVertexAttribArray(normal)
 function buffer(arr){let o=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,o);g.bufferData(g.ARRAY_BUFFER,arr,g.STATIC_DRAW);return o}
 let batches=window.MESH.map(([k,t,d])=>{
  const s=atob(d),arr=new Uint8Array(s.length);for(let j=0;j<s.length;j++)arr[j]=s.charCodeAt(j)
  let a=new Int16Array(arr.buffer),n=new Int8Array(a.length)
  for(let j=0;j<a.length;j+=9){
   let r=a[j+3]-a[j],s=a[j+4]-a[j+1],t=a[j+5]-a[j+2],u=a[j+6]-a[j],v=a[j+7]-a[j+1],w=a[j+8]-a[j+2],x=s*w-t*v,y=t*u-r*w,z=r*v-s*u,f=127/(Math.hypot(x,y,z)||1)
   for(let i=j;i<j+9;i+=3){n[i]=x*f;n[i+1]=y*f;n[i+2]=z*f}
  }
  return {k,c:t.match(/../g).map(x=>parseInt(x,16)/255),b:buffer(a),n:buffer(n),count:a.length/3}
 })
 let theta=.48,tilt=.63,c=[500,500,0],w=1610,raf,spin=false,dead=false,flags=[true,true,false,false,false],mode=0,last=0
 const os=()=>{let a=Math.cos(theta),b=Math.sin(theta),s=Math.sin(tilt),h=Math.cos(tilt);return [[a,b,0],[-b*s,a*s,h],[b*h,-a*h,s]]}
 function render(now){
  if(dead)return
  raf=0;if(spin)theta+=.00015*Math.min(45,now-last);last=now
  let d=Math.min(devicePixelRatio,1.8),W=Math.round(canvas.clientWidth*d),H=Math.round(canvas.clientHeight*d)
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;g.viewport(0,0,W,H)}
  g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);let ax=os()
  ;['ux','uy','uz'].forEach((u,j)=>g.uniform3fv(loc(u),ax[j]))
  g.uniform3fv(loc('center'),c);let range=w*Math.max(1,W/H/1.47)
  g.uniform2f(loc('scale'),2/range,2*W/H/range)
  for(let {k,c,b,n,count}of batches){
   if(k===1&&!flags[0]||k===3&&flags[2]||k===4&&!flags[1]||k===5&&!flags[3]||k===6&&!flags[4])continue
   g.uniform3fv(loc('color'),c);g.bindBuffer(g.ARRAY_BUFFER,b);g.vertexAttribPointer(pos,3,g.SHORT,false,0,0);g.bindBuffer(g.ARRAY_BUFFER,n);g.vertexAttribPointer(normal,3,g.BYTE,true,0,0);g.drawArrays(g.TRIANGLES,0,count)
  }
  if(spin)ask()
 }
 function ask(){if(!raf)raf=requestAnimationFrame(render)}
 function reset(i){
  mode=i;[c,theta,tilt,w]=[[[500,500,0],.46,.66,1500],[[492,508,3],-.29,.87,458],[[315,659,25],.56,.69,394],[[145,912,29],-.77,.93,338]][i]
  mark('cam',i);ask()
 }
 function sync(){each('#layers button',(button,j)=>{button.classList.toggle('sel',flags[j]);button.setAttribute('aria-pressed',flags[j])});ask()}
 bind('cam',reset);bind('layers',i=>{flags[i]=!flags[i];if(i===2&&flags[i]&&mode===0)reset(1);out('#explain',['切换外围街坊体量，观察中部公建与公园的关系。','酒红色高廊沿草场两侧延伸，校内连廊独立运行。','隐藏公建屋盖后，可看到看台、内庭和校园活动空间。','水面显示各低地达到控制标高时的范围。','深灰为光伏布置范围，关闭屋盖可继续查看内部。'][i]);sync()})
 on('#homeCam',()=>{spin=false;$('#turn').innerHTML=ic('play',15)+'自动环绕';reset(0);flags=[true,true,false,false,false];sync();out('#explain','')})
 on('#turn',()=>{spin=!spin;$('#turn').innerHTML=spin?ic('pause',15)+'停止环绕':ic('play',15)+'自动环绕';ask()})
 let pts=new Map();function dist(){let [a,b]=[...pts.values()];return b?Math.hypot(a[0]-b[0],a[1]-b[1]):0}
 canvas.onpointerdown=e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
  if(!pts.has(e.pointerId))return;let [x,y]=pts.get(e.pointerId),dx=e.clientX-x,dy=e.clientY-y,q=dist();pts.set(e.pointerId,[e.clientX,e.clientY])
  if(q)w=clamp(w*q/Math.max(2,dist()),70,2600)
  else if(e.shiftKey||e.buttons===2){let [a,b]=os();c=c.map((p,i)=>p+w/canvas.clientWidth*(b[i]*dy-a[i]*dx))}
  else{theta-=dx*.007;tilt=clamp(tilt+dy*.005,.095,1.57)}ask()
 }
 canvas.onpointerup=canvas.onpointercancel=e=>pts.delete(e.pointerId)
 canvas.oncontextmenu=e=>e.preventDefault();canvas.onwheel=e=>{e.preventDefault();w=clamp(w*Math.exp(e.deltaY*.001),70,2600);ask()}
 canvas.onkeydown=e=>{if(!e.key.includes('Arrow'))return;e.preventDefault();theta+=e.key==='ArrowLeft'?.1:e.key==='ArrowRight'?-.1:0;tilt=clamp(tilt+(e.key==='ArrowUp'?.06:e.key==='ArrowDown'?-.06:0),.095,1.57);ask()}
 let ro=new ResizeObserver(ask);ro.observe(canvas);sync();reset(0)
 return ()=>{dead=true;spin=false;ro.disconnect();cancelAnimationFrame(raf);for(let q of batches){g.deleteBuffer(q.b);g.deleteBuffer(q.n)}g.deleteProgram(program);g.getExtension('WEBGL_lose_context')?.loseContext()}
}