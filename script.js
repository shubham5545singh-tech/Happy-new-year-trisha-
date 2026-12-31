// ===== Settings: edit here =====
const VOLUME = 0.25, FLOATERS = ['🦋','💗','✨','🎈','⭐','🤍'];
const FIREWORK_PAGES = ['shayari','wish','end'];
const $ = s => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let page = 'welcome', timer;

// ===== Music =====
const song = $('#song'), mb = $('#music'); let touched = false;
song.volume = VOLUME;
const label = () => { mb.textContent = song.paused ? '🎵 Play music' : '⏸️ Pause music'; mb.setAttribute('aria-pressed', !song.paused); };
song.onplay = song.onpause = label;
mb.onclick = () => { touched = true; song.paused ? song.play().catch(()=>{}) : song.pause(); };
document.addEventListener('click', e => {
  if (!touched && !mb.contains(e.target)) { touched = true; song.play().catch(() => touched = false); }
}, true);

// ===== Page flow =====
function go(id) {
  clearTimeout(timer); page = id;
  document.querySelectorAll('section').forEach(s => s.classList.toggle('on', s.id === id));
  scrollTo(0, 0);
  if (id === 'welcome') reset();
  if (id === 'count') countdown(3);
  if (id === 'scratch') requestAnimationFrame(paintCover);
  if (FIREWORK_PAGES.includes(id)) for (let i = 0; i < 4; i++) setTimeout(burst, i * 350);
}
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
function countdown(n) {
  const el = $('#num'); el.textContent = n || '🎊';
  el.style.animation = 'none'; el.offsetWidth; el.style.animation = '';
  if (!n) for (let i = 0; i < 7; i++) setTimeout(burst, i * 200);
  timer = setTimeout(() => n ? countdown(n - 1) : go('shayari'), n ? 1000 : 1800);
}
function reset() {
  $('#box').hidden = $('#hint').hidden = false; $('#giftmsg').hidden = true;
  $('#next').hidden = true; $('#reveal').hidden = false;
  cover.style.opacity = 1; cover.style.pointerEvents = 'auto';
  $('#run').style.left = $('#run').style.top = '10px';
}

// ===== Gift =====
$('#box').onclick = () => {
  $('#box').hidden = $('#hint').hidden = true; $('#giftmsg').hidden = false;
  burst(); burst(); burst();
};

// ===== Scratch card =====
const cover = $('#cover'), cx = cover.getContext('2d'); let down = false, last;
function paintCover() {
  const w = cover.width = cover.clientWidth, h = cover.height = cover.clientHeight;
  cx.globalCompositeOperation = 'source-over';
  const g = cx.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#f7a8c8'); g.addColorStop(1, '#b99cf0');
  cx.fillStyle = g; cx.fillRect(0, 0, w, h);
  cx.fillStyle = '#35154d'; cx.font = 'bold 20px sans-serif'; cx.textAlign = 'center';
  cx.fillText('Yahan scratch karo 💖', w / 2, h / 2);
}
function scratch(e) {
  if (!down) return;
  const r = cover.getBoundingClientRect(), p = [e.clientX - r.left, e.clientY - r.top];
  cx.globalCompositeOperation = 'destination-out'; cx.lineWidth = 46; cx.lineCap = 'round';
  cx.beginPath(); cx.moveTo(...(last || p)); cx.lineTo(p[0] + .1, p[1]); cx.stroke(); last = p;
}
cover.onpointerdown = e => { down = true; last = null; cover.setPointerCapture(e.pointerId); scratch(e); };
cover.onpointermove = scratch;
cover.onpointerup = cover.onpointercancel = () => {
  down = false;
  const d = cx.getImageData(0, 0, cover.width, cover.height).data; let clear = 0;
  for (let i = 3; i < d.length; i += 64) if (!d[i]) clear++;
  if (clear / (d.length / 64) > .4) reveal();
};
function reveal() { cover.style.opacity = 0; cover.style.pointerEvents = 'none'; $('#next').hidden = false; $('#reveal').hidden = true; burst(); }
$('#reveal').onclick = reveal;

// ===== Runaway button (stays inside #zone) =====
const run = $('#run'), zone = $('#zone');
function flee(e) {
  e.preventDefault();
  const maxX = zone.clientWidth - run.offsetWidth - 8, maxY = zone.clientHeight - run.offsetHeight - 10;
  const x = run.offsetLeft > maxX / 2 ? 4 + Math.random() * maxX * .25 : maxX * .75 + Math.random() * maxX * .25;
  const y = run.offsetTop > maxY / 2 ? 4 + Math.random() * maxY * .3 : maxY * .7 + Math.random() * maxY * .3;
  run.style.left = x + 'px'; run.style.top = y + 'px';
}
['pointerenter','pointerdown','click'].forEach(t => run.addEventListener(t, flee));
addEventListener('resize', () => { run.style.left = run.style.top = '10px'; });

// ===== Floating decorations =====
for (let i = 0; i < (calm ? 0 : 18); i++) {
  const s = document.createElement('span'); s.textContent = FLOATERS[i % FLOATERS.length];
  s.style.cssText = `left:${Math.random()*94}%;font-size:${14+Math.random()*18}px;animation-duration:${9+Math.random()*10}s;animation-delay:-${Math.random()*15}s`;
  $('#float').append(s);
}

// ===== Fireworks =====
const fx = $('#fx'), f = fx.getContext('2d'); let bits = [];
const size = () => { fx.width = innerWidth; fx.height = innerHeight; }; size(); addEventListener('resize', size);
function burst() {
  if (calm) return;
  const x = fx.width * (.12 + Math.random() * .76), y = fx.height * (.1 + Math.random() * .5);
  const c = `hsl(${Math.random()*360} 85% 58%)`;
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, v = 1.5 + Math.random() * 3;
    bits.push({x, y, vx: Math.cos(a)*v, vy: Math.sin(a)*v, life: 1, c}); }
}
(function draw() {
  f.clearRect(0, 0, fx.width, fx.height);
  bits = bits.filter(p => p.life > 0);
  for (const p of bits) {
    p.x += p.vx; p.y += p.vy; p.vy += .035; p.vx *= .985; p.life -= .013;
    f.globalAlpha = Math.max(p.life, 0); f.fillStyle = p.c; f.beginPath(); f.arc(p.x, p.y, 2.8, 0, 7); f.fill();
  }
  requestAnimationFrame(draw);
})();
setInterval(() => { if (['wish','end'].includes(page) && !document.hidden) burst(); }, 1100);
