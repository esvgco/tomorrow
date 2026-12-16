// 08A.4: through the hole and out the other side. We go into the hole on the page, pass through
// the black, and come out into a light room: the links stand on it, each over a hole of its own,
// the logo's oval. A link takes us down its hole, through the black again, and out onto the page at
// that place. The black is only ever passed through, never stopped in.
//
// Coming out is a circle of light opening from the middle of the black (as the end of a tunnel
// seen from inside it); going down a link's hole is the camera going into that oval until it is
// all black, and then the same circle of light opening onto the page.
import {clamp,ease} from './shared.js';
// The black, and a circle of light opening in it from the middle, or closing.
export function iris(z,from,to,ms,reduced){
  const el=document.createElement('div');el.className='lr-iris';el.style.zIndex=z;document.body.append(el);
  const R=Math.hypot(innerWidth,innerHeight)/2+4;
  return new Promise(res=>{if(reduced){el.remove();res();return}const t0=performance.now();
    const step=now=>{const k=clamp((now-t0)/ms),e=from+(to-from)*ease(k),r=(e*R).toFixed(1);
      const m=`radial-gradient(circle at 50% 50%,transparent ${r}px,#000 ${(+r+1.5).toFixed(1)}px)`;el.style.webkitMaskImage=m;el.style.maskImage=m;
      if(k<1)requestAnimationFrame(step);else{el.remove();res()}};requestAnimationFrame(step)})}
export function mountLightRoom(el,{reduced=false,onPick=()=>{},holeBox=[0,0,1,1]}={}){
  // Each link's hole: the logo's own, drawn from the path the page already has.
  for(const svg of el.querySelectorAll('.lr-hole'))svg.setAttribute('viewBox',holeBox.join(' '));
  let open=false,busy=false;
  async function openRoom(done){open=true;el.hidden=false;document.documentElement.classList.add('in-lightroom');el.style.transform='';done?.();
    // Out of the black into the light.
    await iris(95,0,1,reduced?0:900,reduced);el.querySelector('[data-go="about"]')?.focus({preventScroll:true})}
  async function pick(a){if(busy)return;busy=true;const go=a.dataset.go,h=a.querySelector('.lr-hole').getBoundingClientRect(),cx=h.left+h.width/2,cy=h.top+h.height/2;
    // Down this hole: into the oval until it is all the window.
    el.style.transformOrigin=`${cx}px ${cy}px`;
    await el.animate([{transform:'scale(1)'},{transform:'scale(60)'}],{duration:reduced?1:950,easing:'cubic-bezier(.7,0,.9,.35)',fill:'forwards'}).finished;
    // All black for an instant (the room hides behind it), and out onto the page.
    const black=document.createElement('div');black.className='lr-iris';black.style.zIndex=96;document.body.append(black);
    el.getAnimations().forEach(x=>x.cancel());el.hidden=true;open=false;document.documentElement.classList.remove('in-lightroom');onPick(go);
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));black.remove();
    await iris(96,0,1,reduced?0:850,reduced);busy=false}
  el.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(!a)return;e.preventDefault();pick(a)});
  addEventListener('keydown',e=>{if(open&&e.key==='Escape'){e.preventDefault();pick(el.querySelector('[data-go="exit"]'))}});
  return {open:openRoom,isOpen:()=>open};
}
