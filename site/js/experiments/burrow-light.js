// 08a: inside the hole, seen through the rabbit's eyes. A dark room; on its walls (the inside of a
// sphere round us) four links, all but invisible: about, projects, contact, exit. A torch follows
// the pointer, or the finger, and the links show where it falls: dark letters on a warm light.
// It starts on "about", so it is clear at once how it works. The eyes open on the room, and blink
// shut again when we leave it.
//
// The room is drawn twice, the same: once dim (white at a few percent on black, and that one is
// what takes the clicks), and once lit (dark on light), shown only inside the torch's circle.
// rabbits: {bbox:[x,y,w,h]} of the logo's head (#tc-bun on the page) to fill the room with
// rabbits' heads (08A.2, 08A.3): black outlines only, on the same walls as the links, all round
// them and on past the edges of the window. In the dark they are the colour of the dark; only
// the torch shows them.
import {iris} from './light-room.js';
function addRabbits(room,[bx,by,bw,bh],white=false){
  const links=[...room.querySelectorAll('a')].map(a=>[parseFloat(a.style.getPropertyValue('--a')),parseFloat(a.style.getPropertyValue('--b'))]);
  const NS='http://www.w3.org/2000/svg',rnd=(n=>()=>{n=(n*16807)%2147483647;return n/2147483647})(7);
  let made=0,tries=0;const placed=[];
  while(made<130&&tries<4000){tries++;
    // Denser toward the middle of the view, thinning out past its edges.
    const u=rnd()*2-1,v=rnd()*2-1,a=Math.sign(u)*Math.pow(Math.abs(u),1.35)*80,b=Math.sign(v)*Math.pow(Math.abs(v),1.2)*40;
    // Not over a link: a clear field round each, wider across than up and down.
    if(links.some(([la,lb])=>Math.hypot((a-la)/1.9,b-lb)<12))continue;
    // Not on top of another rabbit either.
    if(placed.some(([pa,pb])=>Math.hypot((a-pa)*.8,b-pb)<7.5))continue;placed.push([a,b]);
    const h=70+rnd()*110,tilt=(rnd()*2-1)*14,svg=document.createElementNS(NS,'svg');
    svg.setAttribute('viewBox',`${bx} ${by} ${bw} ${bh}`);svg.setAttribute('class',Math.abs(a*.42)<15&&Math.abs(b*2.3)<26?'bun near-col':'bun');// near-col: on a phone it would sit on the column of links
    svg.setAttribute('aria-hidden','true');
    // On white (08A.5) each head is filled white, as the logo's, so the ones behind do not show through.
    if(white){const im=document.createElementNS(NS,'image');im.setAttribute('href','assets/rabbit-fill.png');
      Object.entries({x:bx,y:by,width:Math.ceil(bw),height:Math.ceil(bh),preserveAspectRatio:'none'}).forEach(([k,v])=>im.setAttribute(k,v));svg.append(im)}
    const use=document.createElementNS(NS,'use');use.setAttribute('href','#tc-bun');svg.append(use);
    svg.style.cssText=`--a:${a.toFixed(1)}deg;--b:${b.toFixed(1)}deg;--t:${tilt.toFixed(1)}deg;height:${h.toFixed(0)}px;width:${(h*bw/bh).toFixed(0)}px`;
    room.prepend(svg);made++}
}
// light (08A.5): the same room on white, the rabbits and the links plain black, no torch and no
// eyes: we come into it out of the black, and leave it through the black again, toward the link.
export function mountBurrow(el,{reduced=false,onPick=()=>{},rabbits=null,light=false}={}){
  if(rabbits)addRabbits(el.querySelector('.burrow-room'),rabbits.bbox,light);
  if(light)return mountLight(el,{reduced,onPick});
  const dim=el.querySelector('.burrow-room'),lit=dim.cloneNode(true);lit.classList.add('lit');lit.setAttribute('aria-hidden','true');
  lit.querySelectorAll('a,button').forEach(a=>{a.tabIndex=-1});
  const litWrap=document.createElement('div');litWrap.className='burrow-light';litWrap.append(lit);dim.after(litWrap);
  const lids=document.createElement('div');lids.className='burrow-lids';lids.innerHTML='<i></i><i></i>';el.append(lids);
  let open=false,raf=0,done=null,x=0,y=0,tx=0,ty=0,tilt=[0,0],aim=[0,0];
  const R=()=>Math.max(110,Math.min(innerWidth,innerHeight)*.19);
  // The room turns a little toward where the torch is, as a head would.
  function place(){for(const room of [dim,lit])room.style.transform=`rotateY(${tilt[0].toFixed(2)}deg) rotateX(${tilt[1].toFixed(2)}deg)`}
  function frame(){if(!open)return;raf=requestAnimationFrame(frame);
    x+=(tx-x)*.18;y+=(ty-y)*.18;tilt[0]+=(aim[0]-tilt[0])*.08;tilt[1]+=(aim[1]-tilt[1])*.08;
    el.style.setProperty('--tx',x.toFixed(1)+'px');el.style.setProperty('--ty',y.toFixed(1)+'px');el.style.setProperty('--tr',R()+'px');place()}
  function aimAt(px,py){tx=px;ty=py;aim=[(px/innerWidth-.5)*-10,(py/innerHeight-.5)*8]}
  el.addEventListener('pointermove',e=>aimAt(e.clientX,e.clientY));
  el.addEventListener('pointerdown',e=>aimAt(e.clientX,e.clientY));
  // Eyes: two lids, opening from the middle line, or closing onto it.
  // Eyes: two lids meeting on the middle line. o: 0 shut, 1 open (each lid gone off its edge).
  function eyes([o0,o1],ms){const [a,b]=lids.children,opt={duration:reduced?1:ms,fill:'forwards',easing:'cubic-bezier(.45,0,.2,1)'};return Promise.all([
    a.animate([{transform:`translateY(${-o0*100}%)`},{transform:`translateY(${-o1*100}%)`}],opt).finished,
    b.animate([{transform:`translateY(${o0*100}%)`},{transform:`translateY(${o1*100}%)`}],opt).finished])}
  async function openRoom(cb){done=cb;open=true;el.hidden=false;document.documentElement.classList.add('in-burrow');
    // The torch starts on "about".
    const first=(dim.querySelector('[data-go="about"]')||dim.querySelector('[data-go]')).getBoundingClientRect();x=tx=first.left+first.width/2;y=ty=first.top+first.height/2;aim=[0,0];tilt=[0,0];
    cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
    done?.();await eyes([0,1],900);(el.querySelector('[data-go="about"]')||el.querySelector('[data-go]')).focus({preventScroll:true})}
  async function close(go){if(!open)return;await eyes([1,0],380);open=false;cancelAnimationFrame(raf);el.hidden=true;document.documentElement.classList.remove('in-burrow');
    onPick(go);// Waking up: the page, eyes opening again on it.
    const wake=document.createElement('div');wake.className='burrow-lids wake';wake.innerHTML='<i></i><i></i>';document.body.append(wake);
    const [a,b]=wake.children;await Promise.all([a.animate([{transform:'translateY(0)'},{transform:'translateY(-100%)'}],{duration:reduced?1:700,fill:'forwards',easing:'cubic-bezier(.45,0,.2,1)'}).finished,
      b.animate([{transform:'translateY(0)'},{transform:'translateY(100%)'}],{duration:reduced?1:700,fill:'forwards',easing:'cubic-bezier(.45,0,.2,1)'}).finished]);wake.remove()}
  el.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(!a)return;e.preventDefault();const go=a.dataset.go;
    close(go)});
  addEventListener('keydown',e=>{if(open&&e.key==='Escape'){e.preventDefault();close('exit')}});
  return {open:openRoom,close,isOpen:()=>open};
}

function mountLight(el,{reduced,onPick}){
  el.classList.add('light');const room=el.querySelector('.burrow-room');
  let open=false,busy=false,raf=0,tilt=[0,0],aim=[0,0];
  function frame(){if(!open)return;raf=requestAnimationFrame(frame);tilt[0]+=(aim[0]-tilt[0])*.08;tilt[1]+=(aim[1]-tilt[1])*.08;
    room.style.transform=`rotateY(${tilt[0].toFixed(2)}deg) rotateX(${tilt[1].toFixed(2)}deg)`}
  const aimAt=(px,py)=>{aim=[(px/innerWidth-.5)*-10,(py/innerHeight-.5)*8]};
  el.addEventListener('pointermove',e=>aimAt(e.clientX,e.clientY));
  async function openRoom(done){open=true;el.hidden=false;document.documentElement.classList.add('in-burrow');el.style.transform='';tilt=[0,0];aim=[0,0];
    cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);done?.();
    // Out of the black into the white room.
    await iris(95,0,1,reduced?0:900,reduced);el.querySelector('[data-go="about"]')?.focus({preventScroll:true})}
  async function close(go,a){if(!open||busy)return;busy=true;
    // Toward the link, and the black closes in round it.
    const r=a?a.getBoundingClientRect():null,cx=r?r.left+r.width/2:innerWidth/2,cy=r?r.top+r.height/2:innerHeight/2;
    el.style.transformOrigin=`${cx}px ${cy}px`;
    const black=document.createElement('div');black.className='lr-iris';black.style.zIndex=96;black.style.opacity='0';document.body.append(black);
    await Promise.all([el.animate([{transform:'scale(1)'},{transform:'scale(5)'}],{duration:reduced?1:800,easing:'cubic-bezier(.7,0,.9,.35)',fill:'forwards'}).finished,
      black.animate([{opacity:0},{opacity:0,offset:.35},{opacity:1}],{duration:reduced?1:800,easing:'ease-in',fill:'forwards'}).finished]);
    open=false;cancelAnimationFrame(raf);el.getAnimations().forEach(x=>x.cancel());el.hidden=true;document.documentElement.classList.remove('in-burrow');onPick(go);
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));black.remove();
    await iris(96,0,1,reduced?0:850,reduced);busy=false}
  el.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(!a)return;e.preventDefault();close(a.dataset.go,a)});
  addEventListener('keydown',e=>{if(open&&e.key==='Escape'){e.preventDefault();close('exit',el.querySelector('[data-go="exit"]'))}});
  return {open:openRoom,close:go=>close(go),isOpen:()=>open};
}
