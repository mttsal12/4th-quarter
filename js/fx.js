// The effects: a light and a ring that follow the pointer and take the color of the
// sport under it, cards that lean towards it, buttons that pull, bits of each sport
// flying off a tap or a score, the emblem's extra spin, and the wipe between pages.
//
// app.js redraws by comparing HTML, and that strips any style or class the HTML
// didn't have. So nothing here writes styles on the page's own elements: effects
// use their own layers, one canvas, and the Web Animations API.

import { BITS } from './looks.js';

const root = document.documentElement;
export const full = () => root.dataset.fx === 'full';
const mouse = matchMedia('(hover: hover) and (pointer: fine)');

const NEON = { colors: ['#ff2d95', '#22e6ff', '#9b5cff', '#c6ff3d', '#ffb52e', '#ffe11a', '#37f07f'], kind: 'spark', fall: 900 };
const LEAN = '.g, .tile, .opt, .hero';
const PULL = '.tools a, .tabs a, .days a, .go, .btn, .btns button, .seg button, .more, .back, .key';

function layer(tag, cls) {
  const el = document.createElement(tag);
  el.className = cls;
  el.setAttribute('aria-hidden', 'true');
  document.body.append(el);
  return el;
}
const torch = layer('div', 'torch');
torch.innerHTML = '<div class="bricks"></div>';
const canvas = layer('canvas', 'sparks');
const ring = layer('div', 'ring');
const draw = canvas.getContext('2d');
const sign = document.getElementById('brandName');

const at = { x: innerWidth / 2, y: 120, on: false }; // the pointer
const glow = { x: at.x, y: at.y }; // the light, a step behind it
const box = { x: at.x, y: at.y, w: 26, h: 26, r: 13 }; // the ring
let trail = [], sparks = [];
let held = null; // the card or button under the pointer
let tone = '#ff2d95'; // the color of the sport under the pointer
let running = false, last = 0, turned = '';

function size() {
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * scale;
  canvas.height = innerHeight * scale;
  draw.setTransform(scale, 0, 0, scale, 0, 0);
}

function wake() {
  if (running || document.hidden) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(frame);
}

// ---------- the card or button under the pointer ----------

const lookAt = (el) => el?.closest?.('[data-look]');
function tint(el) {
  const now = el ? getComputedStyle(el).getPropertyValue('--t').trim() : '';
  if (!now || now === tone) return;
  tone = now;
  ring.style.setProperty('--c', tone);
  torch.style.setProperty('--c', tone);
}

function hold(el) {
  if (held?.el === el) return;
  if (held) letGo();
  if (!el) return;
  const r = el.getBoundingClientRect();
  const lean = el.matches(LEAN);
  held = { el, lean, x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height, px: 0, py: 0, r: parseFloat(getComputedStyle(el).borderRadius) || 6 };
  held.move = still(el, { transform: ['none', 'none'] });
  if (lean) held.shine = still(el, { backgroundPosition: ['0 0', '0 0'] }, '::after');
}
function still(el, frames, pseudoElement) {
  const a = el.animate(frames, { duration: 1, fill: 'both', ...(pseudoElement && { pseudoElement }) });
  a.pause();
  return a;
}
function letGo() {
  const { el, move, shine, pose } = held;
  if (pose && el.isConnected) el.animate({ transform: [pose, 'none'] }, { duration: 380, easing: 'cubic-bezier(.2, 1.7, .4, 1)' });
  move.cancel();
  shine?.cancel();
  held = null;
}

function pose(ease) {
  const { el, lean, w, h, move, shine } = held;
  if (!el.isConnected) return letGo();
  const x = at.x + scrollX - held.x, y = at.y + scrollY - held.y;
  const clamp = (n) => Math.max(-1, Math.min(1, n));
  held.px += (clamp((x / w) * 2 - 1) - held.px) * ease;
  held.py += (clamp((y / h) * 2 - 1) - held.py) * ease;
  const most = Math.max(1.5, Math.min(8, 2400 / w)); // a wide card leans less
  held.pose = lean
    ? `perspective(900px) rotateX(${(-held.py * most).toFixed(2)}deg) rotateY(${(held.px * most).toFixed(2)}deg) scale(1.012)`
    : `translate(${(held.px * 5).toFixed(2)}px, ${(held.py * 4).toFixed(2)}px)`;
  move.effect.setKeyframes({ transform: [held.pose, held.pose] });
  const spot = `${(x - w).toFixed(0)}px ${(y - h).toFixed(0)}px`;
  shine?.effect.setKeyframes({ backgroundPosition: [spot, spot] });
}

// ---------- every frame, only while something is moving ----------

function frame(now) {
  const dt = Math.min(now - last, 50) / 1000;
  last = now;
  const ease = 1 - Math.exp(-dt * 16);
  const near = (a, b) => Math.abs(a - b) < 0.3;

  glow.x += (at.x - glow.x) * ease * 0.6;
  glow.y += (at.y - glow.y) * ease * 0.6;
  torch.style.transform = `translate3d(${glow.x}px, ${glow.y}px, 0)`;
  torch.firstChild.style.transform = `translate3d(${-glow.x}px, ${-glow.y}px, 0)`;

  if (held) pose(ease);
  // The ring closes round a button, and is a circle anywhere else.
  const to = held && !held.lean
    ? { x: held.x - scrollX - 4 + held.px * 5, y: held.y - scrollY - 4 + held.py * 4, w: held.w + 8, h: held.h + 8, r: held.r + 4 }
    : { x: at.x - (held ? 21 : 13), y: at.y - (held ? 21 : 13), w: held ? 42 : 26, h: held ? 42 : 26, r: held ? 21 : 13 };
  for (const k in box) box[k] += (to[k] - box[k]) * ease;
  ring.style.transform = `translate3d(${box.x}px, ${box.y}px, 0)`;
  ring.style.width = box.w + 'px';
  ring.style.height = box.h + 'px';
  ring.style.borderRadius = box.r + 'px';

  // The sign turns to face the pointer. Tilt Neon has an axis for each direction.
  // It turns in steps of 4 degrees, because every new angle is a new drawing of the letters.
  const step = (n) => Math.round(n / 4) * 4;
  const turn = `'XROT' ${step(-40 * (glow.y / innerHeight))}, 'YROT' ${step(56 * (glow.x / innerWidth) - 10)}`;
  if (turn !== turned) sign.style.fontVariationSettings = turned = turn;

  draw.clearRect(0, 0, innerWidth, innerHeight);
  draw.globalCompositeOperation = 'lighter';
  draw.lineCap = 'round';
  trail = trail.filter((p) => now - p.t < 240);
  for (let i = 1; i < trail.length; i++) {
    const life = 1 - (now - trail[i].t) / 240;
    line(trail[i - 1], trail[i], tone, life * 5, life);
  }
  sparks = sparks.filter((s) => (s.life -= dt) > 0);
  for (const s of sparks) {
    s.vy += s.fall * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.spin += s.turn * dt;
    bit(s);
  }

  const settled = !trail.length && !sparks.length && near(glow.x, at.x) && near(glow.y, at.y) && near(box.x, to.x) && near(box.y, to.y) && near(box.w, to.w);
  if (settled || document.hidden || !full()) { running = false; draw.clearRect(0, 0, innerWidth, innerHeight); return; }
  requestAnimationFrame(frame);
}

// A tube of light: a wide faint line with a thin bright one on top.
function line(a, b, color, width, alpha) {
  draw.strokeStyle = color;
  for (const [w, o] of [[width * 3.2, 0.16], [width, 0.9]]) {
    draw.globalAlpha = alpha * o;
    draw.lineWidth = w;
    draw.beginPath();
    draw.moveTo(a.x, a.y);
    draw.lineTo(b.x, b.y);
    draw.stroke();
  }
  draw.globalAlpha = 1;
}

// One flying bit: a hot spark, a blade of grass, a chip of ice, a crumb or confetti.
function bit(s) {
  const alpha = Math.min(1, s.life * 2.5);
  if (s.kind === 'spark') return line({ x: s.x - s.vx * 0.022, y: s.y - s.vy * 0.022 }, s, s.color, 2.2, alpha);
  draw.save();
  draw.globalCompositeOperation = 'source-over';
  draw.globalAlpha = alpha;
  draw.fillStyle = s.color;
  draw.translate(s.x, s.y);
  draw.rotate(s.spin);
  draw.beginPath();
  const n = s.size;
  if (s.kind === 'dot') draw.arc(0, 0, n * 0.6, 0, 7);
  else if (s.kind === 'square') draw.rect(-n / 2, -n / 2, n, n * 0.7);
  else if (s.kind === 'blade') { draw.moveTo(-n, 0); draw.quadraticCurveTo(0, -n * 0.7, n, 0); draw.quadraticCurveTo(0, -n * 0.2, -n, 0); }
  else { draw.moveTo(0, -n); draw.lineTo(n * 0.45, 0); draw.lineTo(0, n * 0.8); draw.lineTo(-n * 0.35, n * 0.1); }
  draw.fill();
  draw.restore();
}

function burst(x, y, n, look) {
  const { colors, kind, fall } = BITS[look] || NEON;
  for (let i = 0; i < n && sparks.length < 260; i++) {
    const turn = Math.random() * Math.PI * 2, speed = 90 + Math.random() * 330;
    sparks.push({
      x, y, vx: Math.cos(turn) * speed, vy: Math.sin(turn) * speed - 130, life: 0.35 + Math.random() * 0.5,
      color: colors[i % colors.length], kind, fall, size: 4 + Math.random() * 6, spin: turn, turn: Math.random() * 16 - 8,
    });
  }
  wake();
}

// The emblem whips round twice more when it is touched or tapped.
const coin = () => document.querySelector('.brand .turn');
let whirl = null;
function whip() {
  if (!full() || whirl?.playState === 'running') return;
  whirl = coin()?.animate({ transform: ['rotateY(0deg)', 'rotateY(720deg)'] }, { duration: 1500, easing: 'cubic-bezier(.15, .7, .2, 1)' });
}

// ---------- what app.js calls ----------

// A score on the page just went up: it jumps, throws sparks, and says by how much.
export function scored(el, was, now) {
  const up = Number(now) - Number(was);
  // More than 8 at once, or right after opening, is old scores catching up, not a play.
  if (!was.trim() || !(up > 0 && up <= 8) || performance.now() < 6000 || !full() || document.hidden) return;
  const r = el.getBoundingClientRect();
  if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
  el.animate({ transform: ['scale(1)', 'scale(1.55)', 'scale(1)'] }, { duration: 650, easing: 'cubic-bezier(.2, 1.5, .4, 1)' });
  const plus = layer('b', 'plus');
  plus.textContent = '+' + up;
  plus.style.left = r.x + r.width / 2 + 'px';
  plus.style.top = r.y + 'px';
  plus.animate({ transform: ['translate(-50%, 0) scale(.6)', 'translate(-50%, -34px) scale(1.2)', 'translate(-50%, -52px) scale(1)'], opacity: [0, 1, 0] }, { duration: 1300, easing: 'ease-out' }).onfinish = () => plus.remove();
  burst(r.x + r.width / 2, r.y + r.height / 2, 40, lookAt(el)?.dataset.look);
}

// A slanted wipe from one page to the next, like a cut between highlights.
let swiped = false; // the phone's own back swipe already moved the page
addEventListener('popstate', (e) => { swiped = e.hasUAVisualTransition; });
export function wipe(change) {
  if (swiped || !full() || !document.startViewTransition || document.hidden) return change();
  const bar = document.createElement('div');
  bar.className = 'stinger';
  let done = false;
  const once = () => { if (!done) { done = true; change(); } };
  const t = document.startViewTransition(() => { once(); document.body.append(bar); });
  setTimeout(once, 250); // a busy phone can be slow to start: never hold the page up for it
  t.ready.catch(() => {}); // skipped when another tap comes first
  t.finished.finally(() => bar.remove());
}

export function startFx() {
  size();
  addEventListener('resize', size);
  addEventListener('pointermove', (e) => {
    if (!full() || (e.pointerType === 'mouse' && !mouse.matches)) return;
    Object.assign(at, { x: e.clientX, y: e.clientY });
    root.toggleAttribute('data-lit', true);
    if (e.pointerType === 'mouse') {
      if (!at.on) { Object.assign(box, { x: at.x, y: at.y }); at.on = true; }
      trail.push({ x: at.x, y: at.y, t: performance.now() });
      hold(e.target.closest?.(`${PULL}, ${LEAN}`));
      tint(lookAt(e.target));
      if (e.target.closest?.('.brand')) whip();
    }
    wake();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { if (held) letGo(); root.toggleAttribute('data-lit', false); at.on = false; });
  addEventListener('scroll', () => { if (held) wake(); }, { passive: true });
  document.addEventListener('click', (e) => {
    if (!full()) return;
    const r = e.target.getBoundingClientRect?.();
    const byKey = !e.detail && r; // Enter or Space: there is no pointer position
    burst(byKey ? r.x + r.width / 2 : e.clientX, byKey ? r.y + r.height / 2 : e.clientY, 20, lookAt(e.target)?.dataset.look);
    if (e.target.closest?.('.brand')) whip();
  });
}
