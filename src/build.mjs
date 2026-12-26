// Builds the static site into /site. No dependencies: node src/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
const load = f => JSON.parse(readFileSync(`${root}content/${f}.json`, 'utf8'));
const S = load('site'), services = load('services'), gallery = load('gallery');
const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tel = p => 'tel:' + p.replace(/[^+\d]/g, '');
const arrow = '<svg class="arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';

const nav = [['', 'Home'], ['about-us/', 'About Us'], ['what-we-do/', 'What We Do'], ['clients/', 'Clients'], ['gallery/', 'Gallery'], ['what-we-do/#overseas-education', 'Overseas Education']];

const mega = up => `<div class="mega"><div class="mega-in"><div class="mega-list">${services.map((s, i) => `<a href="${up}what-we-do/#${s.id}" data-i="${i}">${s.title}${arrow}</a>`).join('')}</div><div class="mega-pic">${services.map((s, i) => `<img src="${up}assets/cards/${s.id}.webp" alt="" loading="lazy"${i ? '' : ' class="on"'}>`).join('')}</div></div></div>`;
const bg = (up, n) => `<div class="bg" aria-hidden="true"><img src="${up}assets/bg/${n}.webp" alt="" loading="lazy"></div>`;

function page({ path, title, desc, body, light }) {
  const up = path ? '../' : './';
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${e(title)}</title>
<meta name="description" content="${e(desc)}">
<link rel="canonical" href="https://eventech.in/${path}">
<meta property="og:type" content="website">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(desc)}">
<meta property="og:image" content="https://eventech.in/assets/img/hero-gala.webp">
<meta name="theme-color" content="#151214">
<link rel="icon" href="${up}favicon.ico">
<link rel="preload" href="${up}assets/fonts/bodoni.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}assets/site.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top" id="top">
 <div class="bar glass">
  <a class="logo" href="${up}"><img src="${up}assets/img/logo-light.png" width="457" height="200" alt="Eventech"></a>
  <button class="menu" id="menu" aria-expanded="false" aria-controls="nav"><span class="vh">Menu</span><i></i><i></i></button>
  <nav id="nav" aria-label="Main">
   <span class="pill" aria-hidden="true"></span>${nav.map(([h, t]) => { const a = `<a class="l" href="${up}${h}"${h === path ? ' aria-current="page"' : ''}>${t}</a>`; return h === 'what-we-do/' ? `<div class="has">${a}${mega(up)}</div>` : a; }).join('')}
   <a class="btn" href="${up}contact/"${path === 'contact/' ? ' aria-current="page"' : ''}>Contact us ${arrow}</a>
  </nav>
 </div>
</header>
<main id="main">
${body(up)}
</main>
<footer class="foot">${bg(up, 'fire')}
 <div class="wrap">
  <div class="foot-brand"><span><img src="${up}assets/img/logo-light.png" width="457" height="200" alt="Eventech" loading="lazy"></span><p>Innovative Concepts, Creative Design, Flawless Execution</p></div>
  <nav aria-label="Services">${services.map(s => `<a href="${up}what-we-do/#${s.id}">${s.title}</a>`).join('')}</nav>
  <address><a href="mailto:${S.email}">${S.email}</a>${S.phones.map(p => `<a href="${tel(p)}">${p}</a>`).join('')}<span>${e(S.address)}</span></address>
  <p class="copy">© ${new Date().getFullYear()} Eventech. All Rights Reserved.</p>
 </div>
</footer>
<script src="${up}assets/site.js" defer></script>
</body>
</html>
`;
  mkdirSync(`${root}site/${path}`, { recursive: true });
  writeFileSync(`${root}site/${path}index.html`, html);
}

const logos = up => `<ul class="logos">${S.clients.map(([f, n]) => `<li><img src="${up}assets/clients/${f}.png" alt="${e(n)}" loading="lazy"></li>`).join('')}</ul>`;
const coreBg = up => S.values.map(([t], i) => bg(up, t.toLowerCase()).replace('"bg"', i ? '"bg swap"' : '"bg swap on"')).join('');
const values = () => `<div class="values">${S.values.map(([t, x]) => `<article class="rise"><h3>${t}</h3><p>${e(x)}</p></article>`).join('')}</div>`;
const shot = (up, g, eager) => `<button class="shot" data-cat="${g.cat}" data-full="${up}assets/gallery/${g.n}.webp"><img src="${up}assets/gallery/${g.n}-s.webp" width="${g.w}" height="${g.h}" alt="${e(g.alt)}"${eager ? '' : ' loading="lazy"'}><span>${services.find(s => s.id === g.cat).title}</span></button>`;
const lightbox = `<dialog id="box" aria-label="Photo viewer"><img alt=""><p></p><button data-go="-1" aria-label="Previous photo">${arrow}</button><button data-go="1" aria-label="Next photo">${arrow}</button><button data-close aria-label="Close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg></button></dialog>`;
const cta = up => `<section class="cta" style="--pic:url(img/hero-gala.webp)">
 <div class="wrap"><div class="glass rise"><h2>Have any questions?</h2><p>If you got any questions, Please do not hesitate to send us a message. We reply within 24 hours!</p><p class="acts"><a class="btn" href="${up}contact/">Write a message ${arrow}</a><a class="btn ghost" href="${tel(S.phones[0])}">Call ${S.phones[0]}</a></p></div></div></section>`;
const head = (up, title, lead, amb, img, alt) => `<section class="head">${bg(up, amb)}<div class="wrap"><div><h1>${title}</h1>${lead ? `<p>${lead}</p>` : ''}</div><figure class="veil"><img src="${up}assets/${img}" alt="${e(alt)}"></figure></div></section>`;

/* Home */
const strip = (up, ns) => `<div class="strip">${ns.map(n => shot(up, gallery.find(g => g.n === n))).join('')}</div>`;
page({
  path: '', title: 'Eventech – Your one stop for special events', desc: 'Founded in 2007, Eventech is a full service event organization for corporate events, social events, exhibitions, conferences, activations and overseas education.',
  body: up => `<section class="hero" aria-label="Highlights">
 ${S.slides.map((s, i) => `<div class="glow${i ? '' : ' on'}" style="background-image:url(${up}assets/ambient/${s.amb}.webp)"></div>`).join('')}
 <div class="panels">${S.slides.map((s, i) => `<article class="slide${i ? '' : ' on'}" id="slide-${i}">
  <img src="${up}assets/${s.img}.webp" alt=""${i ? '' : ' fetchpriority="high"'}>
  <button class="tag" data-slide="${i}" aria-controls="slide-${i}"><span>${s.title}</span></button>
  <div class="say" tabindex="-1"><${i ? 'h2' : 'h1'}>${s.title}</${i ? 'h2' : 'h1'}><p>${s.text}</p><p class="quote">“${s.quote}”</p>
  <p class="acts"><a class="btn" href="${up}${i === 1 ? 'what-we-do/#overseas-education' : 'contact/'}">${i === 1 ? 'Overseas Education' : 'Contact us'} ${arrow}</a><a class="btn ghost" href="${up}${i === 1 ? 'contact/' : 'what-we-do/'}">${i === 1 ? 'Contact us' : 'What We Do'}</a></p></div><i class="time"></i>
 </article>`).join('')}</div>
 <button class="pause glass" id="pause" aria-pressed="false" aria-label="Pause slides"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="p1" d="M7 5v10M13 5v10"/><path class="p2" d="M7 4l9 6-9 6z"/></svg></button>
</section>

<section class="intro">${bg(up, 'lights')}<div class="wrap">
 <p class="big" id="words">${e(S.about[0].split('. ').slice(0, 2).join('. '))}.</p>
 <div class="intro-more rise"><p>${e(S.about[0].split('. ').slice(2).join('. '))}</p><a class="more" href="${up}about-us/">About Us ${arrow}</a></div>
</div></section>

<section class="rail" id="rail" aria-labelledby="rail-h">
 ${services.map((s, i) => `<div class="glow${i ? '' : ' on'}" style="background-image:url(${up}assets/ambient/${s.id}.webp)"></div>`).join('')}
 <div class="wrap row"><h2 id="rail-h">What We Do</h2><div class="arrows"><button class="glass" data-step="-1" aria-label="Previous services">${arrow}</button><button class="glass" data-step="1" aria-label="More services">${arrow}</button></div></div>
 <div class="track" tabindex="0" role="group" aria-label="Services, scroll sideways">${services.map(s => `<a class="card" href="${up}what-we-do/#${s.id}"><img src="${up}assets/cards/${s.id}.webp" alt="" loading="lazy"><div class="glass"><h3>${s.title}</h3><p>${e(S.excerpts[s.id])}</p>${arrow}</div></a>`).join('')}</div>
</section>

<section class="core">${coreBg(up)}<div class="wrap"><h2 class="rise">Our Core Values</h2>${values()}</div></section>

<section class="reel"><div class="wrap row"><h2 class="rise">Gallery</h2><a class="more" href="${up}gallery/">See all photos ${arrow}</a></div>
 ${strip(up, ['36', '32', '43', '17', '38', '28', '37', '33'])}${strip(up, ['09', '35', '45', '39', '02', '24', '14', '34'])}</section>

<section class="abroad" style="--amb:url(ambient/hero-overseas.webp)"><div class="wrap">
 <div class="abroad-top"><h2 class="rise">Overseas education</h2><div class="rise"><p>${e(services[8].blocks[0][1])}</p><a class="btn" href="${up}what-we-do/#overseas-education">Overseas Education ${arrow}</a></div></div>
 <ol class="steps">${S.steps.map(s => `<li class="rise">${s}</li>`).join('')}</ol>
 <ul class="lands">${S.countries.map(c => `<li>${c}</li>`).join('')}</ul>
</div></section>

<section class="who">${bg(up, 'ballroom')}<div class="wrap"><h2 class="rise">Our Clients</h2>${logos(up)}</div></section>
${cta(up)}${lightbox}`
});

/* About */
page({
  path: 'about-us/', title: 'About Us – Eventech', desc: S.about[0].slice(0, 155),
  body: up => `${head(up, 'About Us', '', 'excellence', 'gallery/32.webp', gallery[31].alt)}
<section class="intro"><div class="wrap"><p class="big rise">${e(S.about[0].split('. ').slice(0, 2).join('. '))}.</p><div class="intro-more rise"><p>${e(S.about[0].split('. ').slice(2).join('. '))}</p><p>${e(S.about[1])}</p></div></div></section>
<section class="core">${coreBg(up)}<div class="wrap"><h2 class="rise">Our Core Values</h2>${values()}</div></section>
${cta(up)}`
});

/* What we do */
const blocks = s => {
  let out = '', list = [];
  const flush = () => { if (list.length) out += `<ul class="ticks">${list.map(x => `<li>${e(x)}</li>`).join('')}</ul>`; list = []; };
  s.blocks.forEach(([t, x], i) => {
    if (t === 'li' || x.startsWith('* ')) return list.push(x.replace(/^\* /, ''));
    flush();
    if (t === 'h5') out += `<h3>${e(x)}</h3>`;
    else out += `<p${i ? '' : ' class="lead"'}>${e(x).replace('9654630089', '<a href="tel:+919654630089">9654630089</a>').replace(S.email, `<a href="mailto:${S.email}">${S.email}</a>`)}</p>`;
  });
  flush(); return out;
};
page({
  path: 'what-we-do/', title: 'What We Do – Eventech', desc: 'Corporate events, social events, exhibitions, theme parties, activations, conferences, tour management, sports events and overseas education.',
  body: up => `${head(up, 'What We Do', '', 'lights', 'gallery/19.webp', gallery[18].alt)}
<nav class="jump" aria-label="Services on this page"><div class="glass scroll">${services.map(s => `<a href="#${s.id}">${s.title}</a>`).join('')}</div></nav>
${services.map(s => `<section class="svc" id="${s.id}"><div class="wrap"><div class="svc-side"><h2>${s.title}</h2><figure class="halo veil" style="--amb:url(ambient/${s.id}.webp)"><img src="${up}assets/img/${s.id}.webp" width="774" height="581" alt="${s.title} by Eventech" loading="lazy"></figure><a class="more" href="${up}contact/?subject=${encodeURIComponent(s.title)}">Contact us ${arrow}</a></div><div class="svc-text">${blocks(s)}</div></div></section>`).join('')}
${cta(up)}`
});

/* Clients */
page({
  path: 'clients/', title: 'Clients – Eventech', desc: 'Brands Eventech has worked with, including Castrol, Airtel, Coca-Cola, Honda, AMD and Amway.',
  body: up => `${head(up, 'Clients', '', 'ballroom', 'gallery/29.webp', gallery[28].alt)}<section class="who"><div class="wrap"><h2>Our Clients</h2>${logos(up)}</div></section>${cta(up)}`
});

/* Gallery */
const cats = services.filter(s => gallery.some(g => g.cat === s.id));
page({
  path: 'gallery/', title: 'Gallery – Eventech', desc: 'Photos from Eventech corporate events, weddings, exhibitions, conferences, theme parties and activations.',
  body: up => `${head(up, 'Gallery', '', 'buffet', 'gallery/43.webp', gallery[42].alt)}
<div class="jump"><div class="glass scroll" id="filters" role="group" aria-label="Filter photos"><button aria-pressed="true" data-f="">All</button>${cats.map(s => `<button aria-pressed="false" data-f="${s.id}">${s.title}</button>`).join('')}</div></div>
<section class="photos"><h2 class="vh">Photos</h2><div class="wrap masonry" id="photos">${gallery.map((g, i) => shot(up, g, i < 6)).join('')}</div></section>${lightbox}`
});

/* Contact */
const field = (id, label, type, req, ac) => `<label for="${id}">${label}<input id="${id}" name="${id}" type="${type}" autocomplete="${ac}"${req ? ' required' : ''}></label>`;
page({
  path: 'contact/', title: 'Contact us – Eventech', desc: `Contact Eventech: ${S.email}, ${S.phones.join(', ')}. ${S.address}`,
  body: up => `<section class="reach">${bg(up, 'integrity')}<div class="wrap">
 <div class="reach-info"><h1>Contact us</h1><p class="quote">Have any questions?</p>
  <dl><dt>Email</dt><dd><a href="mailto:${S.email}">${S.email}</a></dd><dt>Call us</dt><dd>${S.phones.map(p => `<a href="${tel(p)}">${p}</a>`).join('')}</dd><dt>Our office</dt><dd>${e(S.address)}<a class="more" href="${e(S.map)}" target="_blank" rel="noopener">Open in Google Maps ${arrow}</a></dd></dl></div>
 <form id="form" class="glass"><h2>Write a message</h2><p>If you got any questions, Please do not hesitate to send us a message. We reply within <b>24 hours</b>!</p>
  <div class="two">${field('name', 'Name', 'text', 1, 'name')}${field('phone', 'Phone', 'tel', 0, 'tel')}</div>
  <div class="two">${field('email', 'Email', 'email', 1, 'email')}${field('subject', 'Subject', 'text', 0, 'off')}</div>
  <label for="message">Message<textarea id="message" name="message" rows="5" required></textarea></label>
  <button class="btn" type="submit">Write in my email app ${arrow}</button><p id="sent" role="status"></p></form>
</div></section>`
});
console.log('Built 6 pages');
