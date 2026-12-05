(() => {
  const NUMBER = '919868143139';              // shop WhatsApp number (no + or spaces)
  const SHOP = 'Keron Footwear';
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- WhatsApp ---------- */
  const wa = t => `https://wa.me/${NUMBER}?text=${encodeURIComponent(t)}`;
  const msgFor = s => s === 'general'
    ? `Hello ${SHOP}, I'd like to ask about your footwear. Is someone available to help?`
    : `Hello ${SHOP}, I'm interested in ${s}. Could you share what's available, sizes and prices?`;
  const wire = a => { a.href = wa(msgFor(a.dataset.wa)); a.target = '_blank'; a.rel = 'noopener'; };
  $$('a[data-wa]').forEach(wire);

  /* ---------- split text into masked words ---------- */
  $$('[data-split]').forEach(el => {
    let n = 0;
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w"><span style="--i:${n++}">${w}</span></span>`).join(' ');
  });
  // scrubbed word fill
  const fill = $('#fill');
  fill.innerHTML = fill.textContent.trim().split(/\s+/).map(w => `<span class="wd">${w}</span>`).join(' ');
  const fw = $$('.wd', fill);

  /* ---------- loader, then reveal ---------- */
  const loader = $('#loader'), count = $('#count');
  const start = () => {
    document.body.classList.add('ready'); loader.classList.add('done');
    const io = new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); } }), { threshold: .15 });
    $$('[data-split],[data-r]').forEach((el, i) => { if (el.closest('.hero')) el.style.setProperty('--d', '500ms'); io.observe(el); });
    slideTimer();
  };
  let n = 0;
  const tick = () => {
    n = Math.min(100, n + (reduced ? 100 : 3 + Math.random() * 5)); count.textContent = Math.floor(n);
    n < 100 ? setTimeout(tick, 32) : setTimeout(start, 250);
  };
  scrollTo(0, 0); tick();

  /* ---------- header, progress, parallax, marquee, fill ---------- */
  const header = $('.site-header'), bar = $('#progress'), track = $('#track');
  const par = $$('[data-speed]');
  let lastY = scrollY, vel = 0, tx = 0;
  const loop = () => {
    const y = scrollY, dy = y - lastY; lastY = y;
    vel += (dy - vel) * .1;
    header.classList.toggle('solid', y > 40);
    header.classList.toggle('hide', dy > 6 && y > 400 && !nav.classList.contains('open'));
    if (dy < -4) header.classList.remove('hide');
    bar.style.transform = `scaleX(${y / Math.max(1, document.body.scrollHeight - innerHeight)})`;
    par.forEach(p => { p.style.transform = `translateY(${y * p.dataset.speed}px)`; });
    if (!reduced) { tx -= 1.2 + Math.abs(vel) * .6; const half = track.scrollWidth / 2; if (-tx >= half) tx += half; track.style.transform = `translateX(${tx}px)`; }
    const r = fill.getBoundingClientRect(), p = clamp((innerHeight * .85 - r.top) / (r.height + innerHeight * .25), 0, 1);
    fw.forEach((w, i) => w.classList.toggle('on', i < p * fw.length));
    ring();
    requestAnimationFrame(loop);
  };

  /* ---------- cursor ring ---------- */
  const rg = $('#ring'); let mx = 0, my = 0, rx = 0, ry = 0;
  const ring = () => { rx += (mx - rx) * .2; ry += (my - ry) * .2; rg.style.transform = `translate(${rx}px,${ry}px)`; };
  if (fine) {
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; rg.classList.add('show'); });
    document.addEventListener('pointerover', e => rg.classList.toggle('hot', !!e.target.closest('a,button,.card')));
  }

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduced) $$('.mag').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });

  /* ---------- 3D tilt on cards ---------- */
  if (fine && !reduced) $$('.card').forEach(c => {
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-6px)`; });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });

  /* ---------- curtain page transition for in-page links ---------- */
  const curtain = $('#curtain');
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href') === '#') return;
    const t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault(); setMenu(false);
    if (reduced) return t.scrollIntoView();
    curtain.className = 'cur in';
    setTimeout(() => {
      window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - (t.id === 'home' ? 0 : 0), behavior: 'instant' });
      curtain.className = 'cur out';
      setTimeout(() => { curtain.className = 'cur'; }, 650);
    }, 650);
  });

  /* ---------- menu + active link ---------- */
  const burger = $('#burger'), nav = $('#nav');
  const setMenu = o => { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  const links = $$('a', nav);
  const so = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => so.observe(s));

  /* ---------- hero slider ---------- */
  const frames = $$('.fr'), idx = $('#idx'), cap = $('#cap'), more = $('#more');
  let cur = 0, timer;
  frames.forEach((f, i) => { const li = document.createElement('li'); li.innerHTML = `<button aria-label="Slide ${i + 1}">0${i + 1}</button>`; li.firstChild.onclick = () => { go(i); slideTimer(); }; idx.appendChild(li); });
  const go = i => {
    const prev = cur; cur = (i + frames.length) % frames.length;
    frames.forEach((f, k) => { f.classList.toggle('on', k === cur); f.classList.toggle('was', k === prev && k !== cur); });
    setTimeout(() => frames[prev].classList.remove('was'), 1200);
    $$('li', idx).forEach((li, k) => li.classList.toggle('on', k === cur));
    cap.textContent = frames[cur].dataset.cap; more.dataset.wa = frames[cur].dataset.wa; wire(more);
  };
  function slideTimer() { clearInterval(timer); if (!reduced) timer = setInterval(() => go(cur + 1), 5200); }
  go(0);

  /* ---------- copy number ---------- */
  const cb = $('#copy');
  cb.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('+919868143139'); cb.textContent = 'Copied'; } catch { cb.textContent = '+91 98681 43139'; }
    cb.classList.add('done'); setTimeout(() => { cb.textContent = 'Copy number'; cb.classList.remove('done'); }, 2000);
  });

  /* ---------- inquiry builder ---------- */
  const styles = ['Everyday Sneakers', 'Sports & Running', 'Sandals & Chappals', 'Festive / Special Pairs', 'Aqualite Comfort', 'Slip-Ons & Slides', 'Formal Shoes'];
  const sizes = ['5', '6', '7', '8', '9', '10', '11', 'Kids'];
  const sel = { style: '', size: '' }, pv = $('#preview'), note = $('#f-note');
  const chips = (box, list, key) => list.forEach(v => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = v; b.setAttribute('aria-pressed', 'false');
    b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; $$('button', box).forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', on); sel[key] = on ? v : ''; upd(); };
    box.appendChild(b);
  });
  const build = () => {
    let m = `Hello ${SHOP}, ` + (sel.style ? `I'm looking for ${sel.style}.` : `I'd like to ask about your footwear.`);
    if (sel.size) m += sel.size === 'Kids' ? ` It's for a child.` : ` My size is ${sel.size}.`;
    if (note.value.trim()) m += ` ${note.value.trim()}`;
    return m + ' Is it available?';
  };
  const upd = () => { pv.textContent = build(); };
  chips($('#styles'), styles, 'style'); chips($('#sizes'), sizes, 'size');
  note.addEventListener('input', upd); upd();
  $('#builder').addEventListener('submit', e => { e.preventDefault(); window.open(wa(build()), '_blank', 'noopener'); });
  loop();
})();
