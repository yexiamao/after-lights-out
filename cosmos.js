"use strict";
const bg=document.querySelector('#space');
const TAU=Math.PI*2;
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const fragment=`precision highp float;
uniform vec2 sz,view;
uniform sampler2D grain;
uniform float tm,zoom,scene;
const float pi=3.14159265;
varying vec2 uv;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float no(vec2 p){return texture2D(grain,p/256.).r;}
float fb(vec2 p){
 float v=0.;mat2 m=mat2(1.64,1.32,-1.32,1.64);
 v+=.51*no(p);p=m*p+19.;v+=.26*no(p);p=m*p+17.;v+=.13*no(p);p=m*p+23.;v+=.07*no(p);v+=.03*no(p*2.);return v;
}
float field(vec2 p,float n){
 vec2 z=p*n;vec2 c=floor(z);vec2 f=fract(z);
 vec3 a=texture2D(grain,(c+.5)/256.).rgb;
 float l=length(f-.14-.72*a.gb);
 return smoothstep(.84,1.,a.r)*(.78*exp(-l*34.)+.12*exp(-l*9.))*(.88+.35*sin(a.b*110.+tm*1.7));
}
vec3 farSky(vec2 p){
 float m=fb(3.4*p+18.);
 float q=.22+pow(m,3.)*4.;
 vec3 cloud=mix(vec3(.03,.095,.24),vec3(.26,.076,.32),no(p*3.));
 return vec3(.004,.007,.026)+cloud*q*q*.16+vec3(.75,.84,1.)*(field(p,25.)+field(p+.12,61.)*1.25+field(p,111.)*.86);
}
vec3 spiral(vec2 p){
 vec3 col=farSky(rot(.012*tm)*p);
 vec2 k=rot(.49+view.x*.26)*p;
 float tilt=clamp(.49+view.y*.65,.13,1.);
 vec2 d=vec2(k.x,k.y/tilt);
 float r=length(d)+.0001;
 vec2 a=rot(-.084*tm-view.x*3.-3.9*log(r+.096))*d;
 float ang=atan(a.y,a.x);
 float m=fb(a*18.+41.);
 float h=fb(a*81.+11.);
 float arms=pow(.5+.5*cos(ang*2.+m*3.-1.5),3.)*.78+.22*pow(.5+.5*cos(ang*5.+m*6.),2.);
 float density=(.19+arms*1.36)*pow(m*.75+h*.63,3.)*exp(-r*3.65);
 float core=length(vec2(k.x,k.y/(.5+tilt*.49)));
 vec3 c=mix(vec3(.22,.35,1.1),vec3(.98,.35,.73),smoothstep(.5,.88,h));
 col+=c*density*1.7+vec3(.37,.18,.42)*exp(-r*6.)*(.36+m);
 col+=vec3(1.,.55,.23)*exp(-r*13.)*1.33+vec3(1.,.9,.79)*exp(-core*34.)*1.63;
 col+=vec3(.86,.68,.99)*exp(-abs(k.y)*370.-abs(k.x)*10.)*.34;
 return col;
}
vec3 disk(float rad,float angle,float strength){
 float t=tm*.32;
 vec2 z=vec2(rad*108.,0.);
 float a=angle-t*pow(.32/max(.08,rad),1.5)+rad*5.;
 vec2 d=vec2(cos(a),sin(a));
 float knots=fb(z*.44+d*2.);
 float f=no(z*1.75+d*1.8);
 float w=.29+.76*knots+.52*f+.26*sin(rad*490.+knots*5.);
 float heat=exp(-max(0.,rad-.225)*6.);
 float energy=heat*w*(.83-.28*cos(angle))*strength;
 vec3 base=mix(vec3(1.,.14,.022),vec3(1.45,.81,.39),clamp(heat*1.2+f*.27-.2,0.,1.));
 return energy*base*vec3(1.17,1.04,1.1)*smoothstep(.171,.219,rad);
}
vec3 hole(vec2 p){
 p=rot(.21+view.x*.56)*p;
 float r=length(p)+.0001;
 float a=atan(p.y,p.x);
 float h=.196;
 float lensDist=max(r-h,.001);
 vec2 lens=p*(1.-.0315/(r*r))+.017*tm;
 vec3 c=farSky(lens)*.78;
 float y=p.y;
 float b=.138+view.y*.12;
 float x=p.x;
 float arc=length(vec2(x,y*(y<0.?1.06:1.26)));
 float delta=arc-.224;
 float rr=max(.02,.214+delta*1.9);
 vec3 tint=vec3(1.,.41,.139);
 float farGlow=exp(-abs(y)*9.-abs(x)*2.3);
 c+=tint*(.145*farGlow+.17*exp(-abs(r-h)*13.)+.05*exp(-abs(y)*70.));
 float radius=length(vec2(x,y/b));
 if(arc<.59)c+=disk(rr,a,1.41)*exp(-abs(delta)*18.);
 float shadow=smoothstep(.19,.198,r);
 c*=shadow;
 c+=tint*(.65*exp(-abs(r-.197)*192.)+.16*exp(-abs(r-.197)*43.));
 c+=vec3(1.,.86,.64)*exp(-abs(r-.197)*609.)*.9;
 float bend=.047*exp(-x*x*22.);
 float v=y-bend;
 float rr2=length(vec2(x,v/b));
 float outside=smoothstep(.172,.22,abs(x));
 float edge=mix(.99,.24,smoothstep(.1,.23,abs(x)));
 float nearDisk=mix(.23,1.,smoothstep(-.02,.015,v));
 c+=disk(rr2,atan(v/b,x),1.34)*nearDisk*(.95+outside*.4);
 c+=tint*.16*exp(-abs(v)*32.-abs(x)*2.);
 c+=vec3(1.,.65,.26)*(.67*exp(-abs(v)*400.-abs(x)*3.9)+.12*exp(-abs(v)*118.-abs(x)*2.));
 return c;
}
void main(){
 vec2 p=(uv-vec2(.5,.46))*sz/min(sz.x,sz.y);
 p/=1.+zoom*.8;
 vec3 c;
 if(scene<1.5)c=spiral(p);
 else c=hole(p);
 c*=1.-.17*smoothstep(.33,1.,length(uv-.5)*1.46);
 gl_FragColor=vec4(c,1.);
}`;
const starsVert=`precision highp float;
attribute vec4 star;
uniform vec2 sz,view;
uniform float tm,zoom,dpi;
varying vec4 tint;
void main(){
 float r=star.x;
 float a=star.y+.084*tm+view.x*3.+3.9*log(r+.096);
 float co=cos(a),si=sin(a);
 float tilt=clamp(.49+view.y*.65,.13,1.);
 float w=sqrt(1.-tilt*tilt);
 vec3 d=vec3(r*co,r*si*tilt+star.z*w,r*si*w-star.z*tilt);
 float spin=-.49-view.x*.26;
 vec2 k=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*d.xy;
 float bright=star.w;
 float flick=.77+.23*sin(bright*644.+tm*(1.+bright));
 float focal=(1.+zoom*.8)*1.42/max(.16,1.42-d.z*.49);
 vec2 p=k*focal*min(sz.x,sz.y)/sz+vec2(.5,.46);
 gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);
 gl_PointSize=clamp(dpi*(.71+pow(bright,8.)*4.)*focal,1.,19.);
 vec3 rgb=mix(vec3(1.,.66,.39),mix(vec3(.44,.62,1.),vec3(1.,.6,.91),smoothstep(.78,1.,bright)),smoothstep(.045,.26,r));
 tint=vec4(rgb,(.14+pow(bright,3.)*.61)*flick);
}`;
function createSpace(){
 const gl=bg.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power',depth:false});
 if(!gl)return null;
 function shader(k,src){
 let obj=gl.createShader(k);gl.shaderSource(obj,src);gl.compileShader(obj);
 if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(obj));return obj}
 function make(v,f){
 let p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 let out={p};for(const k of ['sz','view','tm','zoom','scene','grain','dpi'])out[k]=gl.getUniformLocation(p,k);return out}
 const plate=make('attribute vec2 pos;varying vec2 uv;void main(){uv=vec2(pos.x,-pos.y)*.5+.5;gl_Position=vec4(pos,0.,1.);}',fragment);
 const galaxy=make(starsVert,'precision highp float;varying vec4 tint;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(tint.rgb,tint.a*(.94*exp(-d*d*36.)+.18*exp(-d*d*7.)));}');
 function buf(p,name,ar){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(ar),gl.STATIC_DRAW);p.attr=gl.getAttribLocation(p.p,name);p.b=b}
 buf(plate,'pos',[-1,-1,3,-1,-1,3]);
 const random=rng(7734),normal=()=>random()+random()+random()-1.5;
 let stars=[];
 for(let i=0;i<54000;i++){
  const r=.006+Math.pow(random(),1.45)*.69;
  stars.push(r,Math.floor(random()*2)*Math.PI+normal()*(.43+random()*.5)+(random()<.18?random()*6:0),normal()*(.028+.079*Math.exp(-r*16)+r*.029),random());
 }
 buf(galaxy,'star',stars);
 function tex(i,image){
 gl.activeTexture(gl.TEXTURE0+i);let texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
 for(const type of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,type,gl.LINEAR);
 if(i)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,image);
 else {for(const type of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,type,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)}
 }
 const a=new Uint8Array(256*256*4);for(let i in a)a[i]=random()*256;tex(1,a);
 return function render(w,h,x,y,time,magnify,mode,quality){
 const dpi=Math.min(devicePixelRatio,1.8,Math.sqrt(1250000/(w*h)))*quality;
 const W=Math.round(w*dpi),H=Math.round(h*dpi);
 if(bg.width!==W||bg.height!==H){bg.width=W;bg.height=H;gl.viewport(0,0,W,H)}
 function use(p,n){
 gl.useProgram(p.p);gl.bindBuffer(gl.ARRAY_BUFFER,p.b);gl.enableVertexAttribArray(p.attr);gl.vertexAttribPointer(p.attr,n,gl.FLOAT,false,0,0);
 gl.uniform2f(p.sz,W,H);gl.uniform2f(p.view,x,y);gl.uniform1f(p.tm,time);gl.uniform1f(p.zoom,magnify);gl.uniform1f(p.dpi,dpi);
 }
 use(plate,2);gl.uniform1f(plate.scene,mode);gl.uniform1i(plate.grain,1);gl.drawArrays(gl.TRIANGLES,0,3);gl.disableVertexAttribArray(plate.attr);
 if(mode===1){use(galaxy,4);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.drawArrays(gl.POINTS,0,stars.length/4);gl.disable(gl.BLEND);gl.disableVertexAttribArray(galaxy.attr)}
 }
}
