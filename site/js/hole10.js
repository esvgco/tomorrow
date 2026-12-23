// 10: the front page. The page scrolls by itself: there is no scroll handler and no work per
// frame. Two observers say where the reader is; what follows runs on its own time, in animations
// the browser can run off the main thread.
const $ = s => document.querySelector(s), root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(.5,0,.15,1)';
const play = (el, frames, duration, opt) => el.animate(frames, {duration: reduced ? 0 : duration, easing: EASE, ...opt}).finished;

// ---------- The first line: one of two (?hero=rotating|static) ----------
const hero = new URLSearchParams(location.search).get('hero') === 'static' ? 'static' : 'rotating';
for (const el of document.querySelectorAll('[data-hero]')) el.hidden = el.dataset.hero !== hero;
for (const a of document.querySelectorAll('.switch a')) if (a.textContent === hero) a.setAttribute('aria-current', 'true');
const line = $(`[data-hero=${hero}]`);
let lineGone = false, atStop = false, open = null;
if (hero === 'rotating' && !reduced) {
  const phrases = [...document.querySelectorAll('.phrases span')];
  let i = 0;
  setInterval(() => {
    if (lineGone || document.hidden || open) return;
    phrases[i].classList.remove('on');
    phrases[i = (i + 1) % phrases.length].classList.add('on');
  }, 3000);
}

// ---------- The mark: logo → small, turning, in the header → the last full stop ----------
const mark = $('#mark'), spin = $('.spin'), rabbit = $('.rabbit'), dot = $('#dot b');
let state = 'logo', moving = false, ready = false, turning = null;
const locked = () => root.classList.contains('locked');
// One step at a time: between the logo and the full stop it always passes through the header.
const next = () => { const want = atStop ? 'stop' : lineGone ? 'small' : 'logo'; return want !== state && want !== 'small' && state !== 'small' ? 'small' : want; };
// The disc's middle and radius: of the mark where it stands, and of the full stop.
const place = top => { root.classList.toggle('top', top); const r = mark.getBoundingClientRect(); return {x: r.left, y: r.top, r: parseFloat(getComputedStyle(mark).fontSize)}; };
const stop = () => { const r = dot.parentNode.getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2}; };
// Something drawn for place b, shown at place a.
const at = (a, b) => ({transform: `translate(${a.x - b.x}px,${a.y - b.y}px) scale(${a.r / b.r})`});

function turn(on) {
  if (reduced || on === !!turning) return;
  if (on) { turning = spin.animate([{transform: 'rotate(0)'}, {transform: 'rotate(360deg)'}], {duration: 20000, iterations: Infinity}); return; }
  const a = turning.currentTime % 20000 / 20000 * 360;
  turning.cancel(); turning = null;
  play(spin, [{transform: `rotate(${a > 180 ? a - 360 : a}deg)`}, {transform: 'rotate(0)'}], 600);
}
// The rabbit in the hole: 0 out, 1 all the way in, at its own size, the rim hiding it.
function sink(k) {
  if (!k) { rabbit.removeAttribute('style'); return; }
  const d = k * k * (3 - 2 * k) * 1.56, r = .71 + .29 * Math.min(1, k * 3);
  rabbit.style.transform = `translateY(${d}em)`;
  rabbit.style.maskImage = rabbit.style.webkitMaskImage = `radial-gradient(circle at 50% ${2.08 - d}em,#0000 ${r}em,#000 ${r + .03}em)`;
}
const dive = (a, b) => new Promise(done => {
  if (reduced || !ready) { sink(b); return done(); }
  let t0;
  requestAnimationFrame(function step(now) {
    const i = Math.min(1, (now - (t0 ??= now)) / 320);
    sink(a + (b - a) * i);
    i < 1 ? requestAnimationFrame(step) : done();
  });
});
async function move(to) {
  const was = state;
  if (to === 'stop') await dive(0, 1);
  state = root.dataset.mark = to;
  turn(to === 'small');
  if (to === 'stop') {
    const b = stop(), big = {...b, r: b.r * 4}; // the dot is drawn four times its size
    if (ready) await play(dot, [at(place(true), big), {transform: 'scale(.25)'}], 600);
  } else if (was === 'stop') {
    const here = place(true), b = stop();
    if (ready) await play(mark, [b.y > 0 && b.y < innerHeight ? at(b, here) : {transform: 'scale(0)'}, {transform: 'none'}], 600);
    await dive(1, 0);
  } else { // between the logo and the header it is drawn at the larger size all the way
    const small = place(true), large = place(false), there = at(small, large), rest = {transform: 'none'};
    if (ready) await play(mark, to === 'small' ? [rest, there] : [there, rest], 600);
    root.classList.toggle('top', to === 'small');
  }
}
async function settle() {
  if (moving || locked()) return;
  moving = true;
  while (state !== next() && !locked()) await move(next());
  moving = false; ready = true;
}
// The line has gone once it is under the header; the last line's end is reached a quarter up the
// window. While a side page is open the page itself is out of the way and is not read.
const watch = (el, rootMargin, read) => new IntersectionObserver(([e]) => { if (locked()) return; read(e); settle(); }, {rootMargin}).observe(el);
watch(line, `-${$('#header').offsetHeight}px 0px 100% 0px`, e => { lineGone = !e.isIntersecting && e.boundingClientRect.top < innerHeight / 2; });
watch(dot.parentNode, '0px 0px -25% 0px', e => { atStop = e.isIntersecting || e.boundingClientRect.top < 0; });

// ---------- About Us and Works: off to the sides of the page ----------
// The camera goes there along a diagonal, drawing back a little on the way (as in 09), and back.
const plane = [$('main'), $('#header'), $('#stage')];
const side = () => { const el = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); return el && el.matches('.side') ? el : null; };
let busy = false, opened = false; // opened by its link: no journey
async function travel(el, back) {
  const [dx, dy] = el.dataset.dir.split(',').map(Number), reach = 1.43 * Math.max(innerWidth, innerHeight) / Math.SQRT2;
  const page = [], there = [];
  for (let n = 0; n <= 30; n++) {
    const i = n / 30, a = (1 - Math.cos(Math.PI * i)) / 2, s = .7 ** (((1 - Math.cos(2 * Math.PI * i)) / 2) ** .7);
    page.push({transform: `translate(${-s * dx * reach * a}px,${-s * dy * reach * a}px) scale(${s})`});
    there.push({transform: `translate(${s * dx * reach * (1 - a)}px,${s * dy * reach * (1 - a)}px) scale(${s})`});
  }
  const time = opened ? 1500 : 0, opt = {easing: 'linear', direction: back ? 'reverse' : 'normal'};
  plane[0].style.transformOrigin = `50% ${scrollY + innerHeight / 2}px`;
  plane[1].style.transformOrigin = `50% ${innerHeight / 2}px`;
  await Promise.all([...plane.map(p => play(p, page, time, opt)), play(el, there, time, opt)]);
}
async function sync() {
  if (busy) return;
  busy = true;
  while (open !== side()) {
    if (open) {
      const el = open; root.classList.remove('away');
      await travel(el, true);
      el.hidden = true; open = null; plane[0].inert = plane[1].inert = false; root.classList.remove('locked');
      $(`nav a[href="#${el.id}"]`).focus({preventScroll: true});
    } else {
      open = side(); root.classList.add('locked'); plane[0].inert = plane[1].inert = true; open.hidden = false; open.querySelector('.pane').scrollTop = 0;
      await travel(open, false);
      root.classList.add('away'); open.querySelector('.return').focus({preventScroll: true});
    }
  }
  busy = false; opened = true; settle();
}
for (const a of document.querySelectorAll('nav a')) a.addEventListener('click', e => { e.preventDefault(); history.pushState({side: 1}, '', a.hash); sync(); });
const leave = () => { if (!open || busy) return; if (history.state?.side) history.back(); else { history.replaceState(null, '', location.pathname + location.search); sync(); } };
for (const b of document.querySelectorAll('.return')) b.addEventListener('click', leave);
addEventListener('keydown', e => { if (e.key === 'Escape') leave(); });
addEventListener('popstate', sync);
sync();
