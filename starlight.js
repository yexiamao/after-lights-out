// Generated in memory on the viewer's device. No network assets.
function skyPixels(W,H,tier){
const sat=t=>Math.max(0,Math.min(1,t)),curve=t=>{t=sat(t);return t*t*(3-2*t)},mul=Math.imul;
function hashp(x,y){let a=(mul(x,3266489917)+mul(y,2246822519))>>>0;a=mul(a^(a>>>16),0x7feb352d);a=mul(a^(a>>>15),0x846ca68b);return ((a^(a>>>16))>>>0)/4294967296}
function no(x,y){let a=Math.floor(x),b=Math.floor(y),s=curve(x-a),t=curve(y-b);return (hashp(a,b)*(1-s)+s*hashp(a+1,b))*(1-t)+t*(hashp(a,b+1)*(1-s)+s*hashp(a+1,b+1))}
function fb(x,y,n=8,k=.62){let t=0,f=.5;for(let i=0;i<n;i++){t+=(no(x,y)-.5)*f;let a=x;x=x*1.62-y*1.32+27.37;y=a*1.32+y*1.62-91.28;f*=k}return t}
let s=3124;const rnd=()=>((s=(mul(s,1664525)+1013904223)>>>0)/4294967296);
const gauss=x=>Math.exp(-x*x);
let pic=new Uint8ClampedArray(W*H*4);
for(let i=0;i<H;i++)for(let j=0;j<W;j++){
let x=(j-W*.5)/H,y=i/H,k=4*(i*W+j);
let d=(x-.34+.76*y)*.81,r=y+.14*x,n1=fb(x*6,y*6),n=fb(x*27-13+n1*3,y*27+9),s=fb(y*114,x*114,5,.73);
let f=.48+n1*.64+n*.8+s*.38,line=d+.058*n1+.024*n;
let dust=gauss((line+.021+.02*s)/.027)*sat(.74-n*2.8+.52*s)+gauss((line-.06+.08*n)/.013)*sat(.4-1.7*n)*.82;
let mass=gauss((line+n*.09)/.088)*.64+gauss(line/.19)*.23+gauss((line+.012)/.045)*.41;
let core=gauss((r-.47)/.15),val=sat(f*1.4)**1.6*mass*(1.35+1.39*core)*sat(1.15-dust*.99);
let l=curve(y*1.31+.1),m=gauss((y-.68+.05*n1)/.226),a=(.58*core+.27+n)*.77,b=n1*.54+n*.14+.25;
let h=curve((y-.532)*3.7),u=gauss((y-.818+n1*.034)/.107)*(.84+.35*n1),v=1-.44*curve(Math.abs(x)*1.47),z=(hashp(i,j)+hashp(j,i+90)-1)*10;
let mist=y>.44?fb(x*4+44,y*92,6,.55)*gauss((y-.74)/.093):0;
pic[k]=((3+7*l+30*m+(34+62*a)*val+22*b)*(1-h)+65*h+142*u+52*mist)*v+z;
pic[k+1]=((8+31*l+53*m+(49+19*a)*val+27*b)*(1-h)+87*h+61*u+21*mist)*v+z;
pic[k+2]=((23+46*l+64*m+(70+a)*val+39*b)*(1-h)+108*h+10*u+20*mist)*v+z;
pic[k+3]=255
}
const dens=H/1800;
for(let j=0;j<314000*dens;j++){
let x=rnd()*2-1,y=rnd()*.87,d=(x-.34+.76*y)*.81;
if(j>63600*dens){d=.122*(rnd()+rnd()+rnd()+rnd()-2);x=.34-.76*y+d;x+=.05*fb(x*4,y*4)}
let light=rnd()**8,m=(.28+light*1.3)*(.5+gauss(d/.14))*(1-curve((y-.39)*2.53));
let a=rnd(),R=a>.84?255:a>.42?179:244,G=a>.84?211:a>.42?210:247,B=a>.84?158:255;
let k=(rnd()<.003&&j<60500*dens)?(1.7+rnd()*1.7)*dens:j>64500*dens?.26+rnd()*.27:.23+.56*light;
let u=x*H+.5*W,v=y*H,rad=k>1?Math.floor(k*17):3;
for(let b=Math.max(0,Math.floor(v-rad));b<=Math.min(H-1,Math.floor(v+rad));b++)
for(let c=Math.max(0,Math.floor(u-rad));c<=Math.min(W-1,Math.floor(u+rad));c++){
let D=Math.sqrt((u-c)**2+(v-b)**2)/k;
let z=(k>1?gauss(D)*2+.36*Math.exp(-D*.26)+.16*gauss((c-u)/.53)*Math.exp(-.3*D)+.16*gauss((b-v)/.53)*Math.exp(-.3*D):gauss(D)*.69)*m;
let k0=4*(b*W+c);pic[k0]+=R*z;pic[k0+1]+=G*z;pic[k0+2]+=B*z;
}}
return pic
}
let skySeed=0,skyLayer=null,roof=null,roofsize='',worker=null;
function bake(){
 const id=++skySeed,h=Math.round(Math.min(1750,Math.max(1100,H*2),Math.sqrt(2500000/(W/H+.15)))),w=Math.round((W/H+.15)*h);
 function show(data){
 if(skySeed!==id)return;let l=document.createElement('canvas');l.width=w;l.height=h;
 l.getContext('2d').putImageData(new ImageData(data,w,h),0,0);skyLayer=l;skyArrived=performance.now()
 }
 const slow=()=>show(skyPixels(Math.round(w),h));
 if(worker)worker.terminate();
 try{
 let url=URL.createObjectURL(new Blob(['const skyPixels='+skyPixels.toString()+';onmessage=e=>{let a=skyPixels(...e.data);postMessage(a,[a.buffer])}'],{type:'text/javascript'}));
 worker=new Worker(url);URL.revokeObjectURL(url);
 worker.onmessage=e=>{show(e.data);worker.terminate()};worker.onerror=()=>{if(id===skySeed)slow()};worker.postMessage([w,h])
 }catch{setTimeout(slow,20)}
}
function makeRoof(w,h){
 const c=document.createElement('canvas'),g=c.getContext('2d'),r=rng(9083);
 c.width=Math.ceil(w*dpr);c.height=Math.ceil(h*dpr);g.scale(dpr,dpr);
 const box=(x,y,a,b,k)=>{g.fillStyle=k;g.fillRect(x,y,a,b)};
 function stroke(x,y,u,v,k,t=1){g.strokeStyle=k;g.lineWidth=t;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 const ink='#040711';windowLights=[];
 function glow(x,y,d,k){let a=g.createRadialGradient(x,y,0,x,y,d);a.addColorStop(0,k);a.addColorStop(1,'#f4892500');g.fillStyle=a;g.fillRect(x-d,y-d,d*2,d*2)}
 function block(x,y,b,step,k,lit){
  box(x,y,b,h-y,k);box(x-1,y-1,b+2,1.6,k);box(x+b*.18,y-step*.45,b*.23,step*.5,k);
  for(let i=0;i<4;i++)box(x+r()*b,y-2-r()*3,1+r()*3,6,k);
  for(let a=x+step*.21;a<x+b-step*.55;a+=step*.85){
   for(let f=y+step*.36;f<h;f+=step){
    let on=r()<lit;
    if(step>14&&f<h*.857){let val=on?r():0;windowLights.push({x:a+step*.24,y:f+step*.25,size:step,lit:on,c:val<.74?'#ffbb66':'#9ab7ce',fade:-40,wall:k});on=false}
    box(a,f,step*.48,step*.5,on?(r()<.74?'#fbbe73':'#98bbc9'):'#03061144');
    if(on){
     box(a,f,step*.48,step*.09,'#4e2518ab');box(a+step*.23,f,.9,step*.5,k);
     box(a,f+step*.33,step*.48,.8,k);
     if(step>14){box(a+step*.33,f,step*.16,step*.5,'#a96d4bb5');box(a+step*.56,f+4,4,3,'#232534')}
     glow(a+step*.22,f+step*.2,step*.99,'#ffac422c')
    }
   }
  }
 }
 for(let i=0;i<3;i++){
 let x=-25;while(x<w){let b=11+r()*39;block(x,h*(.805+i*.023-r()*.035),b,5+i*2,['#565669','#32394f','#191f34'][i],.07);x+=b-1}
 }
 let L=w*.31,R=w*.71,Y=h*.72,U=h*.68;
 block(-6,Y,L+6,22,'#0d1324',.093);block(R,U,w-R+6,23,'#090d19',.061);
 for(let a of [L-3,R+6]){let t=a<L?Y:U;box(a,t,2,h-t,'#050812');box(a-2,t,1,h-t,'#26304a')}
 // Rooftop rails, television aerials and a water tank
 for(let i=0;i<7;i++)stroke(R+i*11,U,R+i*11,U-9,ink,.87);
 stroke(R,U-9,R+66,U-9,ink,1);
 let p=R+(w-R)*.49;
 for(let a of [-11,11]){stroke(p+a,U,p+a,U-26,ink,2);stroke(p+a,U-3,p-a,U-20,ink,.84)}
 box(p-15,U-37,30,18,ink);box(p-16,U-38,32,2,ink);box(p-16,U-22,32,2,ink);
 for(let j=0;j<4;j++)box(p-15,U-34+3*j,29,.54,'#151e2c');
 stroke(L*.37,Y,L*.37,Y-42,ink,1.2);stroke(L*.37-15,Y-34,L*.37+12,Y-39,ink,.85);
 for(let i=-2;i<=2;i++)stroke(L*.37+i*5-2,Y-41-i,L*.37+i*5+2,Y-31-i,ink,.82);
 for(let i=0;i<3;i++){
 g.beginPath();g.moveTo(L*.37,Y-18+i*3);g.quadraticCurveTo(w*.48,h*(.83+i*.017),p+8,U-21+i*2);g.strokeStyle=ink;g.lineWidth=i===0?1:.53;g.stroke()
 }
 // Silhouetted foliage
 function tree(a,b,l,th,n){
 let X=a+l*Math.cos(th),Z=b+l*Math.sin(th);stroke(a,b,X,Z,ink,n*.66);
 if(n>1){for(let j=0;j<3;j++)tree(X,Z,l*(.59+r()*.21),th+(j-1)*.47+r()*.48-.24,n-1)}
 else for(let i=0;i<10;i++){g.beginPath();g.ellipse(X+(r()-.5)*16,Z+(r()-.5)*12,1+r()*2,1+r()*2,r()*4,0,7);g.fillStyle='#030710e8';g.fill()}
 }
 tree(-7,h*.94,h*.068,-1.34,5);tree(w,h*.96,h*.087,-1.98,5);
 box(0,h*.877,w,h*.13,'#03050e');
 return c
}
function campus(){
 const a=skyLayer;
 if(a){
 const scale=Math.max(W/a.width,H/a.height)*1.025,sw=a.width*scale,sh=a.height*scale;
 ctx.save();ctx.globalAlpha=ease((performance.now()-skyArrived)/930);ctx.drawImage(a,(W-sw)*(.5-.29*x+.13*Math.sin(clock*.055)),(H-sh)*(.5-.26*y),sw,sh);ctx.restore()
 }
 const mx=W*.265,my=H*.236,r=Math.min(W,H)*.043;
 ctx.save();ctx.globalCompositeOperation='lighter';
 light(mx,my,5.7*r,'#f0cf99',.119);light(mx,my,2.5*r,'#f0cf99',.15);
 ctx.restore();ctx.save();ctx.translate(mx,my);ctx.rotate(-.71);
 ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fillStyle='#121e3355';ctx.fill();
 ctx.beginPath();ctx.arc(0,0,r,.45,Math.PI+.28);ctx.bezierCurveTo(-.94*r,.75*r,.53*r,1.05*r,r*Math.cos(.45),r*Math.sin(.45));ctx.fillStyle='#ffedc3';ctx.shadowColor='#ffce8c';ctx.shadowBlur=7;ctx.fill();ctx.restore()
}
function rooftops(){
 if(!roof||roofsize!==W+'x'+H){roof=makeRoof(W,H);roofsize=W+'x'+H}
 ctx.save();ctx.globalCompositeOperation='source-over';ctx.drawImage(roof,0,0,W,H);
 for(let v of windowLights){
 const f=ease((real-v.fade)*4),brightness=v.lit?f:1-f;
 if(brightness<.02)continue;
 let {x,y,size,c}=v;ctx.globalAlpha=brightness*.92;
 ctx.fillStyle=c;ctx.fillRect(x-5,y-5,10,10);
 ctx.fillStyle='#492f29ad';ctx.fillRect(x-5,y-5,10,1.7);ctx.fillRect(x+2,y-5,3,10);
 ctx.fillStyle=v.wall;ctx.fillRect(x-.3,y-5,.8,10);ctx.fillRect(x-5,y+1,10,.85);
 ctx.globalCompositeOperation='lighter';light(x,y,24,c,.21);ctx.globalCompositeOperation='source-over'
 }
 ctx.restore();frontDetails()
}
