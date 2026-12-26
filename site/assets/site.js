{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Gliding scroll for mouse and trackpad; touch screens keep their own */
let glide = null;
if (!calm && window.Lenis) {
  glide = window.glide = new Lenis({ autoRaf: true, lerp: .085, wheelMultiplier: .95, anchors: !$('.page') });
}

/* Header */
const top_ = $('#top'), menu = $('#menu'), nav = $('#nav');
let last = 0;
const onScroll = () => {
  const y = scrollY, down = y > last && y > 500 && !nav.classList.contains('open') && !top_.contains(document.activeElement);
  if (Math.abs(y - last) > 6 || y < 60) { document.documentElement.classList.toggle('nav-away', down); last = y; }
  top_.classList.toggle('small', y > 60);
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const setMenu = open => { menu.setAttribute('aria-expanded', open); nav.classList.toggle('open', open); document.documentElement.classList.toggle('menu-open', open); };
menu.onclick = () => setMenu(!nav.classList.contains('open'));
nav.addEventListener('click', ev => ev.target.closest('a') && setMenu(false));
document.addEventListener('click', ev => top_.contains(ev.target) || setMenu(false));
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });

/* Reveal on scroll */
const seen = new IntersectionObserver(list => list.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); seen.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
/* Page transitions keep the navbar in place */
const moving = ev => { if (!ev.viewTransition) return; const c = document.documentElement.classList; c.add('moving'); ev.viewTransition.finished.catch(() => {}).finally(() => c.remove('moving')); };
addEventListener('pageswap', moving); addEventListener('pagereveal', moving);

/* Large headings rise word by word */
if (!calm) $$('h2.rise, .head h1, .reach h1').forEach(h => {
  h.innerHTML = h.textContent.split(' ').map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ');
  h.classList.remove('rise'); h.classList.add('split');
});
$$('.rise, .split, .veil').forEach(el => seen.observe(el));

/* Navbar highlight slides to the link under the pointer */
const pill = $('.pill'), tops = $$('#nav .l');
const mark = a => { if (!a || !a.offsetWidth) { pill.style.opacity = 0; return; } const r = a.getBoundingClientRect(), n = nav.getBoundingClientRect(); pill.style.cssText = `opacity:1;width:${r.width}px;transform:translateX(${r.left - n.left}px)`; };
const rest = () => mark(tops.find(a => a.hasAttribute('aria-current')));
tops.forEach(a => { a.addEventListener('pointerenter', () => mark(a)); a.addEventListener('focus', () => mark(a)); });
nav.addEventListener('pointerleave', rest); nav.addEventListener('focusout', rest); addEventListener('resize', rest);
document.fonts.ready.then(rest);

/* Services panel in the navbar */
const pics = $$('.mega-pic img'), has = $('.has');
$$('.mega-list a').forEach((a, i) => { const f = () => pics.forEach((p, n) => p.classList.toggle('on', n === i)); a.addEventListener('pointerenter', f); a.addEventListener('focus', f); a.addEventListener('click', () => { has.classList.add('shut'); a.blur(); }); });
has.addEventListener('pointerleave', () => has.classList.remove('shut'));
has.addEventListener('keydown', ev => { if (ev.key === 'Escape') { has.classList.add('shut'); $('.l', has).focus(); } });
has.addEventListener('focusout', ev => has.contains(ev.relatedTarget) || has.classList.remove('shut'));

/* Background photos move slower than the page */
const bgs = $$('.bg img');
if (!calm) {
  let due = false;
  const move = () => { due = false; bgs.forEach(b => { const r = b.parentElement.getBoundingClientRect(); if (r.height && r.bottom > -50 && r.top < innerHeight + 50) b.style.transform = `translateY(${((r.top + r.height / 2 - innerHeight / 2) * -.12).toFixed(1)}px)`; }); };
  const ask = () => { if (!due) { due = true; requestAnimationFrame(move); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); move();
}

/* Core values: each one brings up its own photo */
$$('.core').forEach(c => {
  const rows = $$('.values article', c), swaps = $$('.swap', c);
  const pick = n => { rows.forEach((r, i) => r.classList.toggle('on', i === n)); swaps.forEach((s, i) => s.classList.toggle('on', i === n)); };
  rows.forEach((r, i) => r.addEventListener('pointerenter', ev => ev.pointerType === 'mouse' && pick(i)));
  if (matchMedia('(hover:none)').matches) { const mid = new IntersectionObserver(l => l.forEach(x => x.isIntersecting && pick(rows.indexOf(x.target))), { rootMargin: '-45% 0px -45% 0px' }); rows.forEach(r => mid.observe(r)); }
});

/* Pointer effects, for a mouse only */
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !calm) {
  const cur = document.createElement('div'); cur.id = 'cur'; cur.setAttribute('aria-hidden', 'true'); document.body.append(cur);
  let tx = 0, ty = 0, cx = 0, cy = 0, run = false;
  const ease = () => { cx += (tx - cx) * .16; cy += (ty - cy) * .16; cur.style.translate = `${cx.toFixed(1)}px ${cy.toFixed(1)}px`; run = Math.abs(tx - cx) + Math.abs(ty - cy) > .3; if (run) requestAnimationFrame(ease); };
  document.addEventListener('pointermove', ev => {
    tx = ev.clientX; ty = ev.clientY; if (!cur.classList.contains('on')) { cx = tx; cy = ty; } if (!run) { run = true; requestAnimationFrame(ease); }
    const t = ev.target.closest?.('.shot, .card'), box = $('#box');
    cur.classList.toggle('on', !!t && !(box && box.open)); if (t) cur.textContent = t.matches('.card') ? 'Explore' : 'View';
  }, { passive: true });
  addEventListener('scroll', () => cur.classList.remove('on'), { passive: true });
  $$('.card').forEach(c => {
    c.addEventListener('pointermove', ev => { const r = c.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height; c.style.cssText = `--rx:${((.5 - y) * 7).toFixed(2)}deg;--ry:${((x - .5) * 9).toFixed(2)}deg;--x:${x * 100}%;--y:${y * 100}%`; });
    c.addEventListener('pointerleave', () => { c.style.cssText = ''; });
  });
  $$('.btn').forEach(b => {
    b.addEventListener('pointermove', ev => { const r = b.getBoundingClientRect(); b.style.setProperty('--x', ev.clientX - r.left + 'px'); b.style.setProperty('--y', ev.clientY - r.top + 'px'); });
  });
}

/* Hero: full-screen panels. Click one to open it, or they take turns; headlines type out */
const hero = $('.hero');
if (hero) {
  const slides = $$('.slide', hero), marks = $$('[data-slide]', hero);
  let at = 0, next, key;
  const titles = slides.map(s => {
    const h = $('.type', s), text = h.textContent;
    if (calm) return [];
    h.setAttribute('aria-label', text);
    h.innerHTML = text.split(' ').map(w => `<span class="word" aria-hidden="true">${[...w].map(c => `<b${c === 'W' ? ' class="wide"' : ''}>${c}</b>`).join('')}</span>`).join(' ');
    return $$('b', h);
  });
  const type = cs => {
    clearTimeout(key); cs.forEach(c => c.classList.remove('typed', 'caret'));
    let n = 0;
    const step = () => {
      cs[n - 1]?.classList.remove('caret'); cs[n].classList.add('typed', 'caret'); n++;
      if (n < cs.length) key = setTimeout(step, 62 + Math.random() * 55);
    };
    if (cs.length) key = setTimeout(step, 550);
  };
  const wait = () => { clearTimeout(next); if (!calm && !document.hidden) next = setTimeout(() => go(at + 1), 7500); };
  const show = () => {
    slides.forEach((s, i) => { s.classList.toggle('on', i === at); $('.wrap', s).inert = i !== at; });
    marks.forEach((m, i) => { m.toggleAttribute('aria-current', i === at); if (i === at) m.setAttribute('aria-current', 'true'); });
    type(titles[at]); wait();
  };
  const go = n => { at = (n + slides.length) % slides.length; show(); };
  marks.forEach((m, i) => m.onclick = ev => { go(i); if (!ev.detail) $('.say', slides[i]).focus({ preventScroll: true }); });
  document.addEventListener('visibilitychange', () => document.hidden ? clearTimeout(next) : wait());
  let x0 = null;
  hero.addEventListener('touchstart', ev => x0 = ev.touches[0].clientX, { passive: true });
  hero.addEventListener('touchend', ev => { const d = ev.changedTouches[0].clientX - x0; if (Math.abs(d) > 60) go(at + (d < 0 ? 1 : -1)); });
  show();
}

/* Intro: words light up as they scroll into place */
const words = $('#words');
if (words && !calm) {
  words.innerHTML = words.innerHTML.split(' ').map(w => `<span>${w}</span>`).join(' ');
  const ws = [...words.children];
  const light = () => { const r = words.getBoundingClientRect(), f = (innerHeight * .92 - r.top) / (innerHeight * .5); ws.forEach((w, i) => w.classList.toggle('lit', i / ws.length < f)); };
  addEventListener('scroll', light, { passive: true }); light();
}

/* Services rail: arrows, and the glow behind follows the first card in view */
const rail = $('#rail');
if (rail) {
  const track = $('.track', rail), cards = $$('.card', rail), glows = $$('.glow', rail), [prev, next] = $$('[data-step]', rail);
  const sync = () => {
    const max = track.scrollWidth - track.clientWidth, f = max > 0 ? track.scrollLeft / max : 0, n = Math.round(f * (cards.length - 1));
    glows.forEach((g, i) => g.classList.toggle('on', i === n)); prev.disabled = f < .01; next.disabled = f > .99;
  };
  $$('[data-step]', rail).forEach(b => b.onclick = () => track.scrollBy({ left: b.dataset.step * (cards[1].offsetLeft - cards[0].offsetLeft) * Math.max(1, Math.floor(innerWidth / 640)), behavior: calm ? 'auto' : 'smooth' }));
  track.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync); sync();
}

/* Gallery strips drift sideways with the scroll */
const strips = $$('.strip');
if (strips.length && !calm) {
  const drift = () => strips.forEach((s, i) => { const r = s.getBoundingClientRect(), span = s.scrollWidth - innerWidth; if (r.bottom < -100 || r.top > innerHeight + 100 || span < 0) return; const f = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height))); s.style.transform = `translateX(${-span * (i % 2 ? 1 - f : f) * .6}px)`; });
  addEventListener('scroll', drift, { passive: true }); drift();
}

/* Service page: mark the section in view */
const jump = $$('.jump a');
if (jump.length) {
  const spy = new IntersectionObserver(list => list.forEach(x => { jump.forEach(a => { if (a.hash !== '#' + x.target.id) return; a.classList.toggle('on', x.isIntersecting); if (x.isIntersecting) { const b = a.parentElement; b.scrollTo({ left: a.offsetLeft - b.clientWidth / 2 + a.clientWidth / 2 }); } }); }), { rootMargin: '-35% 0px -60% 0px' });
  $$('.svc').forEach(s => spy.observe(s));
}

/* Gallery filter */
const filters = $('#filters');
if (filters) filters.onclick = ev => {
  const b = ev.target.closest('button'); if (!b) return;
  const apply = () => { $$('button', filters).forEach(x => x.setAttribute('aria-pressed', x === b)); $$('#photos .shot').forEach(s => s.hidden = b.dataset.f && s.dataset.cat !== b.dataset.f); };
  if (!document.startViewTransition || calm) return apply();
  const r = document.documentElement; r.classList.add('filtering');
  document.startViewTransition(apply).finished.finally(() => r.classList.remove('filtering'));
};

/* Photo viewer */
const box = $('#box');
if (box) {
  let set = [], at = 0;
  const show = n => { at = (n + set.length) % set.length; const i = $('img', set[at]); $('img', box).src = set[at].dataset.full; $('img', box).alt = i.alt; $('p', box).textContent = `${i.alt} (${at + 1} of ${set.length})`; };
  document.addEventListener('click', ev => { const s = ev.target.closest('.shot'); if (s) { set = $$('.shot').filter(x => !x.hidden); show(set.indexOf(s)); box.showModal(); glide?.stop(); } });
  box.addEventListener('click', ev => { const g = ev.target.closest('[data-go]'); if (g) show(at + +g.dataset.go); else if (!ev.target.closest('img')) box.close(); });
  box.addEventListener('keydown', ev => { if (ev.key === 'ArrowRight') show(at + 1); if (ev.key === 'ArrowLeft') show(at - 1); });
}

$('#box')?.addEventListener('close', () => glide?.start());

/* Contact form: opens the visitor's email app, as the site has no server */
const form = $('#form');
if (form) {
  const to = 'info@eventech.in', s = new URLSearchParams(location.search).get('subject');
  if (s) form.elements.subject.value = s;
  form.onsubmit = ev => {
    ev.preventDefault();
    const v = k => form.elements[k].value.trim();
    location.href = `mailto:${to}?subject=${encodeURIComponent(v('subject') || 'Website enquiry')}&body=${encodeURIComponent(`${v('message')}\n\nName: ${v('name')}\nPhone: ${v('phone')}\nEmail: ${v('email')}`)}`;
    $('#sent').textContent = `Your email app should open with the message ready to send. If it doesn't, write to ${to}.`;
  };
}
}
