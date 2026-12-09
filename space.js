const $=s=>document.querySelector(s), sky=$('#sky'), ctx=sky.getContext('2d'),orb=$('#orb'),hero=$('#top'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed=2137;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const clamp=x=>Math.min(1,Math.max(0,x)),sin=Math.sin,cos=Math.cos;
const palettes=[['#0a0618','#241551','#493196','#7152cb','#9275eb','#b59aff','#d6bfff','#efe1ff','#fffaff'],['#040919','#08254c','#174c90','#3175bf','#459ee0','#79dbfc','#aceeff','#dcffff','#ffffff'],['#180816','#42152c','#8c2948','#c24a53','#f07960','#ffa176','#ffca92','#ffe4bd','#fff6dc']];
const W=332,H=200;orb.width=W;orb.height=H;
function art(k){
 const c=document.createElement('canvas');c.width=W;c.height=H;const p=c.getContext('2d'),pal=palettes[k],a=[.37,-.22,.15][k],r=[65,72,70][k];
 const craters=Array.from({length:40},()=>[rand()*2-1,rand()*2-1,.018+rand()**3*.17]);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 let x=(i-W/2)/r,y=(j-H/2)/r,u=x*cos(a)-y*sin(a),v=x*sin(a)+y*cos(a),d=x*x+y*y,z=Math.sqrt(Math.max(0,1-d)),q=Math.hypot(u,v/.226),l=null;
 const noise=(rand()+rand()-1)*.85+((i%2)^(j%2))*.24-.12;
 if(d<1){
 let lat=v+.22*z, f=lat+.018*sin(6*u+4*lat)+.009*sin(13*u+lat*9)+.003*sin(38*u);
 let bands=.075*sin(f*28)+.047*sin(f*54)+.04*sin(f*105)+.026*sin(f*172)+.025*sin(f*200+sin(u*8));
 let light=-.63*x-.57*y+.48*z,edge=Math.pow(1-z,3);
 l=.06+.82*clamp((light+.12)*1.05)+bands*(.46+.65*clamp(light))+.19*edge;
 if(k===0&&lat>.28&&lat<.43)l*=.4;
 if(k===1){l=.08+.79*clamp(light+.1)+.065*sin(x*12+sin(y*16))*sin(y*9+x*5)+.16*edge;
 for(let [cx,cy,rr] of craters){let t=Math.hypot(x-cx,y-cy)/rr;if(t<1)l+=t>.78?(y<cy?-.23:.16):-.095}}
 if(k===2)l=.29+.59*clamp(light+.13)+.12*sin(17*u+sin(v*18+u*6)*2+z*9)+.09*sin(v*35+sin(u*31+v*9)*2)+.07*sin(v*78+u*10)+edge*.3;
 if(d>.973)l=Math.max(l,.51+light*.42);
 }
 if(k===0&&(d>=1||v>0)&&q>1.13&&q<2.37){
 let ring=q+.004*noise;
 if((ring<1.27&&rand()<.63)||(ring>1.32&&ring<1.76)||(ring>1.80&&ring<1.95)||(ring>2.01&&ring<2.15)||(ring>2.21&&ring<2.24)||(ring>2.31&&ring<2.33)){
 l=.56+.19*sin(q*53)+.12*sin(q*122)-.10*u;
 if(q>1.56&&q<1.76)l+=.21;if(q>2.15)l-=.13;if(v<0&&u>0&&u<1.3)l*=.45;
 }}
 if(l!==null){p.fillStyle=pal[Math.round(8*clamp(l+noise*.29))];p.fillRect(i,j,1,1)}
 }
 return c
}
const maps=[0,1,2].map(art);
let gl=orb.getContext('webgl',{alpha:true,antialias:false}),prog,tex;
function init(){
 prog=gl.createProgram();for(const [kind,src] of [[gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x,-p.y)*.5+.5;gl_Position=vec4(p,0.,1.);}'],[gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 uv;uniform sampler2D pic;uniform vec2 tilt;uniform float time,pulse;
 void main(){vec2 p=uv-.5;p.x*=1.66;float a=tilt.x*.085+.012*sin(time*.6);p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;p.y*=1.+tilt.y*.055;float d=length(p);p*=1.+pulse*.038*sin(36.*d-time*9.);vec4 c=texture2D(pic,p/vec2(1.66,1.)+.5);float gleam=pow(max(0.,cos(6.*p.x+3.*p.y-time*.75)),35.);gl_FragColor=vec4(c.rgb*(1.+gleam*.13+pulse*.25),c.a);}`]]){
 const s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(prog,s)}
 gl.linkProgram(prog);gl.useProgram(prog);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);let i=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,2,gl.FLOAT,false,0,0);
 tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);for(let f of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,f,gl.NEAREST);for(let f of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,f,gl.CLAMP_TO_EDGE)
}
let scene=0,pulse=0,tx=0,ty=0,mx=0,my=0,w,h,stars=[],dust=[],playing=false,ac,gain;
if(gl)init();
function upload(){if(gl)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,maps[scene]);else{let p=orb.getContext('2d');p.clearRect(0,0,W,H);p.drawImage(maps[scene],0,0)}}
upload();orb.addEventListener('webglcontextlost',e=>e.preventDefault());orb.addEventListener('webglcontextrestored',()=>{init();upload()});
function resize(){w=sky.width=hero.clientWidth;h=sky.height=hero.clientHeight;stars=Array.from({length:Math.max(135,w*h/3250)},(_,i)=>[rand()*w,rand()*h,rand(),rand()*7,i%15===0]);}
new ResizeObserver(resize).observe(hero);resize();
function star(x,y,s,large,color,alpha){ctx.globalAlpha=clamp(alpha);ctx.fillStyle=color;x=Math.round(x);y=Math.round(y);s=Math.max(1,Math.round(s));if(large){ctx.fillRect(x-3*s,y,7*s,s);ctx.fillRect(x,y-4*s,s,9*s);ctx.fillRect(x-s,y-s,3*s,3*s);ctx.fillStyle='#fff';ctx.fillRect(x,y,s,s)}else ctx.fillRect(x,y,s,s)}
function tone(f){if(!playing)return;let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.value=f;o.type='sine';g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.14,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+1.1);o.connect(g).connect(gain);o.start();o.stop(t+1.2)}
$('#sound').onclick=async()=>{if(!ac){ac=new AudioContext();gain=ac.createGain();gain.gain.value=0;gain.connect(ac.destination);for(let f of [110,164.81,220.4,329.5]){let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.023;o.connect(g).connect(gain);o.start()}}await ac.resume();playing=!playing;gain.gain.setTargetAtTime(playing?1:0,ac.currentTime,.06);$('#sound').setAttribute('aria-pressed',playing);$('#sound span').textContent=playing?'On':'Off';tone(659)};
function burst(x,y){pulse=1;tone([440,554,659,830,988][Math.floor(rand()*5)]);for(let i=0;i<52;i++){let a=rand()*6.283,s=1+rand()*6;dust.push({x,y,vx:s*cos(a),vy:s*sin(a),life:1})}}
hero.onpointermove=e=>{let r=hero.getBoundingClientRect();mx=e.clientX/w*2-1;my=(e.clientY-r.top)/h*2-1};hero.onpointerleave=()=>{mx=my=0};
hero.onclick=e=>{if(e.target.closest('.base'))return;let r=hero.getBoundingClientRect();burst(e.detail?e.clientX:w/2,e.detail?e.clientY-r.top:h*.37)};
function change(n){scene=(scene+n+3)%3;upload();$('#count').textContent='0'+(scene+1);document.documentElement.style.setProperty('--l',palettes[scene][5]);burst(w/2,h*.38);if(!reduce)orb.animate([{opacity:.25,scale:'.83',filter:'brightness(3)'},{opacity:1,scale:'1',filter:'brightness(1)'}],{duration:450,easing:'ease-out'})}
$('#prev').onclick=()=>change(-1);$('#next').onclick=()=>change(1);
document.addEventListener('keydown',e=>{if(scrollY<h*.6&&!document.querySelector('dialog').open&&['ArrowLeft','ArrowRight'].includes(e.key))change(e.key==='ArrowLeft'?-1:1)});
let last=0;function draw(ms){requestAnimationFrame(draw);if(scrollY>h||document.hidden||ms-last<30)return;last=ms;let t=reduce?0:ms/1000;tx+=(mx-tx)*.09;ty+=(my-ty)*.09;pulse*=.90;
 if(gl){gl.uniform2f(gl.getUniformLocation(prog,'tilt'),reduce?0:tx,reduce?0:ty);gl.uniform1f(gl.getUniformLocation(prog,'time'),t);gl.uniform1f(gl.getUniformLocation(prog,'pulse'),reduce?0:pulse);gl.drawArrays(gl.TRIANGLES,0,3)}
 else orb.style.rotate=reduce?'0deg':tx*5+'deg';
 ctx.clearRect(0,0,w,h);let pal=palettes[scene];
 for(let [x,y,z,a,big] of stars){let f=.5+.5*sin(t*(.7+z)+a);star(x+tx*z*17,y+ty*z*12,big?1+z+f:1+z*1.35,big,z>.65?pal[5]:z>.33?'#fff':pal[6],.29+.54*f+z*.21)}
 shootingStar(ms,pal);
 if(!reduce)for(let p of dust){p.x+=p.vx;p.y+=p.vy;p.vx*=.965;p.vy*=.965;p.life-=.024;star(p.x,p.y,p.life*2,p.life>.88,pal[5],p.life)}dust=reduce?[]:dust.filter(p=>p.life>0)
}requestAnimationFrame(draw)

// A stepped trail in the current planet's palette, behind the foreground.
let meteor=null,nextMeteor=performance.now()+2400;
function shootingStar(now,pal){
 if(reduce)return;
 if(now>=nextMeteor){
  const side=rand()>.5?1:-1;
  meteor={start:now,x:w*(side===1?.04+.16*rand():.8+.16*rand()),y:h*(.13+.19*rand()),dx:side*Math.min(w*.42,460),dy:Math.min(h*.27,105+rand()*130),duration:960+rand()*430};
  nextMeteor=now+8000+rand()*9000;
 }
 if(!meteor)return;
 const m=meteor,t=(now-m.start)/m.duration;
 if(t>=1){meteor=null;return}
 const fade=clamp(t*9)*clamp((1-t)*4),step=w<650?2:3;
 for(let j=36;j>=0;j--){
  if(j>20&&j%3===0)continue;
  const k=t-j*step/Math.abs(m.dx);if(k<0)continue;
  const x=Math.round((m.x+k*m.dx)/step)*step,y=Math.round((m.y+k*m.dy)/step)*step;
  star(x,y,j===0?2:j<12?step:step-1,j===0,j<4?'#fff':j<15?pal[6]:pal[4],fade*(1-j/37));
 }
}
