import {clamp,ease,reduced} from './shared.js';
import {MARK_SVG} from '../mark.js';
import {mountDoorVideo} from './door-video.js';
import {mountBeyond} from './beyond-rooms.js';
// 07.3, the hole, starting from the full logo (after the client's notes on 07).
//
// It opens on the client's logo as it is: the rabbit over its hole. Scrolling (or a tap on
// the rabbit) takes it, in stages, to the disc of 07:
//   0.         at first the logo is larger and in the middle of the first screen;
//   1. 0 → A   it settles where the disc will be, and its drawn hole gives way to a plain
//              ellipse of the same size;
//   2. A → B   the ellipse opens into a circle, growing down under the rabbit until the
//              rabbit's chin sits on its edge, as in 07;
//   3. at B    it clicks into place (the disc gives a small pulse) and the disc starts to
//              turn like a record; scrolling back above B turns it back upright first.
// The rabbit stays where it is and the size it is the whole way; only the hole changes.
// It is opaque over the hole now: white inside its outline wherever it is over the disc. With
// a transparent rabbit the disc showed through it and the part over the hole went black.
// Elsewhere it stays an outline, so text scrolling under it can be read.
//
// The first line, "A home for ideas worth building.", then rises and is drawn into the disc as
// into a black hole (holeText). Type as in 04.15: GT Pressura Mono for headings, Areal Mono for text.
const $=s=>document.querySelector(s),body=document.body;
// How the screens meet the hole (body data-flow), one page each:
//   over   (hole-logo-over.html)    they scroll up over it, as a page does, and under the rabbit;
//   into   (hole-logo.html)         they are drawn into it, swirling (contentHole);
//   around (hole-logo-around.html)  they are bent round it, as light round a heavy mass, and
//                                   go on up past it (contentHole, the lens);
//   shatter (hole-logo-shatter.html) drawn in broken up into words and letters, some headings
//                                   bent round it instead (contentShatter);
//   ring   (hole-logo-ring.html)    broken up, they flow round it into rings, then the rings
//                                   close in (contentShatter(true)).
const FLOW=body.dataset.flow||'into',CLASSIC=body.classList.contains('classic');
// 07.3e (body.door): above the first screen is another, the rabbit's tail (door-video.js). The
// page opens a screen down, on the first; scrolling up from there the page goes down and the
// screen above comes into view. TOP: how tall that screen is; sy(): the scroll below it.
const DOOR=body.classList.contains('door'),aboveEl=DOOR?$('#above'):null;
const TOP=()=>aboveEl?aboveEl.offsetHeight:0,sy=()=>Math.max(0,scrollY-TOP());
let lookOff=0,cam='';
// The hole as it is now, for the lens: where its middle is, and how far it has opened.
let holeCy=0,holeOpen=0;
const sentence=$('#hole-sentence'),spin=$('#hole-spin'),rabbitHost=$('#hole-rabbit'),disc=$('#morph-disc'),logoHole=$('#logo-hole');
const A=.2,B=.36,RANGE=1.55;     // stage ends, as shares of the scroll range; the range in window heights
let iw=innerWidth,ih=innerHeight,hx=0,hy=0,R=150,size=34,angle=0,omega=0,vel=0,lastY=scrollY,last=performance.now(),clickAt=-1e9,wasPast=false;

// ---------- The rabbit: the mark's head, with a white inside ----------
rabbitHost.innerHTML=MARK_SVG;
const svg=rabbitHost.querySelector('svg'),bun=svg.querySelector('.mk-bun');bun.removeAttribute('clip-path');
// The logo's hole and head, in the mark's units. Safari gives a zero box for an element that
// is not displayed (hole.css hides the hole inside the rabbit), so the measured box is the
// fallback when the browser gives none: without it the logo's hole was nothing on iOS.
const box=(el,[x,y,w,h])=>{const b=el.getBBox();return b.width>0&&b.height>0?b:{x,y,width:w,height:h}};
const hb=box(svg.querySelector('.mk-hole'),[881.8,1324.1,932.2,190.7]),bb=box(bun,[946,263.8,803.7,1008.7]);
logoHole.setAttribute('viewBox',`${hb.x} ${hb.y} ${hb.width} ${hb.height}`);
Object.entries({cx:hb.x+hb.width/2,cy:hb.y+hb.height/2,rx:hb.width/2-3,ry:hb.height/2-3}).forEach(([k,v])=>$('#logo-hole-back').setAttribute(k,v));$('#logo-hole-path').setAttribute('d',svg.querySelector('#tc-holeshape').getAttribute('d'));
svg.setAttribute('viewBox',`${bb.x} ${bb.y} ${bb.width} ${bb.height}`);
svg.querySelector('.mk-hole')?.remove();svg.querySelector('.mk-sunk')?.remove();
const FACE=.8,GAP=(hb.y+hb.height/2)-(bb.y+bb.height); // GAP: from the chin down to the middle of the logo's hole, in the mark's units
// The inside of the head, white: assets/rabbit-fill.png, made once from the mark's outline
// with its three gaps closed (between the ears, and where each ear meets the head) and
// filled from inside. It is placed in the mark's own SVG, in the mark's own units, so it
// lies exactly under the outline. The rabbit and its white are over everything, always:
// the content does not pass under it any more, it is drawn into the hole (contentHole).
const NS='http://www.w3.org/2000/svg';
const fill=document.createElementNS(NS,'image');fill.setAttribute('href','assets/rabbit-fill.png');
Object.entries({x:bb.x,y:bb.y,width:Math.ceil(bb.width),height:Math.ceil(bb.height),preserveAspectRatio:'none'}).forEach(([k,v])=>fill.setAttribute(k,v));
svg.insertBefore(fill,bun);
// The rabbit and its white are over everything in every version.

let sc=1,chin=0,yLogo=0,rw=0,rh=0,mid=0,L0=1.5,lift=0;
const stage=$('#hole-stage'),top=$('#hole-top');
function layout(){
  iw=innerWidth;ih=innerHeight;const mobile=iw<650;
  // Smaller and higher than at first, so the screens are read before they reach it.
  hx=iw/2;hy=ih*(mobile?.3:.28);R=Math.round(mobile?Math.min(iw*.13,ih*.075):Math.min(iw*.065,ih*.085));
  size=CLASSIC?(mobile?19:Math.round(clamp(iw/62,19,24))):(mobile?24:Math.round(clamp(iw/44,24,34)));
  body.style.setProperty('--hx',hx+'px');body.style.setProperty('--hy',hy+'px');
  body.style.setProperty('--r',R+'px');body.style.setProperty('--sentence-size',size+'px');
  rh=R*1.35;rw=rh*bb.width/bb.height;sc=rh/bb.height;
  Object.assign(rabbitHost.style,{width:rw+'px',height:rh+'px',left:-rw/2+'px',top:(-R-FACE*rh)+'px'});
  chin=hy-R+(1-FACE)*rh;yLogo=chin+GAP*sc;     // where the logo's hole has its middle, under the chin as in the logo
  // The logo at first: L0 times larger, its middle at 45% of the window.
  mid=(chin-rh+yLogo+hb.height*sc/2)/2;L0=mobile?1.75:1.95;lift=ih*.45-mid;
  text?.layout();
}

// ---------- The hole: the logo's, an ellipse, the disc ----------
function hole(p,now){
  const f1=ease(clamp(p/A)),f2=ease(clamp((p-A)/(B-A)));
  const W0=hb.width*sc,H0=hb.height*sc,w=W0+(2*R-W0)*f2,h=H0+(2*R-H0)*f2,cy=yLogo+(hy-yLogo)*f2;
  // The click: the disc gives a small pulse as it closes (the rabbit does not move).
  // The whole logo, larger and lower at first, settling into place over the first stage.
  const L=1+(L0-1)*(1-f1),t=`translate(${hx*(1-L)}px,${mid*(1-L)+lift*(1-f1)}px) scale(${L})`;const tt=cam+(lookOff?`translateY(${lookOff}px) `:'')+t;stage.style.transform=tt;top.style.transform=tt;
  const k=clamp((now-clickAt)/320),tick=k<1?Math.sin(Math.PI*k)*(1-k):0;
  const s=1+.035*tick;
  Object.assign(disc.style,{width:w*s+'px',height:h*s+'px',transform:`translate(${hx-w*s/2}px,${cy-h*s/2}px)`});
  Object.assign(logoHole.style,{width:W0+'px',height:H0+'px',transform:`translate(${hx-W0/2}px,${yLogo-H0/2}px)`,opacity:(1-f1).toFixed(3)});
  holeCy=cy;holeOpen=f2;
  return tick;
}

// Where the line is, before it is taken: it scrolls up with the page from 80vh
// and stops a little outside the disc.
// Where the line is: it scrolls with the page from 78vh, without stopping; the hole opens
// while it comes.
function textCentre(){return ih*.78-sy()+lookOff}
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
  // Steeper than at first (h^2.3 and h^3): the bend stays closer to the hole.
  float t0=th-swirl*pow(h,2.3);
  float r0=r+pull*R*h*h*h/max(.06,1.-h*.97);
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
    // The pull grows as the line comes near the hole, and with how far the hole has opened.
    const ty=textCentre(),near=clamp((hy+R*4.6-ty)/(R*6)),e=ease(near)*(.35+.65*holeOpen),alpha=1-ease(clamp((hy-ty+R*.2)/(R*2.8)));
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);if(alpha<=.001)return;
    gl.uniform2f(U('res'),iw,ih);gl.uniform1f(U('dpr'),canvas.width/iw);gl.uniform2f(U('c'),hx,hy);gl.uniform1f(U('R'),R);
    gl.uniform2f(U('origin'),hx-W/2,ty-Hh/2);gl.uniform2f(U('size'),W,Hh);
    gl.uniform1f(U('swirl'),e*(5.2+e*2.5)+e*e*angle*Math.PI/180*.35);gl.uniform1f(U('pull'),e*e*3.2);gl.uniform1f(U('alpha'),alpha);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  return {layout:layoutHole,draw};
}

// ---------- The content, drawn into the hole ----------
// The screens do not scroll away upward: as their text rises past a line under the disc it is
// drawn into the hole, swirling and stretched, and is gone into the black.
// Each screen is drawn once into a texture, as the page sets it (every word at the place,
// face, size, spacing and colour the browser gives it), and laid on a fine mesh. Every frame
// each point of the mesh is moved where the hole's pull puts it, from where the page has it.
// The page's own text stays where it is, invisible, for reading aloud, selecting and links.
function contentHole(){
  const canvas=$('#content-gl'),gl=canvas.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:true});
  if(!gl)return null;
  const vs=`attribute vec2 a;uniform vec2 res,c,org,size;uniform float R,line,reach,dpr,phi;varying vec2 uv;varying float fade;
void main(){
  vec2 P=org+a*size,v=P-c;float r=max(length(v),1.),th=atan(v.y,v.x);
  // How far it has gone: by how far it has risen past the line, and sooner the nearer the hole.
  float k=clamp((line-P.y)/reach+.22*R/r-.08,0.,1.);k=k*k*(3.-2.*k);
  // Everything goes in at one point: the edge of the hole under the rabbit's head (phi),
  // which turns with the rabbit. On the way it swings round to it, the nearer the faster.
  float dth=mod(phi-th+3.14159265,6.2831853)-3.14159265;
  float rr=mix(r,R*.85,k),tt=th+dth*pow(k,1.35);
  // Gone by the time it is in; and opposite the rabbit, where the page parts to go round
  // both ways, the cells that would stretch across the seam are not drawn.
  fade=(1.-smoothstep(.72,.97,k))*(1.-smoothstep(2.55,3.0,abs(dth))*smoothstep(0.,.15,k));
  vec2 Q=c+rr*vec2(cos(tt),sin(tt));
  uv=a;gl_Position=vec4(Q.x/res.x*2.-1.,1.-Q.y/res.y*2.,0.,1.);
}`;
  const fs=`precision highp float;uniform sampler2D tex;uniform vec2 res,c;uniform float R,dpr;varying vec2 uv;varying float fade;
void main(){vec2 s=vec2(gl_FragCoord.x/dpr,res.y-gl_FragCoord.y/dpr);float r=length(s-c);
  gl_FragColor=texture2D(tex,uv)*smoothstep(R*1.0,R*1.12,r)*fade;}`;
  const sh=(type,src)=>{const o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);return o};
  const prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,vs));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return null;
  gl.useProgram(prog);const U=n=>gl.getUniformLocation(prog,n),Aa=gl.getAttribLocation(prog,'a');
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  // Around: a lens, worked out per pixel (no mesh: a mesh would tear where it wraps the
  // hole). A point of the page at r from the middle is seen at r' = (r + sqrt(r^2 + 4E^2))/2:
  // far off, where it is; near the hole, pushed out and spread round its edge, so nothing
  // ever goes in. Each pixel at r' shows the page at r = r' - E^2.1/r'^1.1: a little steeper
  // than the plain lens (E^2/r'), so the bend reaches about 27% less far out.
  const lens=FLOW==='around'?(()=>{const lp=gl.createProgram();
    gl.attachShader(lp,sh(gl.VERTEX_SHADER,`attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`));
    gl.attachShader(lp,sh(gl.FRAGMENT_SHADER,`precision highp float;uniform sampler2D tex;uniform vec2 res,c,org,size;uniform float E,dpr;
vec4 at(vec2 s){vec2 d=s-c;float r1=max(length(d),.001),r=r1-pow(E,2.1)/pow(r1,1.1);if(r<0.)return vec4(0.);
  vec2 uv=(c+d/r1*r-org)/size;return texture2D(tex,uv)*step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);}
void main(){vec2 s=vec2(gl_FragCoord.x/dpr,res.y-gl_FragCoord.y/dpr);float o=.3/dpr*2.;
  gl_FragColor=(at(s+vec2(-o,-o))+at(s+vec2(o,-o))+at(s+vec2(-o,o))+at(s+vec2(o,o)))*.25;}`));
    gl.linkProgram(lp);if(!gl.getProgramParameter(lp,gl.LINK_STATUS))return null;
    const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    return {lp,buf,P:gl.getAttribLocation(lp,'p'),U:n=>gl.getUniformLocation(lp,n)}})():null;
  const screens=[...(FLOW==='around'?[sentence]:[]),...document.querySelectorAll('main .copy-screen')].map(el=>({el,tex:gl.createTexture(),buf:gl.createBuffer(),ibuf:gl.createBuffer(),count:0,w:0,h:0}));
  let dpr=1;
  const range=document.createRange(),pen=document.createElement('canvas'),g=pen.getContext('2d');
  // Draw one screen: every word where the browser puts it.
  function paint(S){
    const box=S.el.getBoundingClientRect(),w=Math.ceil(box.width),h=Math.ceil(box.height),q=Math.min(2,dpr);
    pen.width=Math.ceil(w*q);pen.height=Math.ceil(h*q);g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,w,h);
    const walker=document.createTreeWalker(S.el,NodeFilter.SHOW_TEXT);let n;
    while((n=walker.nextNode())){if(!n.data.trim())continue;const cs=getComputedStyle(n.parentElement),size=parseFloat(cs.fontSize);
      g.font=`${cs.fontStyle} ${cs.fontWeight} ${size}px ${cs.fontFamily}`;if('letterSpacing' in g)g.letterSpacing=cs.letterSpacing;g.fillStyle=cs.color;
      const m=g.measureText('x'),asc=m.fontBoundingBoxAscent??size*.8,desc=m.fontBoundingBoxDescent??size*.2,re=/\S+/g;let wd;
      // Letter by letter, each where the browser puts it: so the spacing is the page's, exactly.
      if('letterSpacing' in g)g.letterSpacing='0px';
      while((wd=re.exec(n.data)))for(let i=0;i<wd[0].length;i++){range.setStart(n,wd.index+i);range.setEnd(n,wd.index+i+1);const r=range.getClientRects()[0];if(r)g.fillText(wd[0][i],r.left-box.left,r.top-box.top+r.height*asc/(asc+desc))}}
    // Rules drawn as borders: the email's underline, the lines of the table.
    for(const el of S.el.querySelectorAll('*')){const cs=getComputedStyle(el),r=el.getBoundingClientRect();
      for(const side of ['Top','Bottom']){const bw=parseFloat(cs[`border${side}Width`]);if(bw>0&&cs[`border${side}Style`]!=='none'){g.fillStyle=cs[`border${side}Color`];g.fillRect(r.left-box.left,(side==='Top'?r.top:r.bottom-bw)-box.top,r.width,bw)}}}
    gl.bindTexture(gl.TEXTURE_2D,S.tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pen);
    for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);
    // A mesh of cells about 9px square, so the pull bends the letters smoothly.
    const NX=Math.max(2,Math.round(w/9)),NY=Math.min(Math.floor(65000/(NX+1))-1,Math.max(2,Math.round(h/9))),data=[],idx=[];
    for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++)data.push(i/NX,j/NY);
    for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c2=a+NX+1,d=c2+1;idx.push(a,b,c2,b,d,c2)}
    gl.bindBuffer(gl.ARRAY_BUFFER,S.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,S.ibuf);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
    S.count=idx.length;S.w=w;S.h=h;S.top=box.top+scrollY;S.left=box.left;
  }
  function layoutContent(){dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(iw*dpr);canvas.height=Math.round(ih*dpr);gl.viewport(0,0,canvas.width,canvas.height);
    // Read with the page's own colours, which are hidden the rest of the time.
    body.classList.remove('gl-content');screens.forEach(paint);body.classList.add('gl-content')}
  function draw(){
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    if(lens){const L=lens;gl.useProgram(L.lp);gl.bindBuffer(gl.ARRAY_BUFFER,L.buf);gl.enableVertexAttribArray(L.P);gl.vertexAttribPointer(L.P,2,gl.FLOAT,false,0,0);
      gl.uniform2f(L.U('res'),iw,ih);// The lens is as strong as the hole is open, and where it is now.
      gl.uniform2f(L.U('c'),hx,holeCy);gl.uniform1f(L.U('E'),R*1.06*Math.max(.001,holeOpen));gl.uniform1f(L.U('dpr'),canvas.width/iw);
      for(const S of screens){const y=S.top-scrollY;if(y>ih||y+S.h<0)continue;gl.uniform2f(L.U('org'),S.left,y);gl.uniform2f(L.U('size'),S.w,S.h);gl.bindTexture(gl.TEXTURE_2D,S.tex);gl.drawArrays(gl.TRIANGLES,0,3)}
      return}
    const line=hy+R*1.7,reach=ih*.62;
    gl.uniform2f(U('res'),iw,ih);gl.uniform2f(U('c'),hx,hy);gl.uniform1f(U('R'),R);gl.uniform1f(U('dpr'),canvas.width/iw);gl.uniform1f(U('line'),line);gl.uniform1f(U('phi'),(angle-90)*Math.PI/180);gl.uniform1f(U('reach'),reach);
    for(const S of screens){const y=S.top-scrollY;if(y>ih||y+S.h<line-reach*1.6)continue;
      gl.uniform2f(U('org'),S.left,y);gl.uniform2f(U('size'),S.w,S.h);
      gl.bindTexture(gl.TEXTURE_2D,S.tex);gl.bindBuffer(gl.ARRAY_BUFFER,S.buf);gl.enableVertexAttribArray(Aa);gl.vertexAttribPointer(Aa,2,gl.FLOAT,false,0,0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,S.ibuf);gl.drawElements(gl.TRIANGLES,S.count,gl.UNSIGNED_SHORT,0)}
  }
  return {layout:layoutContent,draw};
}

// ---------- The header: today's date and the time, without the dot between them ----------
{const date=$('#hd-date'),clock=$('#hd-clock');const tick=()=>{const d=new Date();if(date)date.textContent=d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  if(clock)clock.textContent=d.toLocaleTimeString('en-GB',{hour12:false})};tick();setInterval(tick,1000)}
// The header's links to the screens scroll there smoothly.
for(const a of document.querySelectorAll('.hole-header a[href^="#"]:not(#team-link)'))a.addEventListener('click',e=>{const t=document.querySelector(a.getAttribute('href'));if(!t)return;e.preventDefault();scrollTo({top:a.getAttribute('href')==='#beginning'?TOP():t.offsetTop,behavior:reduced?'instant':'smooth'})});

// ---------- The content, broken up on its way into the hole (07.3f) ----------
// As in contentHole, but the text does not go in as one sheet. Every word is a piece of its
// own, and in the paragraphs about one word in three comes apart into its letters; each piece
// sets off on its own moment, turns, is drawn out toward the hole and goes in at the point under
// the rabbit's head. Headings marked data-around do not go in at all: they are bent round the
// hole by the lens of 07.3c and go on up.
// A piece is a quad that takes its own part of the screen's picture: the screen is still drawn
// once; only where each part of it is changes, worked out in the vertex shader.
function contentShatter(RING=false){
  const canvas=$('#content-gl'),gl=canvas.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:true});
  if(!gl)return null;
  const sh=(type,src)=>{const o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);return o};
  const link=(v,f)=>{const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,v));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(pr);return gl.getProgramParameter(pr,gl.LINK_STATUS)?pr:null};
  const pieces=link(`attribute vec2 corner;attribute vec4 rect;attribute vec2 rnd;uniform vec2 res,c,org,size;uniform float R,line,reach,phi;varying vec2 uv;varying float fade;
void main(){
  vec2 P=org+rect.xy+rect.zw*.5,v=P-c;float r=max(length(v),1.),th=atan(v.y,v.x);
  // When this piece goes: as it rises past the line, sooner near the hole, each at its own moment.
  float k=clamp((line-P.y)/reach+.22*R/r-.1+(rnd.x-.5)*.45,0.,1.);k=k*k*(3.-2.*k);
  float dth=mod(phi-th+3.14159265,6.2831853)-3.14159265;
  float rr=mix(r,R*.8,k),tt=th+dth*pow(k,1.3);vec2 u=vec2(cos(tt),sin(tt)),Q=c+rr*u;
  // It shrinks, turns its own way, and is drawn out along the way in.
  float s=1.-.65*k,rot=(rnd.y-.5)*7.*k*k+dth*.5*k;
  vec2 o=(corner-.5)*rect.zw*s;o=vec2(o.x*cos(rot)-o.y*sin(rot),o.x*sin(rot)+o.y*cos(rot));o+=u*dot(o,u)*1.8*k;
  vec2 S=Q+o;uv=(rect.xy+corner*rect.zw)/size;fade=1.-smoothstep(.7,.96,k);
  gl_Position=vec4(S.x/res.x*2.-1.,1.-S.y/res.y*2.,0.,1.);
}`,`precision highp float;uniform sampler2D tex;uniform vec2 res,c;uniform float R,dpr;varying vec2 uv;varying float fade;
void main(){vec2 s=vec2(gl_FragCoord.x/dpr,res.y-gl_FragCoord.y/dpr);gl_FragColor=texture2D(tex,uv)*fade*smoothstep(R,R*1.1,length(s-c));}`);
  const lens=link(`attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`,`precision highp float;uniform sampler2D tex;uniform vec2 res,c,org,size;uniform float E,dpr;
vec4 at(vec2 s){vec2 d=s-c;float r1=max(length(d),.001),r=r1-pow(E,2.1)/pow(r1,1.1);if(r<0.)return vec4(0.);
  vec2 uv=(c+d/r1*r-org)/size;return texture2D(tex,uv)*step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);}
void main(){vec2 s=vec2(gl_FragCoord.x/dpr,res.y-gl_FragCoord.y/dpr);float o=.3/dpr*2.;
  gl_FragColor=(at(s+vec2(-o,-o))+at(s+vec2(o,-o))+at(s+vec2(-o,o))+at(s+vec2(o,o)))*.25;}`);
  // 07.3g (RING): the pieces do not wind in. They flow round the hole to places on rings round it,
  // laid out once per screen (slot: the angle and the radius of each), turning to lie along the
  // ring; when the whole screen has come round, the rings close in on the hole together and are gone.
  const ringProg=RING?link(`attribute vec2 corner;attribute vec4 rect;attribute vec2 rnd;attribute vec2 slot;uniform vec2 res,c,org,size;uniform float R,line,reach,col,sr;varying vec2 uv;varying float fade;
float turn(float a){return mod(a+3.14159265,6.2831853)-3.14159265;}
void main(){
  vec2 P=org+rect.xy+rect.zw*.5,v=P-c;float r=max(length(v),1.),th=atan(v.y,v.x);
  float k=clamp((line-P.y)/reach*1.5+.18*R/r-.05+(rnd.x-.5)*.12,0.,1.);k=k*k*(3.-2.*k);
  // Round the hole the short way, to its place on the ring.
  float a=th+turn(slot.x-th)*k,rr=mix(r,slot.y,k);
  // All together, the rings close in.
  float e=col*col*(3.-2.*col);rr=mix(rr,R*.72,e);
  vec2 u=vec2(cos(a),sin(a)),Q=c+rr*u;
  float s=mix(1.,sr,k)*(1.-.5*e),rot=turn(slot.x+1.5707963)*k;
  vec2 o=(corner-.5)*rect.zw*s;o=vec2(o.x*cos(rot)-o.y*sin(rot),o.x*sin(rot)+o.y*cos(rot));o+=u*dot(o,u)*1.2*e;
  vec2 S=Q+o;uv=(rect.xy+corner*rect.zw)/size;fade=1.-smoothstep(.62,.95,e);
  gl_Position=vec4(S.x/res.x*2.-1.,1.-S.y/res.y*2.,0.,1.);
}`,`precision highp float;uniform sampler2D tex;uniform vec2 res,c;uniform float R,dpr;varying vec2 uv;varying float fade;
void main(){vec2 s=vec2(gl_FragCoord.x/dpr,res.y-gl_FragCoord.y/dpr);gl_FragColor=texture2D(tex,uv)*fade*smoothstep(R,R*1.06,length(s-c));}`):null;
  if(!pieces||!lens||(RING&&!ringProg))return null;
  const SR=.46;   // the size a piece has on its ring
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const tri=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,tri);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const UL=n=>gl.getUniformLocation(lens,n),LP=gl.getAttribLocation(lens,'p');
  const attrs=pr=>({corner:gl.getAttribLocation(pr,'corner'),rect:gl.getAttribLocation(pr,'rect'),rnd:gl.getAttribLocation(pr,'rnd'),slot:gl.getAttribLocation(pr,'slot')}),AP=attrs(pieces),AR=RING?attrs(ringProg):null;
  const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
  const screens=[...document.querySelectorAll('main .copy-screen')].map(el=>({el,tex:gl.createTexture(),atex:gl.createTexture(),buf:gl.createBuffer(),ibuf:gl.createBuffer(),count:0,around:false}));
  const range=document.createRange(),pen=document.createElement('canvas'),g=pen.getContext('2d'),pen2=document.createElement('canvas'),g2=pen2.getContext('2d');
  let dpr=1,serial=0;
  const upload=(tex,c)=>{gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
    for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v)};
  function paint(S){
    const box=S.el.getBoundingClientRect(),w=Math.ceil(box.width),h=Math.ceil(box.height),q=Math.min(2,dpr);
    for(const [c,x] of [[pen,g],[pen2,g2]]){c.width=Math.ceil(w*q);c.height=Math.ceil(h*q);x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,w,h)}
    const list=[];S.around=false;
    const walker=document.createTreeWalker(S.el,NodeFilter.SHOW_TEXT);let n;
    while((n=walker.nextNode())){if(!n.data.trim())continue;const par=n.parentElement,cs=getComputedStyle(par),size=parseFloat(cs.fontSize),around=!!par.closest('[data-around]');
      const x=around?g2:g;if(around)S.around=true;
      x.font=`${cs.fontStyle} ${cs.fontWeight} ${size}px ${cs.fontFamily}`;if('letterSpacing' in x)x.letterSpacing='0px';x.fillStyle=cs.color;
      const m=x.measureText('x'),asc=m.fontBoundingBoxAscent??size*.8,desc=m.fontBoundingBoxDescent??size*.2,re=/\S+/g,body=!!par.closest('p,li')&&!par.closest('h2,h3'),pad=size*.18;let wd;
      while((wd=re.exec(n.data))){const rs=[];
        for(let i=0;i<wd[0].length;i++){range.setStart(n,wd.index+i);range.setEnd(n,wd.index+i+1);const r=range.getClientRects()[0];if(!r)continue;
          const lx=r.left-box.left,ly=r.top-box.top;x.fillText(wd[0][i],lx,ly+r.height*asc/(asc+desc));rs.push([lx,ly,r.width,r.height])}
        if(around||!rs.length)continue;
        // A word, or (one in three in the paragraphs, and any word broken over two lines) its letters.
        const id=serial++,oneLine=rs.every(r=>Math.abs(r[1]-rs[0][1])<1),letters=!oneLine||(body&&hash(id)>.67&&rs.length>1);
        if(letters)rs.forEach((r,i)=>list.push([r[0]-pad,r[1]-pad,r[2]+2*pad,r[3]+2*pad,hash(id*7+i),hash(id*13+i+.5)]));
        else{const x0=rs[0][0],x1=rs[rs.length-1][0]+rs[rs.length-1][2];list.push([x0-pad,rs[0][1]-pad,x1-x0+2*pad,rs[0][3]+2*pad,hash(id*3.1),hash(id*5.3)])}}}
    // The email's underline goes with it, as a piece of its own.
    for(const el of S.el.querySelectorAll('*')){const cs=getComputedStyle(el),bw=parseFloat(cs.borderBottomWidth);if(bw>0&&cs.borderBottomStyle!=='none'){const r=el.getBoundingClientRect(),around=!!el.closest('[data-around]'),x=around?g2:g;
      x.fillStyle=cs.borderBottomColor;x.fillRect(r.left-box.left,r.bottom-box.top-bw,r.width,bw);if(!around)list.push([r.left-box.left,r.bottom-box.top-bw-2,r.width,bw+4,hash(serial++),.5])}}
    upload(S.tex,pen);upload(S.atex,pen2);
    // Ring: the places. In reading order the pieces fill a ring round the hole, then the next one
    // out; each ring is spread evenly over its whole circle, so it stands symmetric.
    const slots=list.map(()=>[0,0]);
    if(RING&&list.length){const gap=4,first=R*1.5;let ring=[],rad=first,band=0;
      const close=()=>{const L=ring.reduce((t,i)=>t+list[i][2]*SR+gap,0);let at=0;for(const i of ring){const w=list[i][2]*SR+gap;slots[i]=[-Math.PI/2+2*Math.PI*(at+w/2)/L,rad];at+=w}rad+=band+3;ring=[];band=0};
      for(let i=0;i<list.length;i++){const w=list[i][2]*SR+gap,used=ring.reduce((t,j)=>t+list[j][2]*SR+gap,0);if(ring.length&&used+w>2*Math.PI*rad)close();ring.push(i);band=Math.max(band,list[i][3]*SR*.8)}
      if(ring.length)close()}
    const data=[],idx=[];list.forEach((P,i)=>{for(const [cx,cy] of [[0,0],[1,0],[0,1],[1,1]])data.push(cx,cy,P[0],P[1],P[2],P[3],P[4],P[5],slots[i][0],slots[i][1]);const a=i*4;idx.push(a,a+1,a+2,a+1,a+3,a+2)});
    gl.bindBuffer(gl.ARRAY_BUFFER,S.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,S.ibuf);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
    S.count=idx.length;S.w=w;S.h=h;S.top=box.top+scrollY;S.left=box.left;
  }
  function layoutShatter(){dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(iw*dpr);canvas.height=Math.round(ih*dpr);gl.viewport(0,0,canvas.width,canvas.height);
    body.classList.remove('gl-content');serial=0;screens.forEach(paint);body.classList.add('gl-content')}
  function draw(){
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    const line=hy+R*1.7,reach=ih*.62,d=canvas.width/iw;
    for(const S of screens){const y=S.top-scrollY;if(y>ih||y+S.h<-ih)continue;
      // The pieces.
      const pr=RING?ringProg:pieces,U=n=>gl.getUniformLocation(pr,n),A=RING?AR:AP;
      gl.useProgram(pr);gl.uniform2f(U('res'),iw,ih);gl.uniform2f(U('c'),hx,hy);gl.uniform1f(U('R'),R);gl.uniform1f(U('dpr'),d);gl.uniform1f(U('line'),line);gl.uniform1f(U('reach'),reach);gl.uniform1f(U('phi'),(angle-90)*Math.PI/180);
      // Ring: the rings close in once the foot of the screen has risen well past the line.
      if(RING){gl.uniform1f(U('col'),clamp((line-(y+S.h*.82))/(reach*.55)));gl.uniform1f(U('sr'),SR)}
      gl.uniform2f(U('org'),S.left,y);gl.uniform2f(U('size'),S.w,S.h);gl.bindTexture(gl.TEXTURE_2D,S.tex);
      gl.bindBuffer(gl.ARRAY_BUFFER,S.buf);
      gl.enableVertexAttribArray(A.corner);gl.vertexAttribPointer(A.corner,2,gl.FLOAT,false,40,0);
      gl.enableVertexAttribArray(A.rect);gl.vertexAttribPointer(A.rect,4,gl.FLOAT,false,40,8);
      gl.enableVertexAttribArray(A.rnd);gl.vertexAttribPointer(A.rnd,2,gl.FLOAT,false,40,24);
      if(A.slot>=0){gl.enableVertexAttribArray(A.slot);gl.vertexAttribPointer(A.slot,2,gl.FLOAT,false,40,32)}
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,S.ibuf);gl.drawElements(gl.TRIANGLES,S.count,gl.UNSIGNED_SHORT,0);
      for(const k of ['rect','rnd','slot'])if(A[k]>=0)gl.disableVertexAttribArray(A[k]);
      // The headings that go round.
      if(S.around){gl.useProgram(lens);gl.bindBuffer(gl.ARRAY_BUFFER,tri);gl.enableVertexAttribArray(LP);gl.vertexAttribPointer(LP,2,gl.FLOAT,false,0,0);
        gl.uniform2f(UL('res'),iw,ih);gl.uniform2f(UL('c'),hx,holeCy);gl.uniform1f(UL('E'),R*1.06*Math.max(.001,holeOpen));gl.uniform1f(UL('dpr'),d);
        gl.uniform2f(UL('org'),S.left,y);gl.uniform2f(UL('size'),S.w,S.h);gl.bindTexture(gl.TEXTURE_2D,S.atex);gl.drawArrays(gl.TRIANGLES,0,3)}
    }
  }
  return {layout:layoutShatter,draw};
}

// ---------- The camera ----------
// Everything on the page can be moved as one plane: the layers fixed to the window (header,
// hole, rabbit, canvases) by one transform, and the blocks in the page's flow by the same
// transform worked out from where each one was when the move began. cam(s, tx, ty): a point p
// of the window is seen at (tx, ty) + s·p. The scroll is held still while the camera moves.
let flowAt=[];
const flowEls=()=>[aboveEl,document.querySelector('main')].filter(Boolean);
function placeCanvases(){for(const c of glCanvases)c.style.transform=cam+(lookOff?`translateY(${lookOff}px)`:'')}
function setCam(sc,tx,ty){
  const still=sc===1&&Math.abs(tx)<.01&&Math.abs(ty)<.01;
  cam=still?'':`translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${sc.toFixed(5)}) `;
  const hd=$('.hole-header');if(hd){hd.style.transformOrigin='0 0';hd.style.transform=cam}
  placeCanvases();
  for(const [el,r] of flowAt){el.style.transformOrigin='0 0';el.style.transform=still?'':`translate(${(tx+(sc-1)*r.left).toFixed(2)}px,${(ty+(sc-1)*r.top).toFixed(2)}px) scale(${sc.toFixed(5)})`}
}
function holdStill(on){if(on){flowAt=flowEls().map(el=>[el,el.getBoundingClientRect()]);document.documentElement.style.overflow='hidden'}
  else{setCam(1,0,0);flowAt.forEach(([el])=>{el.style.transform='';el.style.transformOrigin=''});flowAt=[];document.documentElement.style.overflow=''}}
// Run t from a to b over ms, calling f(t) each frame.
function run(a,b,ms,f){return new Promise(res=>{if(reduced||ms<=0){f(b);res();return}const t0=performance.now();
  const step=now=>{const k=clamp((now-t0)/ms);f(a+(b-a)*k);if(k<1)requestAnimationFrame(step);else res()};requestAnimationFrame(step)})}

// ---------- Our Team, as on the client's site ----------
// The team page lies far off on the same plane, up and to the right (143vmax away, along the
// diagonal). Going there the camera travels to it, drawing back to 0.7 of its size on the way
// and coming close again as it arrives (their curve and timing: 1.5s, ease (1-cos πi)/2 along
// the way, zoom 0.7^(((1-cos 2πi)/2)^0.7)). Return goes back the same way.
const team=$('#team');let teamOpen=false,teamBusy=false;
function teamPose(i){const W=innerWidth,H=innerHeight,reach=1.43*Math.max(W,H)/Math.SQRT2,d=((1-Math.cos(2*Math.PI*i))/2)**.7,sc=.7**d,a=(1-Math.cos(Math.PI*i))/2;
  const cx=W/2+reach*a,cy=H/2-reach*a,tx=W/2-sc*cx,ty=H/2-sc*cy;setCam(sc,tx,ty);
  team.style.transformOrigin='0 0';team.style.transform=i>=1?'':`translate(${(tx+sc*reach).toFixed(2)}px,${(ty-sc*reach).toFixed(2)}px) scale(${sc.toFixed(5)})`}
async function openTeam(push=true){if(teamOpen||teamBusy)return;teamBusy=true;teamOpen=true;holdStill(true);team.hidden=false;team.scrollTop=0;teamPose(0);body.classList.add('team-flying');
  if(push&&location.hash!=='#team')history.pushState({team:1},'','#team');
  await run(0,1,1500,teamPose);body.classList.add('team-open');body.classList.remove('team-flying');$('#team-close').focus({preventScroll:true});teamBusy=false}
async function closeTeam(viaHistory=false){if(!teamOpen||teamBusy)return;teamBusy=true;body.classList.remove('team-open');body.classList.add('team-flying');
  if(!viaHistory&&location.hash==='#team')history.back();
  await run(1,0,1500,teamPose);team.hidden=true;team.style.transform='';holdStill(false);body.classList.remove('team-flying');teamOpen=false;teamBusy=false;$('#team-link').focus({preventScroll:true})}
$('#team-link').addEventListener('click',e=>{e.preventDefault();openTeam()});
$('#team-close').addEventListener('click',()=>closeTeam());
addEventListener('keydown',e=>{if(e.key==='Escape'&&teamOpen){e.preventDefault();closeTeam()}});
addEventListener('popstate',()=>{if(location.hash==='#team')openTeam(false);else closeTeam(true)});
if(location.hash==='#team')setTimeout(()=>openTeam(false),300);

// A tap on the rabbit takes the logo through to the disc.
$('#hole-top').addEventListener('click',e=>{if(!e.target.closest('.opaque-rabbit'))return;const p=sy()/range();
  scrollTo({top:p<B?TOP()+range()*B+2:document.querySelector('#about').offsetTop,behavior:reduced?'instant':'smooth'})});

let text=null,content=null;
await Promise.race([Promise.all([document.fonts.load(`300 34px "TC Pressura Mono"`),document.fonts.load(`400 16px "ABC Areal Mono"`)]),new Promise(r=>setTimeout(r,2500))]);
layout();
// Around: the line goes round the hole with the rest (contentHole takes it); otherwise it is drawn in.
if(!reduced){text=FLOW==='around'?null:holeText();if(text){body.classList.add('js-text');text.layout()}
  if(FLOW==='around')body.classList.add('js-text');
  content=FLOW==='over'?null:FLOW==='shatter'?contentShatter():FLOW==='ring'?contentShatter(true):contentHole();if(content){body.classList.add('gl-content');content.layout()}}
addEventListener('resize',()=>{layout();content?.layout()});
const glCanvases=[$('#hole-gl'),$('#content-gl')].filter(Boolean);
if(DOOR){if('scrollRestoration' in history)history.scrollRestoration='manual';scrollTo(0,TOP())}
// Behind the door, and down the hole: the black rooms (beyond-rooms.js), where the page has them.
// Out of the last room into the light we are back on the first screen.
const beyond=$('#beyond')?mountBeyond($('#beyond'),{onOut:()=>{holdStill(false);scrollTo(0,TOP())}}):null;
if(DOOR)mountDoorVideo(aboveEl,{reduced,onEnter:done=>beyond.enter(done)});
// Down the hole: once the disc has clicked in, a click on it takes the camera into it until it
// is all the window, black, and we are in the rooms. Leaving them comes back out of the disc.
// A round button lies over the disc once it has clicked in: iOS Safari sends no click for a tap
// on plain text or a section, so a listener on the window alone never heard a tap there.
let discHit=null,falling=false;
if(beyond){
  discHit=document.createElement('button');discHit.className='disc-hit';discHit.type='button';discHit.setAttribute('aria-label','Down the rabbit hole');document.body.append(discHit);
  discHit.addEventListener('click',async e=>{if(falling||teamOpen)return;e.preventDefault();falling=true;discHit.classList.remove('on');holdStill(true);
    await run(0,1,reduced?0:1100,k=>{const sc=Math.pow(42,k*k*k);setCam(sc,(1-sc)*hx,(1-sc)*hy)});
    beyond.enter(()=>{holdStill(false);falling=false},'You went down<br>the rabbit hole.')});
}
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  const dy=scrollY-lastY;lastY=scrollY;vel+=((dt?dy/dt:0)-vel)*(1-Math.exp(-dt*8));
  // Looking up: the fixed layers go down with the page.
  if(DOOR){const off=Math.max(0,TOP()-scrollY);if(off!==lookOff){lookOff=off;placeCanvases();
      aboveEl.classList.toggle('shown',off>0);aboveEl.classList.toggle('drawable',off>=TOP()-2);body.classList.toggle('looking-up',off>0)}}
  const p=clamp(sy()/range()),past=p>=B;
  if(discHit){const on=past&&!lookOff&&!teamOpen&&!falling;if(on!==discHit.classList.contains('on'))discHit.classList.toggle('on',on);
    const st=`${hx-R}px,${hy-R}px,${2*R}px`;if(discHit.dataset.at!==st){discHit.dataset.at=st;Object.assign(discHit.style,{left:hx-R+'px',top:hy-R+'px',width:2*R+'px',height:2*R+'px'})}}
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
  spin.style.transform=`rotate(${angle}deg)`;
  text?.draw();content?.draw();
  requestAnimationFrame(frame)}
requestAnimationFrame(frame);
