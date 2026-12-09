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
// The first line, "A home for ideas worth building.", then rises and is drawn into the disc as
// into a black hole (holeText). Type as in 04.15: GT Pressura Mono for headings, Areal Mono for text.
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
// The inside of the head, white: assets/rabbit-fill.png, made once from the mark's outline
// with its three gaps closed (between the ears, and where each ear meets the head) and
// filled from inside. It is placed in the mark's own SVG, in the mark's own units, so it
// lies exactly under the outline. Only the part over the hole is shown (a clip ellipse,
// also in the mark's units); elsewhere the page shows through, so text under it stays readable.
const NS='http://www.w3.org/2000/svg',defs=svg.querySelector('defs')||svg.insertBefore(document.createElementNS(NS,'defs'),svg.firstChild);
const clip=document.createElementNS(NS,'clipPath');clip.id='rabbit-over-hole';clip.setAttribute('clipPathUnits','userSpaceOnUse');
const clipShape=document.createElementNS(NS,'ellipse');clip.append(clipShape);defs.append(clip);
const fill=document.createElementNS(NS,'image');fill.setAttribute('href','assets/rabbit-fill.png');
Object.entries({x:bb.x,y:bb.y,width:Math.ceil(bb.width),height:Math.ceil(bb.height),preserveAspectRatio:'none','clip-path':'url(#rabbit-over-hole)'}).forEach(([k,v])=>fill.setAttribute(k,v));
svg.insertBefore(fill,bun);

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
  // In the mark's units: the rabbit's box is the head's bounding box at scale sc.
  const ex=bb.x+bb.width/2,ey=bb.y+(cy-(hy-R-FACE*rh))/sc;
  clipShape.setAttribute('cx',ex.toFixed(2));clipShape.setAttribute('cy',ey.toFixed(2));clipShape.setAttribute('rx',(w*s/2/sc).toFixed(2));clipShape.setAttribute('ry',(h*s/2/sc).toFixed(2));
  Object.assign(disc.style,{width:w*s+'px',height:h*s+'px',transform:`translate(${hx-w*s/2}px,${cy-h*s/2}px)`});
  Object.assign(logoHole.style,{width:W0+'px',height:H0+'px',transform:`translate(${hx-W0/2}px,${yLogo-H0/2}px)`,opacity:(1-f1).toFixed(3)});
  return tick;
}

// Where the line is, before it is taken: it scrolls up with the page from 80vh
// and stops a little outside the disc.
function textCentre(){const start=ih*.8,stop=hy+R*1.7;return Math.max(stop,start-scrollY)}
const range=()=>ih*RANGE;

// ---------- The line, drawn into the hole as into a black hole ----------
// The same method as the lens of the walls (wall-gl.js): the line is one texture, and every
// pixel of the window works out, with exact arithmetic, which point of the line it shows.
// Round the hole that mapping is bent like space round a black hole:
//   - pull:  near the edge a pixel shows the line from further out, so the letters are drawn
//            out toward the hole, longer and thinner the closer they get;
//   - swirl: the nearer the hole, the further a pixel looks round it, so the letters wind
//            onto the disc, the inner part turning faster than the outer;
//   - at the edge they thin to nothing and are gone.
// Both grow as you scroll, and the swirl keeps turning with the record.
function holeText(){
  const canvas=$('#hole-gl'),gl=canvas.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false});
  if(!gl)return null;
  const vs=`attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
  const fs=`precision highp float;
uniform sampler2D tex;uniform vec2 res,origin,size,c;uniform float dpr,R,swirl,pull,alpha;
// Where on the line the window's point s is.
vec4 at(vec2 s){
  vec2 d=s-c;float r=length(d);if(r<R)return vec4(0.);
  float h=R/r,th=atan(d.y,d.x);
  // Swirl: turned further the nearer the hole. Pull: seen from further out near the edge.
  float t0=th-swirl*pow(h,1.6);
  float r0=r+pull*R*h*h/max(.06,1.-h*.97);
  vec2 q=c+r0*vec2(cos(t0),sin(t0)),uv=(q-origin)/size;
  float inside=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);
  return texture2D(tex,uv)*inside*smoothstep(R*1.01,R*1.22,r);
}
void main(){
  vec2 s=vec2(gl_FragCoord.x/dpr,res.y-gl_FragCoord.y/dpr);
  // Four looks per pixel: near the edge the letters are drawn so thin that one would break them up.
  float o=.3/dpr*2.;
  gl_FragColor=(at(s+vec2(-o,-o))+at(s+vec2(o,-o))+at(s+vec2(-o,o))+at(s+vec2(o,o)))*.25*alpha;
}`;
  const sh=(type,src)=>{const o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);return o};
  const prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,vs));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return null;
  gl.useProgram(prog);const U=n=>gl.getUniformLocation(prog,n);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const P=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(P);gl.vertexAttribPointer(P,2,gl.FLOAT,false,0,0);
  const tex=gl.createTexture();let W=0,Hh=0,dpr=1;
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  function layoutHole(){
    dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(iw*dpr);canvas.height=Math.round(ih*dpr);gl.viewport(0,0,canvas.width,canvas.height);
    // The line, set as the page sets it (face, weight, spacing), wrapped as the page wraps it.
    const style=getComputedStyle(sentence),font=`${style.fontWeight} ${size}px ${style.fontFamily}`,lh=size*1.25,maxW=sentence.clientWidth,pad=Math.ceil(size*.4);
    const c=document.createElement('canvas'),g=c.getContext('2d');g.font=font;if('letterSpacing' in g)g.letterSpacing=style.letterSpacing;
    const words=sentence.textContent.trim().split(/\s+/),lines=[];let line='';
    for(const w of words){const next=line?line+' '+w:w;if(g.measureText(next).width>maxW&&line){lines.push(line);line=w}else line=next}lines.push(line);
    W=Math.ceil(Math.max(...lines.map(l=>g.measureText(l).width)))+pad*2;Hh=Math.ceil(lines.length*lh)+pad*2;
    const k=dpr*2;c.width=Math.ceil(W*k);c.height=Math.ceil(Hh*k);g.scale(k,k);g.font=font;if('letterSpacing' in g)g.letterSpacing=style.letterSpacing;
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';
    lines.forEach((l,i)=>g.fillText(l,W/2,pad+lh*(i+.5)));
    gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
    for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);
  }
  function draw(){
    // The line holds still under the logo until the disc has closed, then is taken in.
    const p=clamp(scrollY/range()),q=clamp((p-B*.85)/(1-B*.85)),ty=textCentre();
    const e=ease(clamp((q-.02)/.8)),alpha=1-ease(clamp((q-.72)/.26));
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);if(alpha<=.001)return;
    gl.uniform2f(U('res'),iw,ih);gl.uniform1f(U('dpr'),canvas.width/iw);gl.uniform2f(U('c'),hx,hy);gl.uniform1f(U('R'),R);
    gl.uniform2f(U('origin'),hx-W/2,ty-Hh/2);gl.uniform2f(U('size'),W,Hh);
    gl.uniform1f(U('swirl'),e*(5.2+e*2.5)+e*e*angle*Math.PI/180*.35);gl.uniform1f(U('pull'),e*e*3.2);gl.uniform1f(U('alpha'),alpha);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  return {layout:layoutHole,draw};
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
await Promise.race([Promise.all([document.fonts.load(`300 34px "TC Pressura Mono"`),document.fonts.load(`400 16px "ABC Areal Mono"`)]),new Promise(r=>setTimeout(r,2500))]);
layout();
if(!reduced){text=holeText();if(text){body.classList.add('js-text');text.layout()}}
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
