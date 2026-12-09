import {clamp,ease,reduced} from './shared.js';
import {MARK_SVG} from '../mark.js';
// 07.3, the hole, starting from the full logo (after the client's notes on 07).
//
// It opens on the client's logo as it is: the rabbit over its hole. Scrolling (or a tap on
// the rabbit) takes it, in stages, to the disc of 07:
//   0.         at first the logo is larger and in the middle of the first screen;
//   1. 0 → A   it settles where the disc will be, and its drawn hole gives way to a plain
//              ellipse of the same size;
//   2. A → B   the ellipse opens into a circle, growing down under the rabbit until the
//              rabbit's chin sits on its edge, as in 07;
//   3. at B    it clicks into place (the rabbit gives a small dip) and the disc starts to
//              turn like a record; scrolling back above B turns it back upright first.
// The rabbit stays where it is and the size it is the whole way; only the hole changes.
// It is opaque over the hole now: white inside its outline wherever it is over the disc. With
// a transparent rabbit the disc showed through it and the part over the hole went black.
// Elsewhere it stays an outline, so text scrolling under it can be read.
//
// The first line, "A home for ideas worth building.", then rises, bends round the disc
// and is taken in, as the sentence was in 07 (ring mode).
const $=s=>document.querySelector(s),body=document.body;
const sentence=$('#hole-sentence'),spin=$('#hole-spin'),rabbitHost=$('#hole-rabbit'),disc=$('#morph-disc'),logoHole=$('#logo-hole');
const A=.14,B=.38,RANGE=1.55;     // stage ends, as shares of the scroll range; the range in window heights
let iw=innerWidth,ih=innerHeight,hx=0,hy=0,R=150,size=34,angle=0,omega=0,vel=0,lastY=scrollY,last=performance.now(),clickAt=-1e9,wasPast=false;

// ---------- The rabbit: the mark's head, with a white inside ----------
rabbitHost.innerHTML=MARK_SVG;
const svg=rabbitHost.querySelector('svg'),bun=svg.querySelector('.mk-bun');bun.removeAttribute('clip-path');
const hb=svg.querySelector('.mk-hole').getBBox(),bb=bun.getBBox();
logoHole.setAttribute('viewBox',`${hb.x} ${hb.y} ${hb.width} ${hb.height}`);
Object.entries({cx:hb.x+hb.width/2,cy:hb.y+hb.height/2,rx:hb.width/2-3,ry:hb.height/2-3}).forEach(([k,v])=>$('#logo-hole-back').setAttribute(k,v));$('#logo-hole-path').setAttribute('d',svg.querySelector('#tc-holeshape').getAttribute('d'));
svg.setAttribute('viewBox',`${bb.x} ${bb.y} ${bb.width} ${bb.height}`);
svg.querySelector('.mk-hole')?.remove();svg.querySelector('.mk-sunk')?.remove();
const FACE=.8,GAP=(hb.y+hb.height/2)-(bb.y+bb.height); // GAP: from the chin down to the middle of the logo's hole, in the mark's units
// The inside of the outline, found once: the outline is drawn into a canvas, everything that
// can be reached from the border is outside, and the rest is the rabbit.
function silhouette(){
  const k=.7,W=Math.ceil(bb.width*k)+4,H=Math.ceil(bb.height*k)+4,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  g.translate(2-bb.x*k,2-bb.y*k);g.scale(k,k);g.lineWidth=3/k;g.strokeStyle=g.fillStyle='#000';
  for(const p of svg.querySelectorAll('#tc-bun path')){const path=new Path2D(p.getAttribute('d'));g.fill(path);g.stroke(path)}
  const img=g.getImageData(0,0,W,H),d=img.data,out=new Uint8Array(W*H),stack=[];
  const ink=i=>d[i*4+3]>90;
  for(let x=0;x<W;x++){stack.push(x,(H-1)*W+x)}for(let y=0;y<H;y++){stack.push(y*W,y*W+W-1)}
  while(stack.length){const i=stack.pop();if(out[i]||ink(i))continue;out[i]=1;const x=i%W;if(x>0)stack.push(i-1);if(x<W-1)stack.push(i+1);if(i>=W)stack.push(i-W);if(i<W*(H-1))stack.push(i+W)}
  for(let i=0;i<W*H;i++){d[i*4]=d[i*4+1]=d[i*4+2]=255;d[i*4+3]=out[i]?0:255}
  g.setTransform(1,0,0,1,0,0);g.putImageData(img,0,0);
  const el=document.createElement('img');el.className='rabbit-fill';el.alt='';el.src=c.toDataURL();
  Object.assign(el.style,{left:`${-2/k/bb.width*100}%`,top:`${-2/k/bb.height*100}%`,width:`${W/k/bb.width*100}%`,height:`${H/k/bb.height*100}%`,inset:'auto'});
  rabbitHost.prepend(el);return el;
}
// The white is only where the rabbit is over the hole: elsewhere the page shows through
// it as before, so text passing under it can still be read.
const fill=silhouette();

let sc=1,chin=0,yLogo=0,rw=0,rh=0,mid=0,L0=1.5,lift=0;
const stage=$('#hole-stage'),top=$('#hole-top');
function layout(){
  iw=innerWidth;ih=innerHeight;const mobile=iw<650;
  hx=iw/2;hy=ih*(mobile?.36:.36);R=Math.round(mobile?Math.min(iw*.17,ih*.1):Math.min(iw*.09,ih*.12));size=mobile?26:Math.round(clamp(iw/38,28,40));
  body.style.setProperty('--hx',hx+'px');body.style.setProperty('--hy',hy+'px');
  body.style.setProperty('--r',R+'px');body.style.setProperty('--sentence-size',size+'px');
  rh=R*1.35;rw=rh*bb.width/bb.height;sc=rh/bb.height;
  Object.assign(rabbitHost.style,{width:rw+'px',height:rh+'px',left:-rw/2+'px',top:(-R-FACE*rh)+'px'});
  chin=hy-R+(1-FACE)*rh;yLogo=chin+GAP*sc;     // where the logo's hole has its middle, under the chin as in the logo
  // The logo at first: L0 times larger, its middle at 45% of the window.
  mid=(chin-rh+yLogo+hb.height*sc/2)/2;L0=mobile?1.4:1.55;lift=ih*.45-mid;
  text?.layout();
}

// ---------- The hole: the logo's, an ellipse, the disc ----------
function hole(p,now){
  const f1=ease(clamp(p/A)),f2=ease(clamp((p-A)/(B-A)));
  const W0=hb.width*sc,H0=hb.height*sc,w=W0+(2*R-W0)*f2,h=H0+(2*R-H0)*f2,cy=yLogo+(hy-yLogo)*f2;
  // The click: a short dip as the circle closes.
  // The whole logo, larger and lower at first, settling into place over the first stage.
  const L=1+(L0-1)*(1-f1),t=`translate(${hx*(1-L)}px,${mid*(1-L)+lift*(1-f1)}px) scale(${L})`;stage.style.transform=t;top.style.transform=t;
  const k=clamp((now-clickAt)/320),tick=k<1?Math.sin(Math.PI*k)*(1-k):0;
  const s=1+.035*tick;
  // The fill, cut to the hole as it is now, in the rabbit's own box (the turn does not
  // change it: the disc is round about the point the rabbit turns on).
  const fx=rw/2,fy=cy-(hy-R-FACE*rh),scx=rw/(bb.width*1),sx=w*s/2,sy=h*s/2;
  fill.style.clipPath=`ellipse(${sx.toFixed(1)}px ${sy.toFixed(1)}px at ${(fx+fill.offsetLeft*-1).toFixed(1)}px ${(fy-fill.offsetTop).toFixed(1)}px)`;
  Object.assign(disc.style,{width:w*s+'px',height:h*s+'px',transform:`translate(${hx-w*s/2}px,${cy-h*s/2}px)`});
  Object.assign(logoHole.style,{width:W0+'px',height:H0+'px',transform:`translate(${hx-W0/2}px,${yLogo-H0/2}px)`,opacity:(1-f1).toFixed(3)});
  return tick;
}

// Where the line is, before it is taken: it scrolls up with the page from 80vh
// and stops a little outside the disc.
function textCentre(){const start=ih*.8,stop=hy+R*1.7;return Math.max(stop,start-scrollY)}
const range=()=>ih*RANGE;

// ---------- The line, bent round the disc (as in 07, ring mode) ----------
function ringText(){
  const canvas=$('#hole-gl'),gl=canvas.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:true});
  if(!gl)return null;
  const vs=`attribute vec2 a;attribute vec2 t;uniform vec2 res;uniform float cx,ty,rho,s,th,rot;varying vec2 uv;
void main(){float phi=a.x*s/rho+rot;float r=a.y*th;float h=sin(phi*.5);
float x=cx+(rho+r)*sin(phi);float y=ty+r*cos(phi)-rho*2.*h*h;
uv=t;gl_Position=vec4(x/res.x*2.-1.,1.-y/res.y*2.,0.,1.);}`;
  const fs=`precision mediump float;uniform sampler2D tex;uniform float alpha;varying vec2 uv;void main(){float a=texture2D(tex,uv).a*alpha;gl_FragColor=vec4(0.,0.,0.,a);}`;
  const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s};
  const prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,vs));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return null;
  gl.useProgram(prog);const U=n=>gl.getUniformLocation(prog,n);
  const buf=gl.createBuffer(),ibuf=gl.createBuffer(),tex=gl.createTexture();let count=0,W=0,Hh=0,dpr=1;
  function layoutRing(){
    dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(iw*dpr);canvas.height=Math.round(ih*dpr);gl.viewport(0,0,canvas.width,canvas.height);
    const style=getComputedStyle(sentence),font=`400 ${size}px ${style.fontFamily}`,lh=size*1.25,maxW=sentence.clientWidth;
    const c=document.createElement('canvas'),g=c.getContext('2d');g.font=font;
    const words=sentence.textContent.trim().split(/\s+/),lines=[];let line='';
    for(const w of words){const next=line?line+' '+w:w;if(g.measureText(next).width>maxW&&line){lines.push(line);line=w}else line=next}lines.push(line);
    W=Math.ceil(Math.max(...lines.map(l=>g.measureText(l).width)))+8;Hh=Math.ceil(lines.length*lh)+8;
    const k=dpr*1.5;c.width=Math.ceil(W*k);c.height=Math.ceil(Hh*k);g.scale(k,k);g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';
    if('letterSpacing' in g)g.letterSpacing=style.letterSpacing;
    lines.forEach((l,i)=>g.fillText(l,W/2,4+lh*(i+.5)));
    gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
    for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);
    const NX=240,NY=Math.max(4,lines.length*4),data=[],idx=[];
    for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const u=i/NX,v=j/NY;data.push((u-.5)*W,(v-.5)*Hh,u,v)}
    for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c2=a+NX+1,d=c2+1;idx.push(a,b,c2,b,d,c2)}
    count=idx.length;gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibuf);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
    const Aa=gl.getAttribLocation(prog,'a'),T=gl.getAttribLocation(prog,'t');gl.enableVertexAttribArray(Aa);gl.enableVertexAttribArray(T);
    gl.vertexAttribPointer(Aa,2,gl.FLOAT,false,16,0);gl.vertexAttribPointer(T,2,gl.FLOAT,false,16,8);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  }
  function draw(){
    // The line holds still under the logo until the disc has closed, then is taken in.
    const p=clamp(scrollY/range()),q=clamp((p-B*.85)/(1-B*.85)),ty=textCentre(),D=Math.max(1,ty-hy);
    const bend=Math.max(.0008,ease(clamp((q-.05)/.6))),wrap=ease(clamp((q-.35)/.55));
    const rho=D/bend,full=2*Math.PI*D/W,s=1+(full-1)*wrap,alpha=1-ease(clamp((q-.6)/.32));
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);if(alpha<=.001)return;
    gl.uniform2f(U('res'),iw,ih);gl.uniform1f(U('cx'),hx);gl.uniform1f(U('ty'),ty);gl.uniform1f(U('rho'),rho);gl.uniform1f(U('s'),s);
    gl.uniform1f(U('th'),1-.55*bend);gl.uniform1f(U('rot'),wrap*wrap*wrap*angle*Math.PI/180*.4);gl.uniform1f(U('alpha'),alpha);
    gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
  }
  return {layout:layoutRing,draw};
}

// ---------- Our Team ----------
const team=$('#team');
function openTeam(push=true){team.hidden=false;body.classList.add('team-open');document.documentElement.style.overflow='hidden';team.scrollTop=0;$('#team-close').focus({preventScroll:true});if(push&&location.hash!=='#team')history.pushState({team:1},'','#team')}
function closeTeam(viaHistory=false){if(team.hidden)return;team.hidden=true;body.classList.remove('team-open');document.documentElement.style.overflow='';$('#team-link').focus({preventScroll:true});if(!viaHistory&&location.hash==='#team')history.back()}
$('#team-link').addEventListener('click',e=>{e.preventDefault();openTeam()});
$('#team-close').addEventListener('click',()=>closeTeam());
addEventListener('keydown',e=>{if(e.key==='Escape'&&!team.hidden){e.preventDefault();closeTeam()}});
addEventListener('popstate',()=>{if(location.hash==='#team')openTeam(false);else closeTeam(true)});
if(location.hash==='#team')openTeam(false);

// A tap on the rabbit takes the logo through to the disc.
$('#hole-top').addEventListener('click',e=>{if(!e.target.closest('.opaque-rabbit'))return;const p=scrollY/range();
  scrollTo({top:p<B?range()*B+2:document.querySelector('#about').offsetTop,behavior:reduced?'instant':'smooth'})});

let text=null;
await Promise.race([document.fonts.load(`400 34px "ABC Areal"`),new Promise(r=>setTimeout(r,2500))]);
layout();
if(!reduced){text=ringText();if(text){body.classList.add('js-text');text.layout()}}
addEventListener('resize',layout);
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  const dy=scrollY-lastY;lastY=scrollY;vel+=((dt?dy/dt:0)-vel)*(1-Math.exp(-dt*8));
  const p=clamp(scrollY/range()),past=p>=B;
  if(past&&!wasPast&&!reduced)clickAt=now;wasPast=past;
  body.classList.toggle('past-logo',p>.02);
  if(past&&!reduced){
    // Turning, like a record: 14°/s on its own once it has clicked in, faster while scrolling
    // down, a little backwards while scrolling up.
    const up=ease(clamp((now-clickAt)/700)),target=(14+(vel>0?vel*.09:vel*.045))*up;
    omega+=(target-omega)*(1-Math.exp(-dt*3));angle+=omega*dt;
  }else{
    // Before the click: upright. Coming back, it turns back to the nearest upright first.
    omega=0;const home=Math.round(angle/360)*360;angle+=(home-angle)*(1-Math.exp(-dt*7));if(Math.abs(home-angle)<.05)angle=home;
  }
  const tick=hole(p,now);
  spin.style.transform=`rotate(${angle}deg) translateY(${(tick*R*.08).toFixed(2)}px)`;
  text?.draw();
  requestAnimationFrame(frame)}
requestAnimationFrame(frame);
