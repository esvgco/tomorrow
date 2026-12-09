// The screen above the first one (07.3e): the rabbit's tail, as in 04.15 (door-tail.js), and
// under it a door, a video of a door that opens.
//
// The tail plays under the pointer and plays back when it leaves (a reversed copy, taken up at
// the mirrored moment). A copy that has just been asked to jump is not shown until it has got
// there: the last frame stays meanwhile. Before, the frame the browser had not decoded yet was
// drawn, and the tail jumped or vanished for a moment.
//
// Rubbing takes the tail away and uncovers the door. Once more than half of it is uncovered,
// a click on it opens it (the video plays), and we fly into the black doorway.
const TAIL='assets/video/rabbit-tail-',DT=4.04,DOOR='assets/video/door-opening';
// The tail in its frame: middle and diameter, as shares of the frame.
const TAILAT={x:.494,y:.505,d:.77};
// The door in its frame (768 px): its middle is right of the frame's (the video is not centred),
// and the black doorway once open. In shares of the frame.
const DOORAT={cx:426/768,cy:375/768,w:(556-296)/768,h:(633-117)/768,ox:426/768,oy:385/768};

const load=(v,url)=>fetch(url).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{v.src=URL.createObjectURL(b);v.load()}).catch(()=>{v.src=url});
function video(layer,url){const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.setAttribute('aria-hidden','true');v.className='above-src';
  const webm=v.canPlayType('video/webm; codecs="vp9"');load(v,`${url}.${webm?'webm':'mp4'}`);layer.append(v);return v}

export function mountDoorVideo(layer,{onEnter=()=>{},reduced=false}={}){
  const canvas=layer.querySelector('canvas'),ctx=canvas.getContext('2d');
  const rub=document.createElement('canvas'),rubCtx=rub.getContext('2d'),tail=document.createElement('canvas'),tailCtx=tail.getContext('2d');
  const fwd=video(layer,TAIL+'forward'),back=video(layer,TAIL+'reverse'),door=video(layer,DOOR);
  let w=0,h=0,dpr=1,box=null,dbox=null,brush=38,drawing=null,ready=false,opening=false,over=false,active=fwd,dirty=true,running=false,hasTail=false;

  function layout(){
    w=canvas.clientWidth||innerWidth;h=canvas.clientHeight||innerHeight;dpr=Math.min(2,devicePixelRatio||1);const mobile=innerWidth<650;
    for(const c of [canvas,rub,tail]){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
    for(const c of [ctx,rubCtx,tailCtx])c.setTransform(dpr,0,0,dpr,0,0);
    const S=Math.min(w*(mobile?1.1:.9),h*.8),cx=w/2,cy=h/2;
    box={x:cx-S*TAILAT.x,y:cy-S*TAILAT.y,s:S,cx,cy,r:S*TAILAT.d/2};
    // The door: its frame as tall as most of the tail's round, its middle in the middle.
    const D=box.r*2*.66/DOORAT.h;
    dbox={x:cx-D*DOORAT.cx,y:cy-D*DOORAT.cy,s:D,l:cx-D*DOORAT.w/2,t:cy-D*DOORAT.h/2,dw:D*DOORAT.w,dh:D*DOORAT.h};
    brush=mobile?30:38;hasTail=false;dirty=true;
  }
  function render(){
    ctx.clearRect(0,0,w,h);
    // The door: the video's frame, its near-white ground lifted to white so no square shows.
    // On white first, on whole pixels, a few pixels in from the frame's edge: so its edge leaves
    // no line where the lift would catch half-covered pixels.
    if(door.readyState>=2){const m=4,k=dbox.s/door.videoWidth,x=Math.round(dbox.x+m*k),y=Math.round(dbox.y+m*k),sz=Math.round(dbox.s-2*m*k);
      ctx.fillStyle='#fff';ctx.fillRect(x,y,sz,sz);ctx.drawImage(door,m,m,door.videoWidth-2*m,door.videoHeight-2*m,x,y,sz,sz);
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgb(5,5,5)';ctx.fillRect(x,y,sz,sz);ctx.restore()}
    // The tail, only from a copy that is where it should be.
    const v=!active.seeking&&active.readyState>=2?active:null;
    if(v){tailCtx.globalCompositeOperation='source-over';tailCtx.clearRect(0,0,w,h);tailCtx.drawImage(v,box.x,box.y,box.s,box.s);
      const g=tailCtx.createRadialGradient(box.cx,box.cy,box.r*.9,box.cx,box.cy,box.r*1.03);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');
      tailCtx.globalCompositeOperation='destination-in';tailCtx.fillStyle=g;tailCtx.fillRect(0,0,w,h);hasTail=true}
    if(hasTail){
      // What has been rubbed out is taken out of the tail (again each time: it is idempotent,
      // and the tail kept from an earlier frame has to lose the newest strokes too).
      tailCtx.save();tailCtx.globalCompositeOperation='destination-out';tailCtx.setTransform(1,0,0,1,0,0);tailCtx.drawImage(rub,0,0);tailCtx.restore();
      ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(tail,0,0);ctx.restore()}
    dirty=false;
  }
  const shown=()=>layer.classList.contains('shown');
  function loop(){if(!shown()&&!opening){running=false;fwd.pause();back.pause();return}
    if(dirty||!active.paused||!door.paused)render();requestAnimationFrame(loop)}
  const wake=()=>{if(!running&&(shown()||opening)){running=true;dirty=true;requestAnimationFrame(loop)}};
  new MutationObserver(wake).observe(layer,{attributes:true,attributeFilter:['class']});
  for(const v of [fwd,back,door]){v.addEventListener('loadeddata',()=>{dirty=true;wake()});v.addEventListener('seeked',()=>{dirty=true;wake()})}

  const now=()=>active===fwd?fwd.currentTime:DT-back.currentTime;
  function play(dir){if(reduced)return;const t=Math.max(0,Math.min(DT,now())),to=dir>0?fwd:back,from=dir>0?back:fwd;
    if(active===to&&!to.paused)return;from.pause();to.currentTime=dir>0?t:DT-t;active=to;to.play().catch(()=>{});dirty=true;wake()}
  const inTail=p=>Math.hypot(p.x-box.cx,p.y-box.cy)<box.r;
  const onDoor=p=>p.x>dbox.l&&p.x<dbox.l+dbox.dw&&p.y>dbox.t&&p.y<dbox.t+dbox.dh;
  const setOver=on=>{if(on===over)return;over=on;play(on?1:-1)};

  function line(a,b){rubCtx.strokeStyle='#000';rubCtx.lineWidth=brush;rubCtx.lineCap='round';rubCtx.lineJoin='round';rubCtx.beginPath();rubCtx.moveTo(a.x,a.y);rubCtx.lineTo(b.x,b.y);rubCtx.stroke();dirty=true}
  function coverage(){const m=dbox.dw*.15,x0=Math.max(0,dbox.l-m),y0=Math.max(0,dbox.t-m),x1=Math.min(w,dbox.l+dbox.dw+m),y1=Math.min(h,dbox.t+dbox.dh+m);
    const img=rubCtx.getImageData(Math.floor(x0*dpr),Math.floor(y0*dpr),Math.ceil((x1-x0)*dpr),Math.ceil((y1-y0)*dpr));
    let on=0,all=0;const step=Math.max(2,Math.round(6*dpr));for(let y=0;y<img.height;y+=step)for(let x=0;x<img.width;x+=step){all++;if(img.data[(y*img.width+x)*4+3]>100)on++}
    return all?on/all:0}
  const point=e=>{const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
  canvas.addEventListener('pointerdown',e=>{if(opening||!layer.classList.contains('drawable'))return;const p=point(e);
    if(ready&&onDoor(p)){open();return}
    if(e.pointerType!=='mouse')setOver(true);
    drawing=p;canvas.setPointerCapture(e.pointerId);line(p,{x:p.x+.01,y:p.y});wake()});
  canvas.addEventListener('pointermove',e=>{const p=point(e);canvas.style.cursor=ready&&onDoor(p)?'pointer':'crosshair';
    if(e.pointerType==='mouse'&&!opening)setOver(inTail(p));if(!drawing)return;line(drawing,p);drawing=p});
  canvas.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!drawing)setOver(false)});
  const end=e=>{if(!drawing)return;drawing=null;if(e.pointerType!=='mouse')setOver(false);if(!ready&&coverage()>.55){ready=true;layer.classList.add('door-ready')}};
  canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);

  // The door opens (the video plays), then we fly into the doorway.
  async function open(){
    opening=true;setOver(false);wake();
    if(!reduced){door.currentTime=0;await door.play().catch(()=>{});await new Promise(r=>{const done=()=>r();door.addEventListener('ended',done,{once:true});setTimeout(done,2400)})}
    const ox=dbox.x+dbox.s*DOORAT.ox,oy=dbox.y+dbox.s*DOORAT.oy;layer.style.transformOrigin=`${ox}px ${oy}px`;
    await layer.animate([{transform:'scale(1)'},{transform:'scale(40)'}],{duration:reduced?1:1000,easing:'cubic-bezier(.7,0,.9,.4)',fill:'forwards'}).finished;
    onEnter(()=>{layer.getAnimations().forEach(a=>a.cancel());layer.style.transformOrigin='';clear();opening=false});
  }
  function clear(){rubCtx.clearRect(0,0,w,h);ready=false;layer.classList.remove('door-ready');fwd.pause();back.pause();active=fwd;fwd.currentTime=0;over=false;door.pause();door.currentTime=0;dirty=true;wake()}
  layout();addEventListener('resize',()=>{if(!opening){layout();clear()}});wake();
  return {clear};
}
