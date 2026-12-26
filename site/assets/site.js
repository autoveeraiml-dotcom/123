{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Header */
const top_ = $('#top'), menu = $('#menu'), nav = $('#nav');
const onScroll = () => top_.classList.toggle('small', scrollY > 60);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const setMenu = open => { menu.setAttribute('aria-expanded', open); nav.classList.toggle('open', open); };
menu.onclick = () => setMenu(!nav.classList.contains('open'));
nav.addEventListener('click', ev => ev.target.closest('a') && setMenu(false));
document.addEventListener('click', ev => top_.contains(ev.target) || setMenu(false));
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });

/* Reveal on scroll */
const seen = new IntersectionObserver(list => list.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); seen.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rise').forEach(el => seen.observe(el));

/* Hero slides */
const hero = $('.hero');
if (hero) {
  const slides = $$('.slide', hero), glows = $$('.glow', hero), tabs = $$('[data-slide]', hero), pause = $('#pause');
  let at = 0, timer, playing = !calm;
  const run = () => { clearTimeout(timer); hero.classList.toggle('play', playing); if (playing) timer = setTimeout(() => go(at + 1), 7000); };
  const go = n => { at = (n + slides.length) % slides.length; slides.forEach((s, i) => s.classList.toggle('on', i === at)); glows.forEach((s, i) => s.classList.toggle('on', i === at)); const held = document.activeElement === pause; slides[at].append(pause); if (held) pause.focus({ preventScroll: true }); run(); };
  const set = on => { playing = on; pause.setAttribute('aria-pressed', !on); pause.setAttribute('aria-label', on ? 'Pause slides' : 'Play slides'); run(); };
  tabs.forEach((t, i) => t.onclick = ev => { go(i); if (!ev.detail) $('.say', slides[i]).focus({ preventScroll: true }); });
  pause.onclick = () => set(!playing);
  document.addEventListener('visibilitychange', () => document.hidden ? clearTimeout(timer) : run());
  let x0 = null;
  hero.addEventListener('touchstart', ev => x0 = ev.touches[0].clientX, { passive: true });
  hero.addEventListener('touchend', ev => { const d = ev.changedTouches[0].clientX - x0; if (Math.abs(d) > 60) go(at + (d < 0 ? 1 : -1)); });
  slides[0].append(pause); set(playing);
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
  document.startViewTransition && !calm ? document.startViewTransition(apply) : apply();
};

/* Photo viewer */
const box = $('#box');
if (box) {
  let set = [], at = 0;
  const show = n => { at = (n + set.length) % set.length; const i = $('img', set[at]); $('img', box).src = set[at].dataset.full; $('img', box).alt = i.alt; $('p', box).textContent = `${i.alt} (${at + 1} of ${set.length})`; };
  document.addEventListener('click', ev => { const s = ev.target.closest('.shot'); if (s) { set = $$('.shot').filter(x => !x.hidden); show(set.indexOf(s)); box.showModal(); } });
  box.addEventListener('click', ev => { const g = ev.target.closest('[data-go]'); if (g) show(at + +g.dataset.go); else if (!ev.target.closest('img')) box.close(); });
  box.addEventListener('keydown', ev => { if (ev.key === 'ArrowRight') show(at + 1); if (ev.key === 'ArrowLeft') show(at - 1); });
}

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
