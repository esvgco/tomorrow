// 08a: inside the hole, seen through the rabbit's eyes. A dark room; on its walls (the inside of a
// sphere round us) four links, all but invisible: about, projects, contact, exit. A torch follows
// the pointer, or the finger, and the links show where it falls: dark letters on a warm light.
// It starts on "about", so it is clear at once how it works. The eyes open on the room, and blink
// shut again when we leave it.
//
// The room is drawn twice, the same: once dim (white at a few percent on black, and that one is
// what takes the clicks), and once lit (dark on light), shown only inside the torch's circle.
export function mountBurrow(el,{reduced=false,onPick=()=>{}}={}){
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
    const first=dim.querySelector('[data-go="about"]').getBoundingClientRect();x=tx=first.left+first.width/2;y=ty=first.top+first.height/2;aim=[0,0];tilt=[0,0];
    cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
    done?.();await eyes([0,1],900);el.querySelector('[data-go="about"]').focus({preventScroll:true})}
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
