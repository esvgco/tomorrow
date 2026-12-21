import {clamp,ease,reduced} from './shared.js';
import {MARK_SVG} from '../mark.js';
import {mountBurrow} from './burrow-light.js';
// Study 09 (after the call of 19 Dec): one front page on the new copy.
//   - It opens on the logo; the logo's hole becomes the disc, the rabbit turns round it smoothly,
//     like a record, faster as you scroll (no ticking). The hole is not a way in.
//   - The first line scrolls up through the hole and melts into it, letter by letter. Out of the
//     hole come the first two words of the first heading, and land in their places in it.
//   - After that, each heading arrives with its letters out of order and sorts itself into its
//     words as it reaches the reading position (the third option). All of it is tied to the
//     scroll: a fast scroll finds everything in place, scrolling back undoes it.
//   - As you scroll, the hole goes back behind the text: smaller, and up under the header.
//   - About Us (the team) lies off to one side of the page, Works (the projects) off to the other;
//     the camera travels there and back (as Our Team on the client's site).
// body data-header="plain": the header without the date and the time.
// body data-stop="1" (the option): at the end the hole goes on shrinking until it is the full stop
//   of the last line. body data-egg="1" (the option): the hole can be clicked; inside, a dark room
//   of rabbits seen by a torch, and only a way back out.
// ?hero=1|2|3 and ?contact=1|2|3 pick the copy options.
const $=s=>document.querySelector(s),body=document.body;
const Q=new URL(location.href).searchParams,STOP=!!body.dataset.stop,EGG=!!body.dataset.egg;

// ---------- The copy options ----------
const HEROES=['We see what others overlook, and have the range to make it real.','Built today. Made for tomorrow.','For the ideas hiding in plain sight.'];
const CONTACTS=['Have an idea you can’t stop thinking about? A technology with a use nobody’s tried? Expertise that’s never had the right room? We’d like to hear about it.',
  'Ever thought, “wouldn’t it be useful if…” and never found the people to build it? We’re always looking for ideas worth pursuing and the people who see them.',
  'Some of the best opportunities start as a passing thought. If you’ve noticed one, or you’re the kind of person who builds them, reach out.'];
const heroN=clamp(+Q.get('hero')||1,1,3),contactN=clamp(+Q.get('contact')||1,1,3);
// The type (?font=, or the page's data-font): areal (Areal, Areal Mono: as 07), pressura-mono (GT
// Pressura Mono for the headings, Areal Mono for the text: as 07.3 and 08B), pressura (GT Pressura
// for the headings, GT Pressura Mono for the text). The Pressura files are Grilli Type's trials.
const FONTS={areal:'Areal','pressura-mono':'Pressura Mono',pressura:'Pressura'};
const FONT=FONTS[Q.get('font')]?Q.get('font'):FONTS[body.dataset.font]?body.dataset.font:'areal';body.dataset.font=FONT;
$('#hole-sentence').textContent=HEROES[heroN-1];$('#contact-text').textContent=CONTACTS[contactN-1];
// The switch for the options, bottom left: the page again with the other option.
{const o=$('#options');if(o){const link=(k,n,cur)=>{const u=new URL(location.href);u.searchParams.set(k,n);return `<a href="${u.pathname.split('/').pop()}${u.search}"${n===cur?' aria-current="true"':''}>${n}</a>`};
  const named=(k,v,label,cur)=>{const u=new URL(location.href);u.searchParams.set(k,v);return `<a href="${u.pathname.split('/').pop()}${u.search}"${v===cur?' aria-current="true"':''}>${label}</a>`};
  o.innerHTML=`<span>Hero ${[1,2,3].map(n=>link('hero',n,heroN)).join('')}</span><span>Contact ${[1,2,3].map(n=>link('contact',n,contactN)).join('')}</span><span>Type ${Object.entries(FONTS).map(([v,l])=>named('font',v,l,FONT)).join('')}</span>`+(o.dataset.alt?`<span><a href="${o.dataset.alt}${location.search}">${o.dataset.altLabel}</a></span>`:'')}}

let iw=innerWidth,ih=innerHeight,hx=0,hy=0,R=80,size=28,angle=0,omega=0,vel=0,lastY=scrollY,last=performance.now(),clickAt=-1e9,wasPast=false,recede=0;
const sy=()=>Math.max(0,scrollY);
const sentence=$('#hole-sentence'),spin=$('#hole-spin'),rabbitHost=$('#hole-rabbit'),disc=$('#morph-disc'),logoHole=$('#logo-hole');
// The logo becomes the disc over the first 30% of a window of scroll (A: settled, B: the disc).
const A=.2,B=.36,range=()=>ih*.83;

// ---------- The rabbit: the mark's head, with a white inside (as 08) ----------
rabbitHost.innerHTML=MARK_SVG;
const svg=rabbitHost.querySelector('svg'),bun=svg.querySelector('.mk-bun');bun.removeAttribute('clip-path');
const box=(el,[x,y,w,h])=>{const b=el.getBBox();return b.width>0&&b.height>0?b:{x,y,width:w,height:h}};
const hb=box(svg.querySelector('.mk-hole'),[881.8,1324.1,932.2,190.7]),bb=box(bun,[946,263.8,803.7,1008.7]);
logoHole.setAttribute('viewBox',`${hb.x} ${hb.y} ${hb.width} ${hb.height}`);
Object.entries({cx:hb.x+hb.width/2,cy:hb.y+hb.height/2,rx:hb.width/2-3,ry:hb.height/2-3}).forEach(([k,v])=>$('#logo-hole-back').setAttribute(k,v));$('#logo-hole-path').setAttribute('d',svg.querySelector('#tc-holeshape').getAttribute('d'));
svg.setAttribute('viewBox',`${bb.x} ${bb.y} ${bb.width} ${bb.height}`);
svg.querySelector('.mk-hole')?.remove();svg.querySelector('.mk-sunk')?.remove();
const FACE=.8,GAP=(hb.y+hb.height/2)-(bb.y+bb.height);
const NS='http://www.w3.org/2000/svg',fill=document.createElementNS(NS,'image');fill.setAttribute('href','assets/rabbit-fill.png');
Object.entries({x:bb.x,y:bb.y,width:Math.ceil(bb.width),height:Math.ceil(bb.height),preserveAspectRatio:'none'}).forEach(([k,v])=>fill.setAttribute(k,v));
svg.insertBefore(fill,bun);

let sc=1,chin=0,yLogo=0,rw=0,rh=0,mid=0,L0=1.5,lift=0;
const stage=$('#hole-stage'),top=$('#hole-top');
function layout(){
  iw=innerWidth;ih=innerHeight;const mobile=iw<650;
  hx=iw/2;hy=ih*(mobile?.3:.28);R=Math.round(mobile?Math.min(iw*.13,ih*.075):Math.min(iw*.065,ih*.085));
  size=mobile?22:Math.round(clamp(iw/48,22,30));
  body.style.setProperty('--hx',hx+'px');body.style.setProperty('--hy',hy+'px');body.style.setProperty('--r',R+'px');body.style.setProperty('--sentence-size',size+'px');
  rh=R*1.35;rw=rh*bb.width/bb.height;sc=rh/bb.height;
  Object.assign(rabbitHost.style,{width:rw+'px',height:rh+'px',left:-rw/2+'px',top:(-R-FACE*rh)+'px'});
  chin=hy-R+(1-FACE)*rh;yLogo=chin+GAP*sc;
  mid=(chin-rh+yLogo+hb.height*sc/2)/2;L0=mobile?1.75:1.95;lift=ih*.45-mid;
  hero.layout();words.layout();for(const h of scrambled)h.layout();
}

// ---------- Where the hole is ----------
// As the page goes on, the hole goes back behind the text: smaller, and up, so that the rabbit's
// ears end just under the header. With data-stop, at the end it goes on to the full stop.
// Returns [scale, x, y] of the hole's middle.
let stopK=0,stopAt=null;
function holeNow(){const e=ease(recede),g=1-.58*e,cyT=(iw<650?56:68)+g*(R+FACE*rh),cy=hy+(cyT-hy)*e;
  if(!STOP||stopK<=0||!stopAt)return [g,hx,cy];
  const k=ease(stopK),g1=stopAt.r/R;return [Math.exp(Math.log(g)+(Math.log(g1)-Math.log(g))*k),hx+(stopAt.x-hx)*k,cy+(stopAt.y-cy)*k]}
function hole(p,now){
  const f1=ease(clamp(p/A)),f2=ease(clamp((p-A)/(B-A)));
  const W0=hb.width*sc,H0=hb.height*sc,w=W0+(2*R-W0)*f2,h=H0+(2*R-H0)*f2,cy=yLogo+(hy-yLogo)*f2;
  const L=1+(L0-1)*(1-f1),t=`translate(${hx*(1-L)}px,${mid*(1-L)+lift*(1-f1)}px) scale(${L})`;
  const [g,x,y]=holeNow(),back=(g<1||x!==hx||y!==hy)?`translate(${(x-hx*g).toFixed(2)}px,${(y-hy*g).toFixed(2)}px) scale(${g.toFixed(5)}) `:'';
  const tt=cam+back+t;stage.style.transform=tt;top.style.transform=tt;
  // The click as the disc closes: a small pulse.
  const k=clamp((now-clickAt)/320),s=1+.035*(k<1?Math.sin(Math.PI*k)*(1-k):0);
  Object.assign(disc.style,{width:w*s+'px',height:h*s+'px',transform:`translate(${hx-w*s/2}px,${cy-h*s/2}px)`});
  Object.assign(logoHole.style,{width:W0+'px',height:H0+'px',transform:`translate(${hx-W0/2}px,${yLogo-H0/2}px)`,opacity:(1-f1).toFixed(3)});
}

// ---------- The header ----------
{const date=$('#hd-date'),clock=$('#hd-clock');const tick=()=>{const d=new Date();if(date)date.textContent=d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  if(clock)clock.textContent=d.toLocaleTimeString('en-GB',{hour12:false})};tick();const next=()=>setTimeout(()=>{tick();next()},1000-Date.now()%1000+5);next()}
for(const a of document.querySelectorAll('.hole-header a[href^="#"]:not([data-panel])'))a.addEventListener('click',e=>{const t=document.querySelector(a.getAttribute('href'));if(!t)return;e.preventDefault();
  scrollTo({top:a.getAttribute('href')==='#beginning'?0:t.offsetTop,behavior:reduced?'instant':'smooth'})});

// ---------- The letters: one layer over the window, inverted as the rest of the text ----------
const layer=document.createElement('div');layer.className='v9-letters';layer.setAttribute('aria-hidden','true');document.body.append(layer);
// Spans for a piece of text set as `el` sets it, each with its place in the window when `el` is
// where it is now (later: plus however far the page has moved since).
function spansOf(el,text,{wrapAt=null}={}){
  const probe=el.cloneNode(false);probe.removeAttribute('id');probe.style.visibility='hidden';probe.style.pointerEvents='none';
  if(wrapAt)probe.style.width=wrapAt+'px';el.after(probe);
  const ws=text.trim().split(/\s+/),out=[];
  ws.forEach((w,wi)=>{const wspan=document.createElement('span');wspan.style.whiteSpace='nowrap';for(const ch of w){const s=document.createElement('span');s.textContent=ch;wspan.append(s)}probe.append(wspan);if(wi<ws.length-1)probe.append(' ')});
  const at=sy(),all=[...probe.querySelectorAll('span>span')];
  all.forEach((s,i)=>{const r=s.getBoundingClientRect(),w=s.parentNode.getBoundingClientRect();out.push({ch:s.textContent,x:r.left+r.width/2,y:r.top+r.height/2+at,w:r.width,h:r.height,i,order:i/Math.max(1,all.length-1),word:[...probe.children].indexOf(s.parentNode),wx:w.left+w.width/2})});
  const cs=getComputedStyle(el);probe.remove();return {L:out,font:cs.font,ls:cs.letterSpacing}}

// ---------- 1. The first line melts into the hole ----------
// It scrolls up at the page's speed (it is never held). As it nears the hole its letters go in,
// in reading order: each straight to the hole's middle, smaller as it goes down, as into depth.
const meltFrom=()=>hy+R*1.25+ih*.24,meltTo=()=>hy+R*1.25;     // where the line's middle is as the first and the last letter go
const lineY=()=>ih*.84-sy();                                   // the line's middle, scrolling with the page
const meltEnd=()=>ih*.84-meltTo();                              // the scroll at which the last letter is in
const hero=(()=>{let L=[],els=[];
  return {layout(){for(const e of els)e.remove();els=[];const {L:l,font,ls}=spansOf(sentence,sentence.textContent);L=l;
      const y0=L.length?(Math.min(...L.map(a=>a.y-a.h/2))+Math.max(...L.map(a=>a.y+a.h/2)))/2:0;
      for(const a of L){a.dy=a.y-y0;const s=document.createElement('span');s.textContent=a.ch;s.style.font=font;s.style.letterSpacing=ls;layer.append(s);els.push(s);a.el=s}},
    draw(){if(!L.length)return;const y=lineY(),k=(meltFrom()-y)/(meltFrom()-meltTo());
      if(k>1.05){for(const a of L)a.el.style.visibility='hidden';return}
      const [g,cx,cy]=holeNow();
      for(const a of L){const f=ease(clamp((k-a.order*.55)/.45)),fx=a.x,fy=y+a.dy;
        a.el.style.visibility=f>=1?'hidden':'';
        const x=fx+(cx-fx)*f,yy=fy+(cy-fy)*f,s=Math.pow(1-f,1.6);
        a.el.style.transform=`translate(${(x-a.w/2).toFixed(1)}px,${(yy-a.h/2).toFixed(1)}px) scale(${s.toFixed(3)})`;a.el.style.opacity=(1-ease(clamp((f-.75)/.25))).toFixed(3)}}}})();

// ---------- 2. Two words come out of the hole into the first heading ----------
// The heading comes up with a space where its first two words go; once the line has gone in,
// they come out of the hole, small, and grow into those spaces as the heading reaches its place.
const firstHead=$('#about h2');
const words=(()=>{let fly=[],gaps=[];
  const parts=firstHead.textContent.trim().split(/\s+/),two=parts.slice(0,2);
  firstHead.innerHTML=two.map(w=>`<span class="gap">${w}</span>`).join(' ')+' '+parts.slice(2).join(' ');
  gaps=[...firstHead.querySelectorAll('.gap')];
  for(const w of two){const s=document.createElement('span');s.textContent=w;layer.append(s);fly.push({el:s})}
  return {layout(){const cs=getComputedStyle(firstHead);fly.forEach(f=>{f.el.style.font=cs.font;f.el.style.letterSpacing=cs.letterSpacing})},
    draw(){const T=firstHead.getBoundingClientRect().top,k=clamp((ih*.78-T)/(ih*.4)),done=sy()>=meltEnd()-2;
      const [g,cx,cy]=holeNow();
      fly.forEach((f,i)=>{const r=gaps[i].getBoundingClientRect(),e=ease(clamp((k-i*.12)/.88));
        const show=done&&e>0&&e<1;f.el.style.visibility=show?'':'hidden';gaps[i].classList.toggle('in',done&&e>=1);
        if(!show)return;const tx=r.left+r.width/2,ty=r.top+r.height/2,x=cx+(tx-cx)*e,y=cy+(ty-cy)*e-Math.sin(Math.PI*e)*R*.35*(i?1:1.4),s=.08+.92*e;
        f.el.style.transform=`translate(${(x-r.width/2).toFixed(1)}px,${(y-r.height/2).toFixed(1)}px) scale(${s.toFixed(3)})`;f.el.style.opacity=clamp(e*5).toFixed(3)})}}})();

// ---------- 3. Every other heading sorts itself out ----------
// The heading comes up with the letters of each word out of order (the full stops and commas stay
// where they are), and as it rises to the reading position they change places, one by one, each
// going over or under the others, until the words are right.
function shuffle(n,seed){const a=[...Array(n).keys()];let s=seed;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
  for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  if(n>1&&a.every((v,i)=>v===i))[a[0],a[1]]=[a[1],a[0]];return a}
function scrambler(h,seed){
  const lines=h.innerHTML.split(/<br\s*\/?>/i).map(t=>t.trim());let n=0;
  h.innerHTML=lines.map(line=>line.split(/\s+/).map(w=>`<span class="sw">${[...w].map(c=>`<span class="sl">${c}</span>`).join('')}</span>`).join(' ')).join('<br>');
  const ws=[...h.querySelectorAll('.sw')].map((w,wi)=>{const ls=[...w.children],movable=ls.map((l,i)=>/[\p{L}\p{N}]/u.test(l.textContent)?i:-1).filter(i=>i>=0);
    return {ls,movable,perm:shuffle(movable.length,seed+wi*97),dx:[],wi}});
  const N=ws.reduce((a,w)=>a+w.movable.length,0);
  return {layout(){for(const l of h.querySelectorAll('.sl'))l.style.transform='';
      for(const w of ws){const xs=w.ls.map(l=>l.offsetLeft),wd=w.ls.map(l=>l.offsetWidth);w.dx=w.ls.map(()=>0);
        // The scrambled word: the movable letters in shuffled order in the movable slots, packed by
        // their own widths from where the first movable letter starts.
        const slotsStart=xs[w.movable[0]]??0;let x=slotsStart;const order=w.perm.map(p=>w.movable[p]);
        order.forEach(li=>{w.dx[li]=x-xs[li];x+=wd[li]})}},
    // Read scrambled low on the window; sorted, word after word, on the way up to the reading
    // position (a third of the way down).
    draw(){const T=h.getBoundingClientRect().top,k=Math.max(clamp((ih*.74-T)/(ih*.36)),atEnd(.25)),nw=ws.length;
      for(const w of ws)for(const li of w.movable){const d=nw>1?w.wi/(nw-1)*.45:0,e=ease(clamp((k-d)/.55)),dx=w.dx[li]*(1-e),lift=w.dx[li]===0?0:Math.sin(Math.PI*e)*(w.dx[li]>0?-.16:.16);
        w.ls[li].style.transform=e>=1?'':`translate(${dx.toFixed(1)}px,${lift.toFixed(3)}em)`}}}}
// At the end of the page (however tall the window), everything has to have arrived: 0 → 1 over
// the last `f` of a window of scroll.
const atEnd=f=>clamp(1-(document.documentElement.scrollHeight-ih-sy())/(ih*f));
const scrambled=[...document.querySelectorAll('main h2.sort')].map((h,i)=>scrambler(h,11+i*31));

// ---------- The full stop (data-stop) ----------
// The last line's own full stop is kept (its room in the line) but not drawn; a mark of no
// height sits on its baseline, so the dot can be put exactly where the full stop's dot would be.
const stopEl=STOP?[...document.querySelectorAll('#contact h2 .sl')].reverse().find(l=>l.textContent==='.'):null;
if(stopEl){stopEl.classList.add('stop');stopEl.insertAdjacentHTML('beforeend','<i class="base"></i>')}
function measureStop(){if(!stopEl)return;const r=stopEl.getBoundingClientRect(),b=stopEl.querySelector('.base').getBoundingClientRect(),fs=parseFloat(getComputedStyle(stopEl).fontSize);
  // The dot of Areal's full stop: about .14em across, sitting on the baseline.
  stopAt={x:r.left+r.width*.5,y:b.top-fs*.07,r:fs*.07}}

// ---------- The camera, and the pages off to the sides ----------
let cam='',flowAt=[];
function setCam(s,tx,ty){const still=s===1&&Math.abs(tx)<.01&&Math.abs(ty)<.01;cam=still?'':`translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${s.toFixed(5)}) `;
  const hd=$('.hole-header');hd.style.transformOrigin='0 0';hd.style.transform=cam;layer.style.transformOrigin='0 0';layer.style.transform=cam;
  for(const [el,r] of flowAt){el.style.transformOrigin='0 0';el.style.transform=still?'':`translate(${(tx+(s-1)*r.left).toFixed(2)}px,${(ty+(s-1)*r.top).toFixed(2)}px) scale(${s.toFixed(5)})`}}
function holdStill(on){if(on){flowAt=[[document.querySelector('main'),document.querySelector('main').getBoundingClientRect()]];document.documentElement.style.overflow='hidden'}
  else{setCam(1,0,0);flowAt.forEach(([el])=>{el.style.transform='';el.style.transformOrigin=''});flowAt=[];document.documentElement.style.overflow=''}}
function run(a,b,ms,f){return new Promise(res=>{if(reduced||ms<=0){f(b);res();return}const t0=performance.now();
  const step=now=>{const k=clamp((now-t0)/ms);f(a+(b-a)*k);if(k<1)requestAnimationFrame(step);else res()};requestAnimationFrame(step)})}
// A page off the side lies far off on the same plane, along a diagonal (dx, dy: ±1). Going there
// the camera travels to it, drawing back to 0.7 of its size on the way and coming close again as
// it arrives (1.5s, as on the client's site). About Us is up and to the right; Works down and to the left.
const panels={};let panelOpen=null,panelBusy=false;
for(const el of document.querySelectorAll('.side-page')){const [dx,dy]=el.dataset.dir.split(',').map(Number);panels[el.id]={el,dx,dy}}
function pose(p,i){const W=innerWidth,H=innerHeight,reach=1.43*Math.max(W,H)/Math.SQRT2,d=((1-Math.cos(2*Math.PI*i))/2)**.7,s=.7**d,a=(1-Math.cos(Math.PI*i))/2;
  const cx=W/2+p.dx*reach*a,cy=H/2+p.dy*reach*a,tx=W/2-s*cx,ty=H/2-s*cy;setCam(s,tx,ty);
  p.el.style.transformOrigin='0 0';p.el.style.transform=i>=1?'':`translate(${(tx+s*p.dx*reach).toFixed(2)}px,${(ty+s*p.dy*reach).toFixed(2)}px) scale(${s.toFixed(5)})`}
async function openPanel(id,push=true){const p=panels[id];if(!p||panelOpen||panelBusy)return;panelBusy=true;panelOpen=id;holdStill(true);p.el.hidden=false;p.el.scrollTop=0;pose(p,0);body.classList.add('panel-flying');
  if(push&&location.hash!=='#'+id)history.pushState({panel:id},'','#'+id);
  await run(0,1,1500,i=>pose(p,i));body.classList.add('panel-open');body.classList.remove('panel-flying');p.el.querySelector('.side-close').focus({preventScroll:true});panelBusy=false}
async function closePanel(viaHistory=false){const id=panelOpen,p=panels[id];if(!p||panelBusy)return;panelBusy=true;body.classList.remove('panel-open');body.classList.add('panel-flying');
  if(!viaHistory&&location.hash==='#'+id)history.back();
  await run(1,0,1500,i=>pose(p,i));p.el.hidden=true;p.el.style.transform='';holdStill(false);body.classList.remove('panel-flying');panelOpen=null;panelBusy=false;document.querySelector(`[data-panel="${id}"]`)?.focus({preventScroll:true})}
for(const a of document.querySelectorAll('[data-panel]'))a.addEventListener('click',e=>{e.preventDefault();if(panelOpen===a.dataset.panel)closePanel();else if(!panelOpen)openPanel(a.dataset.panel)});
for(const b of document.querySelectorAll('.side-close'))b.addEventListener('click',()=>closePanel());
addEventListener('keydown',e=>{if(e.key==='Escape'&&panelOpen){e.preventDefault();closePanel()}});
addEventListener('popstate',()=>{const id=location.hash.slice(1);if(panels[id])openPanel(id,false);else if(panelOpen)closePanel(true)});
if(panels[location.hash.slice(1)])setTimeout(()=>openPanel(location.hash.slice(1),false),300);

// ---------- The easter egg (data-egg): down the hole, a room of rabbits, and only a way back ----------
const fadeLayers=()=>[document.querySelector('main'),layer,$('.hole-header'),$('#options')].filter(Boolean);
function fadeText(to,ms){const from=to?0:1;return run(0,1,ms,k=>{const o=(from+(to-from)*ease(k)).toFixed(3);for(const el of fadeLayers())el.style.opacity=to===1&&k>=1?'':o})}
function rabbitSink(d,r){const cx=rw/2,cy=R+FACE*rh-d,m=`radial-gradient(circle at ${cx.toFixed(1)}px ${cy.toFixed(1)}px,transparent ${r.toFixed(1)}px,#000 ${(r+1).toFixed(1)}px)`;
  rabbitHost.style.webkitMaskImage=m;rabbitHost.style.maskImage=m;rabbitHost.style.transform=`translateY(${d.toFixed(1)}px)`}
function rabbitBack(){rabbitHost.style.transform='';rabbitHost.style.webkitMaskImage='';rabbitHost.style.maskImage=''}
const burrow=EGG&&$('#burrow')?mountBurrow($('#burrow'),{reduced,rabbits:{bbox:[bb.x,bb.y,bb.width,bb.height]},onPick:()=>{}}):null;
let discHit=null,falling=false;
if(burrow){discHit=document.createElement('button');discHit.className='disc-hit';discHit.type='button';discHit.setAttribute('aria-label','Down the rabbit hole');document.body.append(discHit);
  discHit.addEventListener('click',async e=>{if(falling||panelOpen)return;e.preventDefault();falling=true;discHit.classList.remove('on');holdStill(true);
    const [g,cx,cy]=holeNow(),r0=R-(1-FACE)*rh-2,all=rh*1.15,fade=fadeText(0,reduced?0:420);
    await run(0,1,reduced?0:750,k=>rabbitSink(ease(k)*all,r0+(R-r0)*ease(clamp(k*3))));await fade;
    const big=Math.max(42,Math.hypot(iw,ih)/(R*g)*1.15);
    await run(0,1,reduced?0:900,k=>{const s=Math.pow(big,k*k*k);setCam(s,(1-s)*cx,(1-s)*cy)});
    await burrow.open(()=>{holdStill(false);rabbitBack();fadeText(1,0)});falling=false})}

// ---------- The frame ----------
await Promise.race([Promise.all([document.fonts.load(`400 16px "ABC Areal Mono"`),document.fonts.load(`400 26px "ABC Areal"`),
  ...(FONT==='areal'?[]:[document.fonts.load(`300 26px "TC Pressura Mono"`),document.fonts.load(`300 26px "TC Pressura"`),document.fonts.load(`400 16px "TC Pressura Mono"`)])]),new Promise(r=>setTimeout(r,2500))]);
layout();body.classList.add('js-text');measureStop();
addEventListener('resize',()=>{layout();measureStop()});
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  const dy=scrollY-lastY;lastY=scrollY;vel+=((dt?dy/dt:0)-vel)*(1-Math.exp(-dt*8));
  const p=clamp(sy()/range()),past=p>=B;
  if(past&&!wasPast&&!reduced)clickAt=now;wasPast=past;
  body.classList.toggle('past-logo',p>.02);
  recede=clamp((sy()-meltEnd())/(ih*.6));
  if(STOP&&stopEl){measureStop();stopK=atEnd(.5)}
  // The rabbit turns like a record: on its own once the disc has clicked in, faster while
  // scrolling down, a little backwards while scrolling up. Smoothly, no ticking.
  if(past&&!reduced){const up=ease(clamp((now-clickAt)/700)),target=(14+(vel>0?vel*.09:vel*.045))*up;omega+=(target-omega)*(1-Math.exp(-dt*3));angle+=omega*dt}
  else{omega=0;const home=Math.round(angle/360)*360;angle+=(home-angle)*(1-Math.exp(-dt*7));if(Math.abs(home-angle)<.05)angle=home}
  hole(p,now);spin.style.transform=`rotate(${angle.toFixed(2)}deg)`;
  // The full stop: the rabbit goes down into the hole first, then the hole closes to the dot.
  if(STOP&&!falling){const k=clamp(stopK*2.2);if(k>0)rabbitSink(ease(k)*rh*1.15,(R-(1-FACE)*rh-2)+((1-FACE)*rh+2)*ease(clamp(k*3)));else if(rabbitHost.style.maskImage)rabbitBack()}
  if(discHit){const [g,x,y]=holeNow(),on=past&&!panelOpen&&!falling&&stopK<=0;discHit.classList.toggle('on',on);
    if(on)Object.assign(discHit.style,{left:x-R*g+'px',top:y-R*g+'px',width:2*R*g+'px',height:2*R*g+'px'})}
  if(!panelOpen&&!falling){hero.draw();words.draw();for(const h of scrambled)h.draw()}
  requestAnimationFrame(frame)}
requestAnimationFrame(frame);
