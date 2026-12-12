'use strict';
let moonTime=-30,catTime=-30,lastDrop=-1,moonDrops=0,windowLights=[],skyArrived=-1;
function rooftopTap(a,b){
 if(mode)return false;
 if(Math.hypot(a-W*.265,b-H*.236)<Math.max(34,S*.07)){
   moonTime=real;lastDrop=real-.2;moonDrops=0;
   for(let i=0;i<7;i++)bell(scales[0][i],5,.048,.04,.12*i);
   return true;
 }
 if(Math.hypot(a-W*.31+18,b-H*.72+13)<31){
   catTime=real;
   for(const [i,n] of [0,2,4,5,3].entries())bell(scales[0][n],3.2,.064,.04,.33*i);
   return true
 }
 let win=windowLights.find(v=>Math.abs(a-v.x)<10&&Math.abs(b-v.y)<11);
 if(win){win.lit=!win.lit;win.fade=real;bell(win.lit?587.33:392,.72,.048);return true}
 return false
}
const catOutline=[
 [.25,.37],[.246,.26],[.343,.32],[.416,.307],[.5,.255],[.49,.38],[.53,.43],[.48,.5],[.516,.568],[.534,.66],[.515,.742],[.36,.75],[.314,.725],[.283,.638],[.285,.555],[.302,.49],[.246,.45],[.25,.37]
];
const catPaths=[catOutline,[[.36,.75],[.437,.75],[.425,.626]],[[.515,.742],[.61,.72],[.708,.65],[.727,.55],[.686,.47],[.615,.46],[.597,.52],[.638,.544]],[[.319,.39],[.339,.397]],[[.413,.397],[.435,.385]],[[.37,.434],[.377,.436]]];
function catSky(t){
 if(t<0||t>13)return;
 ctx.save();ctx.globalCompositeOperation='lighter';
 const ox=W*.5,oy=H*.424,fade=1-ease((t-9)/4);
 ctx.globalCompositeOperation='source-over';
 const shade=ctx.createRadialGradient(ox,oy,0,ox,oy,S*.54);
 shade.addColorStop(0,'#040b25bd');shade.addColorStop(.57,'#070e237e');shade.addColorStop(1,'#080f2300');
 ctx.globalAlpha=ease(t/1.28)*fade;ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
 ctx.globalCompositeOperation='lighter';
 ctx.translate(ox,oy);ctx.scale(S,S);ctx.translate(-.487,-.5);
 let j=0;for(let path of catPaths){
  let last;
  for(let [a,b] of path){
   let progress=ease((t-.079*j)/.35);j++;
   if(!progress)break;
   if(path===catPaths[2])a+=.012*Math.sin(t*1.21+b*11);
   ctx.globalAlpha=progress*fade;
   let A=(last?.[0]??a),B=(last?.[1]??b);
   if(last)ray(A,B,A+(a-A)*progress,B+(b-B)*progress,'#ffe8b9c4',1/S);
   ctx.save();ctx.translate(a,b);ctx.scale(1/S,1/S);
   gleam(0,0,2.75+1.26*Math.sin(j*17+clock*2),'#ffd181');ctx.restore();
   last=[a,b]
  }
 }
 ctx.restore()
}
function showers(){
 let t=real-moonTime;
 if(t<0||t>7)return;
 ctx.save();ctx.globalCompositeOperation='lighter';
 light(W*.265,H*.236,S*(.16+.72*ease(t*.54)),'#ffdc96',.34*(1-ease(t/2.3)));
 if(real-lastDrop>.13&&moonDrops<35){
   const [u,v,c,d]=pts[moonDrops+87];moonDrops++;lastDrop=real;
   shots.push({x:(u*1.32-.22)*W,y:(.12+v*.56)*H,dx:S*(.32+.26*c),dy:-S*(.34+.25*d),start:real,d:.75+.68*c,auto:true,shower:true});
   if(moonDrops%5===0)bell(scales[0][Math.floor(c*7)]*2,3,.012)
 }
 ctx.restore()
}
function frontDetails(){
 ctx.save();ctx.globalCompositeOperation='source-over';
 const a=W*.31-18,b=H*.72,t=real-catTime;
 ctx.translate(a,b);
 let blink=reduce?1:Math.min(1,Math.abs(Math.sin(clock*.71))*16);
 ctx.strokeStyle='#030610';ctx.fillStyle='#030610';ctx.lineCap='round';
 let look=clamp(Math.sin(t*1.15)*.55+.56)*ease(1-t/5);
 ctx.lineWidth=3.6;ctx.beginPath();ctx.moveTo(0,-2);ctx.bezierCurveTo(-8,-.5,-12,-1,-18,-4);ctx.bezierCurveTo(-24,-9,-18+Math.sin(clock*1.66)*6,-10,-23+Math.sin(clock*1.25)*5,-14+Math.sin(clock)*3);ctx.stroke();
 ctx.beginPath();ctx.ellipse(0,-7.5,6.8,9,.08,0,TAU);ctx.fill();
 ctx.translate(1,-17);ctx.rotate(.1*Math.sin(clock*.69)-.24*look);ctx.beginPath();
 ctx.moveTo(-6,2);ctx.lineTo(-6,-9);ctx.lineTo(-1,-5.5);ctx.lineTo(2,-5.5);ctx.lineTo(6.5,-9);ctx.lineTo(6,2);ctx.quadraticCurveTo(0,9,-6,2);ctx.fill();
 if(t<10||Math.sin(clock*.6)>.35){
 ctx.globalAlpha=t<10?1:ease((Math.sin(clock*.6)-.35)*2);
 ctx.scale(1,Math.max(.03,blink));circle(-2,-.6,1.03,'#ffdd88');circle(3,-.6,1.03,'#ffdd88')
 }
 ctx.restore();
}
function nightFlight(){
 const k=(clock*.018+.81)%1,px=W*(k*1.36-.18),py=H*(.585-.095*k);
 if(px<0||px>W)return;
 ctx.save();ctx.globalCompositeOperation='lighter';let blink=Math.pow(Math.max(0,Math.sin(clock*4)),19);
 ctx.globalAlpha=.56;ray(px,py,px-3,py+.43,'#f5e8b7',.9);light(px,py,3.4,'#ffc781',.55);
 light(px-3,py,7,'#ff3616',blink);circle(px-2,py,.5+blink,'#ffa474');ctx.restore()
}
