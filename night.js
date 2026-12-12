"use strict";
const $=s=>document.querySelector(s),main=$('main'),screenCanvas=$('#sky'),ctx=screenCanvas.getContext('2d'),tabs=[...document.querySelectorAll('.tab')],hint=$('#hint'),msg=$('#msg'),sound=$('#sound');
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=x=>clamp(x)**2*(3-2*clamp(x));
let reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W,H,S,dpr,mode=0,x=0,y=0,tx=0,ty=0,move=null,jump=null,renderGL=null,quality=1,clock=0,real=0,clean=false,infoTimer,hideTimer;
function info(str){msg.textContent=str;msg.style.opacity=1;clearTimeout(infoTimer);infoTimer=setTimeout(()=>msg.style.opacity=0,2350)}
function toggle(){
 clean=!clean;main.classList.toggle('clean',clean);
 for(const el of [document.querySelector('header'),document.querySelector('footer')])el.inert=clean;
 if(clean)info('双击画面，唤回按钮');else msg.style.opacity=0;
}
$('#full').onclick=toggle;
function resize(){
 W=main.clientWidth;H=main.clientHeight;S=Math.min(W,H);
 dpr=Math.min(window.devicePixelRatio||1,2,Math.sqrt(2450000/(W*H)));
 screenCanvas.width=W*dpr;screenCanvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
}
resize();bake();let delay;window.addEventListener('resize',()=>{resize();clearTimeout(delay);delay=setTimeout(bake,220)});
function tick(){let d=new Date();$('time').textContent=[d.getHours(),d.getMinutes()].map(a=>String(a).padStart(2,'0')).join(':')}tick();setInterval(tick,5000);
function init(){
 try{renderGL=createSpace()}catch(e){console.warn(e);renderGL=null}
 bg.style.display=renderGL&&mode?'block':'none';
}
init();
bg.addEventListener('webglcontextlost',e=>{e.preventDefault();renderGL=null;bg.style.display='none';});
bg.addEventListener('webglcontextrestored',init);
let ac,bus,echo,enabled=false,bar=0,nextBar=0,prevNote=0;
function bell(f,duration,level,attack=.009,delay=0,shift=1){
 if(!enabled||!ac)return;
 const start=ac.currentTime+delay;
 const o=ac.createOscillator(),g=ac.createGain();
 o.frequency.setValueAtTime(f,start);o.frequency.exponentialRampToValueAtTime(f*shift,start+duration);
 g.gain.setValueAtTime(.00001,start);g.gain.exponentialRampToValueAtTime(level,start+attack);g.gain.exponentialRampToValueAtTime(.00001,start+duration);
 o.connect(g);g.connect(bus);g.connect(echo);o.start(start);o.stop(start+duration+.1)
}
const scales=[[293.66,369.99,440,554.37,659.26,739.99,880],[261.63,329.63,392,493.88,587.33,783.99,987.77],[220,277.18,329.63,415.3,493.88,659.26,830.6]];
function chime(v){let f=scales[mode][Math.floor(clamp(v,0,.999)*7)];bell(f,3,.073);bell(f*2.002,1.55,.018,.007,.025);bell(f*1.5,2,.022,.17,.22)}
function music(){
 if(!enabled||ac.currentTime<nextBar)return;
 let r=scales[mode][[0,2,1,3,2,1][bar%6]]/4;
 if(r>115)r/=2;
 for(let i of [1,1.502,2,3,4.009])bell(r*i,12,.048,2.23,.04*i);
 bell(scales[mode][(bar*3)%7],5,.024,.06,1.22);
 nextBar=ac.currentTime+4.3;bar++;
}
sound.onclick=async()=>{
 try{
 if(!ac){
 ac=new(window.AudioContext||window.webkitAudioContext)();
 bus=ac.createGain();bus.gain.value=0;bus.connect(ac.destination);
 echo=ac.createDelay();echo.delayTime.value=.43;const wet=ac.createGain();wet.gain.value=.34;echo.connect(wet);wet.connect(bus);wet.connect(echo)}
 await ac.resume();enabled=!enabled;bus.gain.setTargetAtTime(enabled?.55:0,ac.currentTime,.07);
 sound.setAttribute('aria-pressed',String(enabled));sound.setAttribute('aria-label',enabled?'关闭音乐':'开启音乐');
 if(enabled){nextBar=0;chime(.33);music()}info(enabled?'星音已开启':'已静音')
 }catch{info('当前浏览器无法播放声音')}
};
document.addEventListener('visibilitychange',()=>{if(ac&&enabled)(document.hidden?ac.suspend():ac.resume()).catch(()=>{})});
const random=rng(311),pts=Array.from({length:620},()=>[random(),random(),random(),random()]),particles=[],shots=[],lines=[];
function circle(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,Math.max(.01,r),0,TAU);ctx.fill()}
function light(x,y,r,c,opacity=1,aspect=1){
 if(r<.1||opacity<=0)return;ctx.save();ctx.translate(x,y);ctx.scale(1,aspect);ctx.globalAlpha*=clamp(opacity);const g=ctx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,c);g.addColorStop(.17,c+'8f');g.addColorStop(.52,c+'2c');g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.fillRect(-r,-r,2*r,2*r);ctx.restore()
}
function ray(x,y,u,v,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}
function gleam(a,b,r,c){
 light(a,b,r*3.5,c,.69);ctx.beginPath();ctx.moveTo(a,b-r*1.6);ctx.quadraticCurveTo(a+.6,b-.6,a+r,b);ctx.quadraticCurveTo(a+.6,b+.6,a,b+r*1.6);ctx.quadraticCurveTo(a-.6,b+.6,a-r,b);ctx.quadraticCurveTo(a-.6,b-.6,a,b-r*1.6);ctx.fillStyle='#fff';ctx.fill()
}
function burst(a,b,count){
 for(let i=0;i<count;i++){let ang=TAU*Math.random(),v=(16+Math.random()*106)*(count>10?1:.41);
 particles.push({x:a,y:b,u:v*Math.cos(ang),v:v*Math.sin(ang),start:real,life:.46+Math.random()*1.28,c:Math.random()<.52?'#ffcd84':'#99cbff'})}
 if(particles.length>310)particles.splice(0,particles.length-310)
}
function shoot(a,b,auto=false){
 const dir=a>W*.6?-1:1;
 shots.push({x:a,y:b,dx:dir*S*(auto?.44:.61),dy:-S*(auto?.25:.42),start:real,d:auto?1.36:.74,auto});
 if(!auto){chime(a/W);burst(a,b,16)}
}
let swirl,rim,far;
function makeCloud(kind){
 let p=document.createElement('canvas'),g=p.getContext('2d'),rnd=rng(923);
 let N=p.width=p.height=kind===1?1440:1080;
 const bell=()=>rnd()+rnd()+rnd()-1.5;
 const paint=(a,b,size,color)=>{let z=g.createRadialGradient(a,b,0,a,b,size);z.addColorStop(0,color);z.addColorStop(1,'#00000000');g.fillStyle=z;g.fillRect(a-size,b-size,size*2,size*2)};
 g.translate(N/2,N/2);g.globalCompositeOperation='lighter';
 if(kind===0){
 for(let i=0;i<11000;i++){
 let a=rnd()*N-N/2,b=rnd()*N-N/2;
 if(i<160){paint(a,b,18+rnd()*132,i%2?'#3927800a':'#3269d60a');paint(a,b,5,'#89baff60')}
 g.fillStyle=i%5===0?'#f6c6a860':'#cfdcff77';g.fillRect(a,b,rnd()*1.5,rnd()*1.5)
 }
 }else if(kind===1){
 for(let i=0;i<108000;i++){
 const r=24+Math.pow(rnd(),1.21)*655;
 const ang=(i%2)*Math.PI+3.73*Math.log(1+r/96)+bell()*(.36+.74*rnd())+(rnd()<.15?Math.PI*rnd():0);
 let a=Math.cos(ang)*r,b=Math.sin(ang)*r;
 g.globalAlpha=(1-ease((r-380)/275))*clamp((r+22)/148);
 if(i<4300)paint(a,b,13+rnd()*75,i%3?'#3a68e910':'#c140920e');
 let d=Math.pow(rnd(),6);
 if(d>.975)paint(a,b,3+d*9,i%3?'#7ec4ff6a':'#ffc07d81');
 g.fillStyle=i%3?'#859fff87':'#ffcdf575';
 g.fillRect(a,b,.45+1.73*d,.45+1.73*d)
 }
 g.globalAlpha=1;
 paint(0,0,286,'#ff8e4960');paint(0,0,166,'#ff9058aa');paint(0,0,86,'#ffedc9ff')
 }else{
 let ar=g.createImageData(N,N),data=ar.data;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
 const X=(i-N/2)/N,Y=(j-N/2)/N,r=Math.hypot(X,Y),theta=Math.atan2(Y,X),v=Y-.026*Math.exp(-X*X*50),l=Math.hypot(X,v*7.6);
 const heat=(d,angle)=>.88+.18*Math.sin(d*356+angle*2+Math.sin(d*98))+.12*Math.cos(d*676+angle*7)+.13*Math.sin(d*1108+.66*Math.sin(d*628)+angle*3)+rnd()*.16;
 const halo=.15*Math.exp(-Math.abs(Y)*14-Math.abs(X)*5)+.23*Math.exp(-Math.abs(r-.135)*30);
 const band=(r-.137)*1.6;
 const ring=(.55-.29*Math.cos(theta))*Math.exp(-Math.max(0,band)*24)*heat(r*2.5,theta)*1.75;
 const disk=1.51*heat(l*.84,Math.atan2(v*7.6,X))*Math.exp(-Math.max(0,l-.149)*9.2)*ease((l-.102)/.063)*(.34+.64*ease((v+.012)/.02))*(1-.41*Math.tanh(X*8));
 let c=(halo+ring)*ease((r-.124)/.016)+.93*Math.exp(-Math.abs(r-.128)*512)+disk+.33*Math.exp(-Math.abs(v)*86-Math.abs(X)*6)+.73*Math.exp(-Math.abs(v)*825-Math.abs(X)*5);
 let k=(j*N+i)*4;c*=1-ease((r-.33)/.17);
 data[k]=c*350;data[k+1]=Math.pow(c,1.35)*159;data[k+2]=Math.pow(c,1.85)*66;data[k+3]=255
 }
 g.putImageData(ar,0,0)
 }
 return p
}
function fallback(){
 if(!mode)return;
 ctx.save();ctx.globalCompositeOperation='source-over';ctx.fillStyle='#020310';ctx.fillRect(0,0,W,H);
 ctx.translate(W/2,H*.46);
 ctx.globalCompositeOperation='lighter';
 far=far||makeCloud(0);
 let side=Math.hypot(W,H)*1.1;
 ctx.save();ctx.rotate(.018*clock+x*.04);ctx.drawImage(far,-side/2,-side/2,side,side);ctx.restore();
 let z=S*zoom*(1+.66*(jump?Math.sin(Math.PI*clamp((real-jump.s)/1.78))**3:0));
 if(mode===1){
 swirl=swirl||makeCloud(1);
 ctx.rotate(-.53-x*.27);
 let tilt=clamp(.48+y*.63,.15,1);
 ctx.save();ctx.scale(1,tilt);ctx.rotate(.095*clock+x*3.1);
 let d=z*1.44;
 ctx.globalAlpha=.88;ctx.drawImage(swirl,-d/2,-d/2,d,d);
 ctx.restore();light(0,0,z*.23,'#fccab4',.45,.52);light(0,0,z*.08,'#fff6d7',.49,.67);light(0,0,z*.29,'#c4c9ff',.63,.014);
 for(let j=0;j<560;j++){
 let [a,b,c,d]=pts[j],r=z*a*.61,t=.095*clock+x*3.1+Math.log(a*6.8+1)*3.73+(j%2)*Math.PI+(b-.5);
 circle(r*Math.cos(t),r*Math.sin(t)*tilt+(c-.5)*z*.09,.28+d*.67,d>.76?'#f2acffac':'#69b5ff99')
 }
 }else{
 rim=rim||makeCloud(2);
 ctx.rotate(-.21-x*.56);ctx.scale(1,1+y*.22);
 let d=z*1.56;
 ctx.globalCompositeOperation='source-over';circle(0,0,z*.195,'#010108');
 ctx.globalCompositeOperation='lighter';
 ctx.drawImage(rim,-d/2,-d/2,d,d);
 light(0,z*.034,z*.54,'#e95419',.31,.085);
 for(let j=0;j<180;j++){
 const [a,b,c,f]=pts[j],t=a*TAU-clock*(.3+c*.6),r=z*(.22+b*.26),v=Math.cos(t)*r;
 const q=Math.sin(t)*r*.122+.035*z*Math.exp(-v*v*20/(z*z));
 if(q>0||Math.abs(v)>z*.21)light(v,q,f*8+2,'#ffc372',.36*(1-b),.32)
 }
 }
 ctx.restore()
}
function switchScene(n){
 zoom=targetZoom=1;velocity=0;pinch=null;touches.clear();moonTime=catTime=-30;clearTimeout(hideTimer);guide.idx=-1;menuTime=real;hint.style.opacity='';
 mode=n;main.dataset.scene=mode;tabs.forEach((el,i)=>el.setAttribute('aria-pressed',i===n?'true':'false'));x=tx=y=ty=0;
 hint.innerHTML=['划出星座','拖动旋转银河','滑动倾斜光环'][mode]+'<b>✦</b>长按穿越';
 bg.style.display=renderGL&&mode?'block':'none';
 nextBar=0;chime(.57);shots.length=lines.length=particles.length=0;
}
function travel(n){
 if(jump)return;
 if(n===mode){targetZoom=1;velocity=tx=ty=0;shoot(W*.53,H*.4);return}
 jump={s:real,n,done:false};main.classList.add('warp');
 bell(88,2.6,.16,.54,0,4);bell(440,2.6,.042,.77,0,.26);
}
tabs.forEach((el,i)=>el.onclick=()=>travel(i));
let pinch=null,zoom=1,targetZoom=1,velocity=0,gestureTime=-1,menuTime=0;
const touches=new Map();
const fingers=()=>{let [a,b]=[...touches.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
function guide(){
 if(real-menuTime<7)return;
 menuTime=real;
 const text=mode===0?['点亮一扇窗','试着碰一下月亮','摸摸屋顶的小猫','划出星座']:mode===1?['双指缩放','拖动旋转银河']:['双指缩放','滑动倾斜光环'];
 if(jump)return;
 let n=guide.idx=(guide.idx??-1)+1;
 hint.style.opacity='0';clearTimeout(hideTimer);hideTimer=setTimeout(()=>{hint.innerHTML=text[n%text.length]+'<b>·</b>长按穿越';hint.style.opacity=''},800)
}
let previous={t:-2,x:0,y:0},timer;
function down(e){
 if(jump||e.button!==0)return;
 touches.set(e.pointerId,[e.clientX,e.clientY]);
 if(mode&&touches.size===2){
  screenCanvas.setPointerCapture(e.pointerId);
  clearTimeout(timer);move=null;velocity=0;
  pinch={r:Math.max(1,fingers()),z:targetZoom};return
 }
 if(move||pinch)return;
 velocity=0;
 screenCanvas.setPointerCapture(e.pointerId);
 let a=e.clientX,b=e.clientY;
 move={id:e.pointerId,a,b,x:a,y:b,tx,ty,t:real,drag:false,held:false,line:null};
 timer=setTimeout(()=>{if(move&&!move.drag){move.held=true;travel((mode+1)%3)}},880)
}
function drag(e){
 if(touches.has(e.pointerId))touches.set(e.pointerId,[e.clientX,e.clientY]);
 if(pinch&&touches.size===2){
   targetZoom=clamp(pinch.z*fingers()/pinch.r,.6,mode===1?3:2);return
 }
 if(!move||move.id!==e.pointerId||move.held||jump)return;
 let a=e.clientX,b=e.clientY,dx=a-move.a,dy=b-move.b;
 if(!move.drag&&Math.hypot(dx,dy)<8)return;
 if(!move.drag){clearTimeout(timer);move.drag=true;move.line={t:real,p:[[move.a,move.b]]};if(!mode)lines.push(move.line)}
 if(mode===1&&move.prev!==undefined){
 let elapsed=Math.max(.012,(e.timeStamp-move.prev)/1000);
 let v=clamp((a-move.last)/S/elapsed,-1.4,1.4);
 velocity=velocity*.53+v*.47;
 }
 move.prev=e.timeStamp;move.last=a;
 tx=mode===1?move.tx+dx/S:clamp(move.tx-dx*3/S,-1,1);
 ty=clamp(move.ty+(mode===0?-2:1.65)*dy/S,-.87,.87);
 if(Math.hypot(a-move.x,b-move.y)>S*.065){
 move.line.p.push([a,b]);move.line.t=real;if(move.line.p.length>40)move.line.p.shift();
 move.x=a;move.y=b;burst(a,b,mode?2:5);if(real-prevNote>.17){chime(1-b/H);prevNote=real}
 }
}
function up(e){
 touches.delete(e.pointerId);
 if(pinch){if(touches.size<2)pinch=null;return}

 if(!move||move.id!==e.pointerId)return;
 clearTimeout(timer);
 if(!move.held&&!jump&&e.type==='pointerup'){
 if(mode===1&&e.timeStamp-move.prev>120)velocity=0;
 if(!move.drag){
 const a=e.clientX,b=e.clientY;
 if(real-previous.t<.34&&Math.hypot(previous.x-a,previous.y-b)<38){toggle();previous.t=-2}
 else if(!rooftopTap(a,b)){shoot(a,b);previous={t:real,x:a,y:b}}
 }else if(mode===0)tx=ty=0;
 }
 move=null
}
screenCanvas.onpointerdown=down;screenCanvas.onpointermove=drag;screenCanvas.onpointerup=screenCanvas.onpointercancel=screenCanvas.onlostpointercapture=up;
screenCanvas.oncontextmenu=e=>e.preventDefault();
screenCanvas.onwheel=e=>{if(mode&&!jump){e.preventDefault();targetZoom=clamp(targetZoom*Math.exp(-e.deltaY*.0016),.6,mode===1?3:2)}};
window.addEventListener('blur',()=>{move=pinch=null;touches.clear();velocity=0;clearTimeout(timer)})
window.onkeydown=e=>{if(e.key==='Escape'&&clean)toggle();if(e.key==='ArrowRight')travel((mode+1)%3);if(e.key==='ArrowLeft')travel((mode+2)%3)};
let last=0,meteor=.72,frame=0,avg=16;
function loop(now){
 requestAnimationFrame(loop);
 if(document.hidden)return;
 const elapsed=(now-last)||16;
 if(elapsed<(reduce&&!jump&&!move?33:13))return;
 const dt=Math.min(.14,elapsed/1000);last=now;real+=dt;clock+=dt*(reduce?.17:1);
 if(++frame>20&&renderGL){avg=avg*.95+Math.min(100,elapsed)*.05;if(avg>40&&quality>.61){quality-=.1;avg=23}}
 music();
 guide();
 if(!move&&mode===1){tx+=velocity*dt;velocity*=Math.exp(-dt*3.5)}
 zoom+=(targetZoom-zoom)*(1-Math.exp(-dt*11));
 x+=(tx-x)*(1-Math.exp(-dt*10));y+=(ty-y)*(1-Math.exp(-dt*10));
 let u=jump?clamp((real-jump.s)/(reduce?.55:1.78)):0;
 if(jump&&u>=.5&&!jump.done){switchScene(jump.n);jump.done=true}
 let surge=Math.sin(Math.PI*u)**3;
 if(renderGL&&mode)renderGL(W,H,x,y,clock,(zoom-1)*1.25+(reduce?0:surge*1.9),mode,quality);
 ctx.clearRect(0,0,W,H);ctx.save();
 if(!mode)campus();else if(!renderGL)fallback();
 ctx.globalCompositeOperation='lighter';
 const color=['#a1cbff','#d8baff','#ffb273'][mode];
 for(let i=0;i<360;i++){
 const [a,b,c,d]=pts[i];
 let px=(a*W+Math.sin(x)*24*d+W)%W,py=(b*H+y*13*d+H)%H;
 if(mode===0&&py>H*.61)continue;

 if(mode===2&&Math.hypot(px-W*.5,py-H*.46)<S*.2*zoom)continue;
 ctx.globalAlpha=(.5+.49*Math.sin(clock*(.66+d*2)+a*63))*(.26+c*.69);
 if(i%53===0)gleam(px,py,1.1+d*1.6,color);else circle(px,py,.25+.71*c,'#c4e2ff');
 }
 if(mode===0){
 for(let i=0;i<13;i++){
 let [a,b,c,d]=pts[i],k=(clock*(.05+.12*d)+b)%1;
 let px=a*W+15*Math.sin(clock*.6+44*b),py=H*(.84-.155*k);
 ctx.globalAlpha=Math.sin(k*Math.PI)*(.5+.48*Math.sin(clock*1.9+32*c));
 light(px,py,5+8*c,'#ff8b41',.77);circle(px,py,.45+1.08*c,'#ffe5ab')
 }
 }
 ctx.globalAlpha=1;
 if(!mode){showers();catSky(real-catTime);nightFlight();rooftops()}
 if(real>meteor&&!jump&&!reduce){meteor=real+4+Math.random()*3;shoot(W*(.15+.7*Math.random()),H*(.21+.32*Math.random()),true)}
 for(let i=shots.length-1;i>=0;i--){
 const a=shots[i],f=(real-a.start)/a.d;
 if(f>1){if(!a.auto)burst(a.x,a.y,40);shots.splice(i,1);continue}
 const t=(1-f)**1.23,px=a.x+a.dx*t,py=a.y+a.dy*t,end=t+.54*(1-t*.4);
 const ex=a.x+a.dx*end,ey=a.y+a.dy*end;
 let g=ctx.createLinearGradient(px,py,ex,ey);g.addColorStop(0,'#fffde6');g.addColorStop(.15,color+'ce');g.addColorStop(1,color+'00');
 ctx.globalAlpha=Math.min(1,f*5)*(a.auto?1-f*f:1)*(a.shower?.83:1);
 ray(px,py,ex,ey,g,a.shower?.86:1.35);
 if(!a.auto||a.shower){
  const bright=ctx.globalAlpha;
  for(let j=0;j<22;j++){
    let [z,o,m,n]=pts[24+j],p=(real*1.9+z)%1;
    ctx.globalAlpha=bright*(1-p)*.85;
    circle(px+(ex-px)*p*.51+(m-.5)*p*19,py+(ey-py)*p*.51+(n-.5)*p*17,.25+o*.79,'#ffeece')
  }
  ctx.globalAlpha=bright
 }ctx.globalAlpha*=.16;ray(px,py,ex,ey,g,5);ctx.globalAlpha*=5;gleam(px,py,a.auto?3.5:5,'#ffd8a8');
 }
 for(let i=lines.length-1;i>=0;i--){
 const line=lines[i];let alpha=1-ease((real-line.t-1.2)/2);
 if(!alpha){lines.splice(i,1);continue}
 ctx.globalAlpha=alpha;let prev;
 for(const pt of line.p){if(prev)ray(...prev,...pt,'#ccedff9f',.85);gleam(...pt,3.45,color);prev=pt}
 }
 for(let i=particles.length-1;i>=0;i--){
 let p=particles[i],t=real-p.start;if(t>p.life){particles.splice(i,1);continue}
 let k=1-t/p.life;ctx.globalAlpha=k;
 let a=p.x+p.u*t/(1+.82*t),b=p.y+p.v*t/(1+.82*t)+t*t*10;
 circle(a,b,1.5*k,p.c);light(a,b,6,p.c,.75)
 }
 ctx.globalAlpha=1;
 if(move&&!move.drag&&!move.held&&!jump){
 let h=clamp((real-move.t)/.88);
 if(h>.14){ctx.beginPath();ctx.arc(move.a,move.b,35,-Math.PI/2,h*TAU-Math.PI/2);ctx.strokeStyle='#fff';ctx.lineWidth=2.2;ctx.stroke();light(move.a,move.b,h*82,color,.65)}
 }
 if(jump){
 const mx=W/2,my=H*.46;
 if(!reduce)for(const [a,b,c,d] of pts){
 let angle=a*TAU,r=(b+u*(1+c)*1.45)%1;
 let f=r*r*Math.hypot(W,H)*.76,l=f*(1-surge*(.19+.72*d));
 let X=Math.cos(angle),Y=Math.sin(angle);ctx.globalAlpha=surge*(.15+.76*c);
 ray(mx+X*l,my+Y*l,mx+X*f,my+Y*f,d>.8?'#ffde98':color,.45+1.18*d)
 }
 ctx.globalAlpha=1;light(mx,my,Math.hypot(W,H)*.83*surge,color,surge*.69);
 ctx.globalCompositeOperation='source-over';ctx.fillStyle='#070c22';ctx.globalAlpha=1-ease(Math.abs(u-.5)/.14);ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
 light(mx,my,(.5-Math.abs(.5-u))*S*.8,color,Math.pow(surge,15));light(mx,my,S*.72,'#fffdf4',Math.pow(surge,32),.019);
 if(u===1){jump=null;main.classList.remove('warp')}
 }
 ctx.restore()
}
requestAnimationFrame(loop);
