const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover: none)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const vid = (n, extra = '') => `<video src="assets/${n}.mp4#t=2" muted loop playsinline preload="metadata" ${extra}></video>`;
const play = v => v.play().catch(() => {});
const rwf = n => 'RWF ' + n.toLocaleString('en-US');

/* key, name, tint, footage */
const aisles = [
  ['food', 'Food Cupboard', '#c98a3b', 'rice'], ['fresh', 'Fruit & Veg', '#3f9d4a', 'veg'], ['drinks', 'Drinks', '#1f86c9', 'juice'],
  ['bakery', 'Bakery', '#d97b29', 'bread'], ['cellar', 'Cellar · 18+', '#8e2440', 'wine'], ['beauty', 'Beauty', '#b4689f', 'beauty'],
  ['clean', 'Cleaning', '#2aa6a0', 'clean'], ['kitchen', 'Kitchen', '#d9481f', 'kitchen'], ['electric', 'Electronics', '#5566d6', 'blend'],
  ['toys', 'Toys', '#d6456b', 'toys'], ['pets', 'Pet Care', '#8a7a45', 'pet']];

/* footage, name, size, sample price, aisle */
const items = [
  ['water', 'Mineral Water', '1.5 L', 700, 'drinks'], ['milk', 'Fresh Milk', '1 L', 1200, 'drinks'], ['juice', 'Fruit Juice', '1 L', 2500, 'drinks'],
  ['coffee', 'Rwandan Coffee', '500 g', 7800, 'food'], ['honey', 'Pure Honey', '500 g', 5500, 'food'], ['rice', 'Basmati Rice', '5 kg', 17800, 'food'],
  ['veg', 'Cherry Tomatoes', '500 g', 1500, 'fresh'], ['bread', 'Butter Loaf', '600 g', 2200, 'bakery'], ['wine', 'Red Wine', '750 ml', 14000, 'cellar'],
  ['beauty', 'Body Cream', '250 ml', 4500, 'beauty'], ['clean', 'Dish Liquid', '750 ml', 2300, 'clean'], ['kitchen', 'Frying Pan', '28 cm', 16500, 'kitchen'],
  ['blend', 'Blender', '1.5 L', 45000, 'electric'], ['toys', 'Building Blocks', '250 pieces', 12000, 'toys'], ['pet', 'Dog Food', '3 kg', 13500, 'pets']];

/* ---------- story ---------- */
/* Schematic positions, not to scale. */
const branches = [['Centenary', 40, 48], ['UTC', 33, 55], ['Kigali Heights', 52, 43], ['Gishushu', 63, 36], ['Kisimenti', 72, 47], ['Kimironko', 77, 28],
  ['Gacuriro', 48, 22], ['Gikondo', 46, 70], ['Sonatube', 62, 63], ['Kicukiro', 69, 79], ['Rebero', 35, 82]];
$('#dots').innerHTML = branches.map(b => `<i class="dot"><span>${b[0]}</span></i>`).join('');
const phoneItems = ['milk', 'juice', 'honey', 'bread', 'coffee'].map(k => items.find(i => i[0] === k));
$('#plist').innerHTML = phoneItems.map(i => `<div class="pi">${vid(i[0])}<div><b>${i[1]}</b>${rwf(i[3])}</div><i>+</i></div>`).join('');
$('#flyers').innerHTML = ['water', 'veg', 'rice', 'coffee', 'milk', 'bread'].map(n => vid(n, 'class="fly"')).join('');

$('#bokeh').innerHTML = Array.from({ length: 16 }, (_, i) => `<i style="left:${(i * 61) % 100}%;top:${30 + (i * 37) % 65}%;width:${8 + (i * 13) % 34}px;aspect-ratio:1;animation-duration:${7 + i % 6}s;animation-delay:-${i * 1.3}s"></i>`).join('');
let mx = 0, my = 0;                                     // the phone leans toward the pointer
const story = $('#story'), phone = $('#phone'), world = $('#world'), aisleV = $('#aisleV'), finale = $('#finale');
const dots = $$('.dot'), flyers = $$('.fly'), caps = $$('#captions h1'), rows = $$('.pi');
let lastAdded = -1;

function draw() {
  if (!document.body.classList.contains('home')) return;
  const p = reduce ? 1 : clamp(-story.getBoundingClientRect().top / (story.offsetHeight - innerHeight) / .86);   // the rest holds the ending
  const wide = innerWidth >= 900;
  const fit = innerWidth <= 640 ? Math.min((innerHeight - 210) / 724, (innerWidth - 40) / 350) : Math.min(1.15, (innerHeight - 96) / 724);
  $('header').classList.toggle('cine', story.getBoundingClientRect().bottom > 80);

  const added = Math.floor(seg(p, 0, .17) * rows.length);
  if (added !== lastAdded) {
    rows.forEach((r, i) => { r.classList.toggle('in', i < added); r.querySelector('i').textContent = i < added ? '✓' : '+'; });
    $('#pcount').textContent = added + ' items';
    $('#ptotal').textContent = rwf(phoneItems.slice(0, added).reduce((s, i) => s + i[3], 0));
    lastAdded = added;
  }
  $('#island').classList.toggle('on', p > .18 && p < .5);

  const back = seg(p, .25, .46);                       // pull back into the aisle
  const side = wide ? innerWidth * .21 * (1 - back) : 0;  // sits beside the headline, then centres
  const turn = reduce ? 1 : 1 - Math.pow(1 - seg(p, 0, .2), 3);   // camera swings round to face the phone
  const ry = (wide ? -26 : -16) * (1 - turn) + mx * 7 * (1 - back), rx = 8 * (1 - turn) - my * 5 * (1 - back);
  phone.style.transform = `translateX(${side}px) perspective(1700px) rotateY(${ry}deg) rotateX(${rx}deg) rotate(${-3 * (1 - turn) - back * 6}deg) scale(${fit * (1 - back * .58)})`;
  phone.style.setProperty('--glare', `${100 - seg(p, 0, .25) * 100 - mx * 20}%`);
  $('.beam').style.setProperty('--bx', `${50 + side / innerWidth * 100}%`);
  $('.beam').style.translate = `0 ${-back * 100}%`;
  aisleV.style.opacity = back;
  aisleV.style.transform = `scale(${2.3 - back * .8})`;
  flyers.forEach((f, i) => {
    const t = seg(p, .28 + i * .012, .47), a = (i / flyers.length) * Math.PI * 2 + .5;
    f.style.opacity = t && clamp(t * 4) * (1 - seg(p, .5, .56));
    f.style.transform = `translate(${Math.cos(a) * t * innerWidth * .36}px,${Math.sin(a) * t * innerHeight * .34}px) scale(${.2 + t * .8}) rotate(${(i % 2 ? 1 : -1) * t * 12}deg)`;
  });

  const city = seg(p, .53, .66);                       // the shop becomes one point on the map
  const r = city ? Math.pow(1 - city, 2) * 150 : 150;
  world.style.clipPath = `circle(${r}% at 40% 48%)`;
  world.style.transform = `translate(${-10 * city}%,${-2 * city}%)`;
  world.style.visibility = city === 1 ? 'hidden' : 'visible';

  const join = seg(p, .76, .86);                       // lights stream into the lion
  dots.forEach((d, i) => {
    const [, x, y] = branches[i], on = seg(p, .55 + i * .014, .57 + i * .014);
    d.style.left = x + (50 - x) * join + '%';
    d.style.top = y + (50 - y) * join + '%';
    d.style.opacity = on * (1 - seg(p, .84, .88));
    d.firstChild.style.opacity = 1 - join * 3;
  });
  const end = seg(p, .83, .93);
  finale.style.opacity = end;
  finale.style.transform = `scale(${.6 + end * .4})`;
  finale.style.pointerEvents = end > .6 ? 'auto' : 'none';
  finale.inert = end <= .6;
  reveal = end;
  aimDock();

  const promo = $('#promo'), away = seg(scrollY - story.offsetTop, 0, innerHeight * .5);
  promo.style.opacity = 1 - away;
  promo.style.visibility = away === 1 ? 'hidden' : 'visible';

  [[-1, .2], [.27, .49], [.57, .76]].forEach(([a, b], i) => {
    const o = Math.min(seg(p, a, a + .04), 1 - seg(p, b, b + .04));
    caps[i].style.opacity = o;
    caps[i].style.filter = `blur(${(1 - o) * 12}px)`;
    caps[i].style.translate = `0 ${(1 - o) * (p > b ? -40 : 40)}px`;
  });
}
/* ---------- logo docking ---------- */
const emblem = $('#emblem'), flyLion = emblem.firstElementChild, flyName = emblem.lastElementChild;
const slot = $('.brand'), bigLion = $('#finale .lion'), bigName = $('#finale h2');
let reveal = 0, shown = 0, goal = 0, dock = 0, gliding = 0;

function aimDock() {
  const run = story.offsetHeight - innerHeight, at = scrollY - story.offsetTop;
  // fly during the held last stretch, so it lands before the next section appears
  goal = reduce ? clamp(at / (innerHeight * .6)) : clamp((at / run - .87) / .12);
  if (at > run + innerHeight * .2) dock = goal;          // a hard flick or jump: no logo trailing over content
  if (!gliding) glide();
}
function glide() {
  if (!document.body.classList.contains('home')) { gliding = 0; return; }
  const ease = (from, to) => reduce || Math.abs(to - from) < .001 ? to : from + (to - from) * .2;    // trails the scroll
  dock = ease(dock, goal);
  shown = ease(shown, reveal);                       // so a fast scroll up never makes the logo vanish mid-flight
  placeEmblem();
  gliding = dock === goal && shown === reveal ? 0 : requestAnimationFrame(glide);
}
function placeEmblem() {
  const t = dock * dock * (3 - 2 * dock), mix = (a, b) => a + (b - a) * t;
  // the bar starts snug around its links, and widens to make room as the logo arrives
  const head = $('header'), navW = $('#nav').offsetWidth, gap = parseFloat(getComputedStyle(head).columnGap);
  const snug = 24 + $('.actions').offsetWidth + (navW && navW + gap), full = Math.min(1100, document.documentElement.clientWidth - 28);
  head.style.width = mix(snug, full) + 'px';
  head.style.paddingLeft = mix(12, innerWidth <= 640 ? 12 : 18) + 'px';
  const phoneSize = innerWidth <= 640, bar = head.getBoundingClientRect(), left = slot.getBoundingClientRect().left;
  const nameW = bigName.offsetWidth, nameH = bigName.offsetHeight, nameScale = 21 / parseFloat(getComputedStyle(bigName).fontSize);
  const grow = .6 + Math.max(shown, Math.min(1, dock * 8)) * .4, cx = innerWidth / 2, cy = $('.stage').offsetHeight / 2;
  const fly = (el, big, w, h, x, y, scale) => {
    const x0 = cx + (cx - w / 2 - cx) * grow, y0 = cy + (big.offsetTop - cy) * grow;
    el.style.transform = `translate(${mix(x0, x)}px,${mix(y0, y)}px) scale(${mix(grow, scale)})`;
  };
  const size = bigLion.offsetWidth;
  fly(flyLion, bigLion, size, size, left, bar.top + bar.height / 2 - 20, 40 / size);
  fly(flyName, bigName, nameW, nameH, left + 48, bar.top + bar.height / 2 - nameH * nameScale / 2, nameScale);
  slot.style.width = t * (phoneSize ? 40 : 48 + nameW * nameScale) + 'px';
  slot.style.marginRight = mix(-gap, 0) + 'px';
  $('#finale .cta').style.opacity = Math.max(1 - clamp(t * 4), clamp((t - .8) * 5));   // steps aside, then returns
  const cta = $('#finale .cta');                    // recentres once the logo has gone
  cta.style.translate = `0 ${(cy - cta.offsetTop - cta.offsetHeight / 2) * clamp((t - .4) * 3)}px`;
  emblem.style.opacity = Math.max(shown, Math.min(1, dock * 8));
  flyName.style.opacity = phoneSize ? 1 - clamp(t * 1.6) : 1;       // small screens keep just the lion
  flyLion.style.boxShadow = `0 ${24 * (1 - t)}px ${50 * (1 - t)}px #0007`;
  emblem.classList.toggle('light', $('header').classList.contains('cine') || dock < .5);
}

let queued = false;
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } };
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
if (!touch && !reduce) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; queue(); }, { passive: true });

/* "video" mode: scroll the story by itself until the visitor takes over */
let auto = 0;
const stop = () => { cancelAnimationFrame(auto); auto = 0; $('#play').textContent = '▶ Play the story'; };
$('#play').onclick = () => {
  if (auto) return stop();
  const end = story.offsetTop + (story.offsetHeight - innerHeight) * .86, from = scrollY >= end - 5 ? 0 : scrollY, ms = 14000 * (end - from) / end;
  let start;
  $('#play').textContent = '❚❚ Pause';
  const step = t => {
    start ??= t;
    const k = clamp((t - start) / ms);
    scrollTo({ top: from + (end - from) * k, behavior: 'instant' });
    if (k < 1) auto = requestAnimationFrame(step); else stop();
  };
  auto = requestAnimationFrame(step);
};
['wheel', 'touchstart', 'keydown'].forEach(e => addEventListener(e, ev => { if (auto && ev.target !== $('#play')) stop(); }, { passive: true }));
new IntersectionObserver(([e]) => $$('#story video').forEach(v => e.isIntersecting && !reduce ? play(v) : v.pause())).observe(story);

/* ---------- endless aisle ---------- */
const ring = $('#ring'), N = aisles.length;
ring.innerHTML = aisles.map(a => `<div class="bay">${vid(a[3])}<span>${a[1]}<small>Step inside</small></span></div>`).join('');
const bays = $$('.bay');
bays.forEach(b => {                                     // a hovered aisle plays its footage
  b.onpointerenter = e => e.pointerType === 'mouse' && !reduce && play(b.firstChild);
  b.onpointerleave = () => spin();
});
let pos = 0, ringSeen = false;
const current = () => ((Math.round(pos) % N) + N) % N;

function spin() {
  const w = bays[0].offsetWidth;
  bays.forEach((b, i) => {
    const d = ((((i - pos) % N) + N + N / 2) % N) - N / 2, a = Math.abs(d);
    b.style.transform = `translateX(${d * w * .82}px) translateZ(${-a * 230 + (a < .5 ? 60 : 0)}px) rotateY(${-clamp(d, -2, 2) * 26}deg)`;
    b.style.opacity = a > 3.4 ? 0 : 1;
    b.style.zIndex = 100 - Math.round(a * 10);
    b.style.filter = `brightness(${1 - Math.min(a, 3) * .2})`;
    const v = b.firstChild;
    i === current() && ringSeen && !reduce ? play(v) : v.pause();
  });
  $('#aisles').style.setProperty('--tint', aisles[current()][2]);
  $('#aname').textContent = aisles[current()][1].replace(' · 18+', '');
}
const go = n => { pos = Math.round(pos) + n; spin(); };
$$('[data-step]').forEach(b => b.onclick = () => go(+b.dataset.step));
ring.onkeydown = e => {
  if (e.key === 'ArrowLeft') go(-1);
  if (e.key === 'ArrowRight') go(1);
  if (e.key === 'Enter') stepIn();
};
let downX = null, startPos = 0, moved = 0, downBay = -1;
ring.onpointerdown = e => { downX = e.clientX; startPos = pos; moved = 0; downBay = bays.indexOf(e.target.closest('.bay')); ring.setPointerCapture(e.pointerId); ring.classList.add('drag'); };
ring.onpointermove = e => { if (downX === null) return; moved = e.clientX - downX; pos = startPos - moved / 220; spin(); };
ring.onpointerup = ring.onpointercancel = e => {
  if (downX === null) return;
  downX = null; ring.classList.remove('drag'); pos = Math.round(pos);
  if (Math.abs(moved) < 8 && downBay >= 0 && e.type === 'pointerup') {
    if (downBay === current()) stepIn();
    else pos += ((((downBay - pos) % N) + N + Math.floor(N / 2)) % N) - Math.floor(N / 2);
  }
  spin();
};
new IntersectionObserver(([e]) => { ringSeen = e.isIntersecting; spin(); }, { threshold: .2 }).observe($('#aisles'));
addEventListener('resize', spin);

/* the chosen bay swells to fill the screen, then fades into its products */
function stepIn() {
  const i = current(), box = bays[i].getBoundingClientRect(), portal = $('#portal');
  const land = () => visit('shop/' + aisles[i][0]);
  if (reduce) return land();
  portal.innerHTML = vid(aisles[i][3], 'autoplay');
  portal.style.display = 'block';
  const from = { left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px', borderRadius: '160px', opacity: 1 };
  const full = { left: '0px', top: '0px', width: '100vw', height: '100vh', borderRadius: '0px', opacity: 1 };
  portal.animate([from, full], { duration: 550, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).onfinish = () => {
    land();
    portal.animate([full, { ...full, opacity: 0 }], { duration: 450, delay: 150, fill: 'forwards' }).onfinish = () => {
      portal.getAnimations().forEach(a => a.cancel()); portal.style.display = 'none'; portal.innerHTML = '';
    };
  };
}
$('#enter').onclick = stepIn;

/* ---------- products ---------- */
const drops = [12, 27, 46, 63, 81].map((x, n) => `<i class="drop" style="left:${x}%;animation-delay:${[0, .7, .3, 1.1, .5][n]}s"></i>`).join('');
const seen = new IntersectionObserver(es => es.forEach(e => { const on = e.intersectionRatio > .7 && !reduce; on ? play(e.target) : e.target.pause(); e.target.closest('.card').classList.toggle('live', on); }), { threshold: [0, .7] });
function render(list) {
  seen.disconnect();
  $('#grid').innerHTML = list.length ? list.map(i => `<article class="card" data-k="${i[0]}"><div class="media">${vid(i[0])}${i[0] === 'water' ? drops : ''}</div><div class="info"><div><small>${i[2]}</small><b>${i[1]}</b>${rwf(i[3])}</div><button class="add" aria-label="Add ${i[1]} to cart">+ Add</button></div></article>`).join('') : '<p class="empty">No match yet. Try “milk” or “rice”.</p>';
  $$('.card').forEach(c => {
    const v = c.querySelector('video');
    if (touch) return seen.observe(v);
    c.onmouseenter = c.onfocusin = () => reduce || play(v);
    c.onmouseleave = c.onfocusout = () => v.pause();
    if (reduce) return;
    // the card tilts toward the pointer, the footage drifts the other way
    c.onpointermove = e => {
      const r = c.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width), y = clamp((e.clientY - r.top) / r.height);
      const set = (k, val) => c.style.setProperty(k, val);
      set('--rx', `${(.5 - y) * 12}deg`); set('--ry', `${(x - .5) * 14}deg`);
      set('--mx', `${x * 100}%`); set('--my', `${y * 100}%`);
      set('--px', `${(.5 - x) * 14}px`); set('--py', `${(.5 - y) * 14}px`);
    };
    c.onpointerleave = () => c.removeAttribute('style');
  });
}
const shop = { aisle: '', q: '' };
function showProducts() {
  const max = +$('#max').value, sort = $('#sort').value;
  let list = items.filter(i => (!shop.aisle || i[4] === shop.aisle) && (!max || i[3] < max) && i[1].toLowerCase().includes(shop.q));
  if (sort) list = [...list].sort((x, y) => sort === 'name' ? x[1].localeCompare(y[1]) : (x[3] - y[3]) * (sort === 'low' ? 1 : -1));
  $$('#chips button').forEach(c => c.classList.toggle('on', !shop.q && c.dataset.a === shop.aisle));
  $('#shopTitle').textContent = shop.q ? 'Results' : shop.aisle ? aisles.find(x => x[0] === shop.aisle)[1] : 'Shop everything';
  $('#found').textContent = list.length + (list.length === 1 ? ' product' : ' products');
  render(list);
}
$('#chips').innerHTML = `<button data-a="">All</button>` + aisles.map(a => `<button data-a="${a[0]}">${a[1]}</button>`).join('');
$('#chips').onclick = e => {
  const c = e.target.closest('button');
  if (!c) return;
  shop.aisle = c.dataset.a; shop.q = ''; $('#q').value = '';
  history.replaceState(null, '', '#/shop' + (shop.aisle && '/' + shop.aisle));
  showProducts();
};
$('#max').onchange = $('#sort').onchange = showProducts;
$('#q').oninput = e => {
  stop();
  shop.q = e.target.value.trim().toLowerCase(); shop.aisle = '';
  if (page !== 'shop' && shop.q) visit('shop'); else if (page === 'shop') showProducts();
};

/* the search icon opens into a full search bar */
function openSearch(on) {
  $('header').classList.toggle('searching', on);
  document.body.classList.toggle('searching', on);
  $('#searchBtn').setAttribute('aria-expanded', on);
  if (on) $('#q').focus();
}
$('#searchBtn').onclick = () => openSearch(true);
$('#searchClose').onclick = () => { openSearch(false); $('#q').value = ''; $('#q').dispatchEvent(new Event('input')); $('#searchBtn').focus(); };
$('#q').onkeydown = e => { if (e.key === 'Escape') $('#searchClose').click(); };
$('#q').onblur = e => { if (!e.target.value.trim()) openSearch(false); };

/* ---------- pages ---------- */
const titles = { restaurant: 'Restaurant & Café', branches: 'Branches', about: 'About Simba', checkout: 'Checkout' };
let page = 'home', homeY = 0, quiet = false;
history.scrollRestoration = 'manual';

function movePill() {
  const a = $('#nav a[aria-current]'), pill = $('#navpill');
  pill.style.width = (a ? a.offsetWidth : 0) + 'px';
  if (a) pill.style.transform = `translateX(${a.offsetLeft}px)`;
}
function show(name, aisle) {
  if (page === 'home' && name !== 'home') homeY = scrollY;
  const changed = name !== page;
  page = name;
  stop();
  document.body.classList.toggle('home', name === 'home');
  $('#home').hidden = name !== 'home';
  $('#shop').hidden = name !== 'shop';
  $$('[data-view]').forEach(s => s.hidden = s.dataset.view !== name);
  $$('[data-page]').forEach(a => a.dataset.page === name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  drawer.classList.remove('open');
  if (name !== 'shop') openSearch(false);
  movePill();
  if (name === 'shop') { shop.aisle = aisle; if (aisle) shop.q = ''; if (!shop.q) $('#q').value = ''; showProducts(); }
  else { shop.q = ''; $('#q').value = ''; }
  if (name !== 'home') { $('header').classList.remove('cine'); $('header').removeAttribute('style'); }
  if (changed) scrollTo({ top: name === 'home' ? homeY : 0, behavior: 'instant' });
  if (name === 'home') { draw(); dock = goal; shown = reveal; placeEmblem(); spin(); }
  window.onShow?.(name);             // pages.js
}
const parse = () => { const [name, aisle = ''] = location.hash.slice(2).split('/'); return [name === 'shop' || titles[name] ? name : 'home', aisles.some(a => a[0] === aisle) ? aisle : '']; };
/* change page straight away, without the lion transition */
function visit(path) { quiet = true; location.hash = '#/' + path; }

addEventListener('hashchange', () => {
  if (page === 'home' && location.hash && !location.hash.startsWith('#/')) return;   // in-page anchors such as #aisles
  const [name, aisle] = parse(), wipe = $('#wipe'), skip = quiet || reduce || name === page;
  quiet = false;
  if (skip) return show(name, aisle);
  wipe.style.visibility = 'visible';
  wipe.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 170, fill: 'forwards' }).onfinish = () => {
    show(name, aisle);
    wipe.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: 60, fill: 'forwards' }).onfinish = () => {
      wipe.getAnimations().forEach(x => x.cancel()); wipe.style.visibility = 'hidden';
    };
  };
});
$('.brand').onclick = e => { if (page === 'home') { e.preventDefault(); scrollTo({ top: 0 }); } };
addEventListener('resize', movePill);
document.fonts.ready.then(() => { movePill(); if (page === 'home') placeEmblem(); });

/* ---------- cart and demo checkout ---------- */
const cart = {}, drawer = $('#drawer');
const find = k => items.find(i => i[0] === k) || menu.find(i => i[0] === k);   // menu lives in pages.js
function drawCart() {
  const lines = Object.entries(cart).map(([k, q]) => [find(k), q]);
  const n = lines.reduce((s, l) => s + l[1], 0);
  $('#count').textContent = n;
  $('#count').hidden = !n;
  $('#cartBtn').setAttribute('aria-label', `Cart, ${n} ${n === 1 ? 'item' : 'items'}`);
  drawer.innerHTML = `<h2>Your cart</h2>` + (n
    ? lines.map(([i, q]) => `<div class="line"><span>${q} × ${i[1]}</span><b>${rwf(i[3] * q)}</b></div>`).join('') +
      `<div class="line"><b>Total</b><b>${rwf(lines.reduce((s, [i, q]) => s + i[3] * q, 0))}</b></div><br><button data-do="checkout" class="add">Checkout</button> `
    : '<p>Nothing here yet.</p><br>') + `<button data-do="close">Close</button>`;
}
function addToCart(btn) {
  const k = btn.closest('[data-k]').dataset.k;
  const done = () => { cart[k] = (cart[k] || 0) + 1; drawCart(); const c = $('#cartBtn'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); };
  if (reduce) return done();
  const a = btn.getBoundingClientRect(), b = $('#cartBtn').getBoundingClientRect(), d = document.createElement('i');
  d.className = 'flydot'; d.style.left = a.left + 'px'; d.style.top = a.top + 'px'; document.body.append(d);
  const x = b.left - a.left, y = b.top - a.top;
  d.animate([{ transform: 'none' }, { transform: `translate(${x * .4}px,${y * .7 - 80}px) scale(1.1)` }, { transform: `translate(${x}px,${y}px) scale(.2)` }], { duration: 650, easing: 'ease-in-out' })
    .onfinish = () => { d.remove(); done(); };
}
document.addEventListener('click', e => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.matches('[data-k] .add')) addToCart(t);
  else if (t.id === 'cartBtn') { drawCart(); drawer.classList.toggle('open'); }
  else if (t.dataset.do === 'close') drawer.classList.remove('open');
  else if (t.dataset.do === 'checkout') { drawer.classList.remove('open'); location.hash = '#/checkout'; }
});
addEventListener('keydown', e => e.key === 'Escape' && drawer.classList.remove('open'));

drawCart(); show(...parse());
if (page === 'home') { draw(); spin(); movePill(); }
