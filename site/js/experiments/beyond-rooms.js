// Behind the door (07.3e), as in 04.11–04.15: black, and in it rooms of white text one behind
// another. Scrolling walks forward. A room grows from small out of the vanishing point, is
// read at its own place off the axis, and goes by. Far ahead is a white point; past the last
// room it is the whole window, and we are back on the first screen. Scrolling back out of the
// first room leaves by the door.
import {clamp,ease} from './shared.js';
const inv=(a,b,v)=>clamp((v-a)/(b-a));
export function mountBeyond(el,{onOut=()=>{}}={}){
  const far=el.querySelector('.beyond-far');
  const rooms=[...el.querySelectorAll('.chamber')].map(r=>({el:r,c:+r.dataset.c,span:+r.dataset.span||1.05,on:null,at:(r.dataset.at||'0,0').split(',').map(Number),narrow:(r.dataset.narrow||r.dataset.at||'0,0').split(',').map(Number)}));
  const max=rooms[rooms.length-1].c;
  // The rooms stay in the window (a sticky stage); under them is an empty track, and how far
  // that is scrolled is how far in we are.
  const stage=document.createElement('div'),track=document.createElement('div');stage.className='beyond-stage';track.className='beyond-track';stage.append(...el.childNodes);el.append(stage,track);el.tabIndex=-1;
  const step=()=>Math.min(700,innerHeight*.62);
  let active=false,since=0,pull=0,done=null,key='',raf=0;
  // The first room says how we came in (through the door, or down the hole), if asked.
  const first=rooms[0]?.el.querySelector('h2'),firstAs=first?.innerHTML;
  function enter(cb,title){if(first)first.innerHTML=title||firstAs;done=cb;active=true;key='';pull=0;since=performance.now();el.hidden=false;track.style.height=(max+.75)*step()+'px';el.scrollTop=0;el.focus({preventScroll:true});cancelAnimationFrame(raf);raf=requestAnimationFrame(draw)}
  function close(){active=false;el.hidden=true;cancelAnimationFrame(raf);done?.()}
  function leave(){if(active)close()}
  // Out into the light: white over everything, back on the first screen, and the white fades.
  function out(){if(!active)return;active=false;const white=document.createElement('div');white.className='beyond-white';document.body.append(white);
    white.animate([{opacity:0},{opacity:1}],{duration:450,fill:'forwards'}).finished.then(()=>{close();onOut();return white.animate([{opacity:1},{opacity:0}],{duration:900,delay:150,fill:'forwards'}).finished}).then(()=>white.remove())}
  el.addEventListener('wheel',e=>{if(el.scrollTop<=0&&e.deltaY<0){pull-=e.deltaY;if(pull>260)leave()}else pull=0},{passive:true});
  {let from=null;el.addEventListener('touchstart',e=>{from=el.scrollTop<=0?e.touches[0].clientY:null},{passive:true});
   el.addEventListener('touchmove',e=>{if(from!=null&&el.scrollTop<=0&&e.touches[0].clientY-from>110)leave()},{passive:true})}
  addEventListener('keydown',e=>{if(active&&e.key==='Escape'){e.preventDefault();leave()}});
  el.querySelector('.beyond-back')?.addEventListener('click',leave);
  el.querySelector('[data-beyond-on]')?.addEventListener('click',out);
  function draw(now){if(!active)return;raf=requestAnimationFrame(draw);
    // Coming in, the first room arrives by itself.
    const p=el.scrollTop/step()-.8*(1-ease(clamp((now-since)/900)));if(p>max+.62){out();return}
    const k=p.toFixed(4)+innerWidth+innerHeight;if(k===key)return;key=k;
    for(const r of rooms){const d=(p-r.c)/r.span,a=Math.abs(d),on=a<1.02;
      if(on!==r.on){r.on=on;r.el.style.display=on?'':'none'}if(!on)continue;
      const size=Math.pow(2,d*1.5),[ax,ay]=innerWidth<650?r.narrow:r.at;
      r.el.style.transform=`translate(${(ax*innerWidth*size).toFixed(1)}px,${(ay*innerHeight*size).toFixed(1)}px) scale(${size.toFixed(4)})`;
      r.el.style.opacity=(d<0?1-ease(inv(.12,.95,a)):1-ease(inv(.3,.8,a))).toFixed(3);r.el.inert=a>.35}
    const t=clamp(p/(max+.6)),need=Math.hypot(innerWidth,innerHeight)/44;
    far.style.transform=`translate(-50%,-50%) scale(${(.18*Math.pow(need/.18,t**5)).toFixed(3)})`;far.style.opacity=(.95*inv(-.3,.05,p)).toFixed(3)}
  return {enter,leave,get active(){return active}};
}
