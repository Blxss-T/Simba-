/* Restaurant, Branches, About and Checkout. Runs after app.js and reuses its helpers.
   Company facts come from the About page on simbaonlineshopping.com. Menu and prices are samples. */

const cafes = ['Centenary', 'Gishushu', 'UTC', 'Gacuriro', 'Kisimenti'];
const inPage = (name, html) => { const s = $('#' + name); s.innerHTML = html; return s; };

/* ---------- restaurant ---------- */
/* group, footage for the panel, dishes: key, name, note, sample price */
const courses = [
  ['Coffee', 'coffee', [['espresso', 'Espresso', 'Short and strong', 1500], ['cappuccino', 'Cappuccino', 'With steamed milk', 2500], ['latte', 'Café Latte', 'Smooth and milky', 2800], ['african', 'African Coffee', 'Brewed with milk and spice', 2500]]],
  ['Bakery', 'bread', [['croissant', 'Butter Croissant', 'From the bakery counter', 1800], ['cake', 'Cake Slice', 'Ask for today’s cake', 2500], ['sandwich', 'Sandwich', 'Made to order', 3500]]],
  ['Kitchen', 'kitchen', [['pizza', 'Pizza Slice', 'Served hot', 2500], ['lasagna', 'Lasagna', 'Baked portion', 5500], ['chicken', 'Grilled Chicken & Fries', 'Plate for one', 7500]]],
  ['Fresh juice', 'juice', [['passion', 'Passion Juice', 'Served cold', 2000], ['mango', 'Mango Juice', 'Served cold', 2000]]]];
/* menu entries for the cart: key, name, size, price, aisle */
const menu = courses.flatMap(([, , dishes]) => dishes.map(([k, name, , price]) => [k, name, 'Café', price, 'cafe']));

inPage('restaurant', `
  <div class="hero">${vid('coffee', 'data-auto')}<div><p class="kicker">Restaurant &amp; Coffee Shop</p><h2>Stay for a cup.</h2>
    <p>Simba Coffee shops and One Trucillo Café, at five branches.</p></div></div>
  <div class="pills" id="courseTabs">${courses.map((c, i) => `<button data-i="${i}" aria-pressed="${!i}">${c[0]}</button>`).join('')}</div>
  <div class="board"><div class="window">${vid('coffee', 'data-auto id="courseV"')}</div><ul id="dishes"></ul></div>
  <p class="note">Sample menu and prices, to be replaced with Simba’s own.</p>
  <h3>Where to sit down</h3>
  <div class="pills">${cafes.map(c => `<a class="chip" href="#/branches" data-branch="${c}">${c}</a>`).join('')}</div>`);

function serve(i) {
  const [, clip, dishes] = courses[i], v = $('#courseV');
  $$('#courseTabs button').forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  if (!v.src.includes(clip)) { v.src = `assets/${clip}.mp4#t=2`; if (!reduce && page === 'restaurant') play(v); }
  $('#dishes').innerHTML = dishes.map(([k, name, note, price], n) => `<li data-k="${k}" style="--n:${n}"><div><b>${name}</b><small>${note}</small></div><span>${rwf(price)}</span><button class="add" aria-label="Add ${name} to cart">+</button></li>`).join('');
}
$('#courseTabs').onclick = e => { const b = e.target.closest('button'); if (b) serve(+b.dataset.i); };
serve(0);

/* ---------- branches ---------- */
inPage('branches', `
  <h2>Find your Simba</h2>
  <p class="sub">${branches.length} branches across Kigali. Tap a light on the map or a name in the list.</p>
  <div class="pills" id="branchFilter"><button data-f="" aria-pressed="true">All branches</button><button data-f="cafe" aria-pressed="false">With coffee shop</button></div>
  <div class="finder">
    <div class="citymap">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M-5 62C20 50 30 70 48 52S75 30 105 34M20 -5C30 25 55 35 52 55S60 85 72 105M-5 28C25 34 40 20 62 30S90 60 105 66M8 105C22 80 45 82 58 68S88 55 92 -5"/></svg>
      ${branches.map(([n, x, y]) => `<button class="pin" data-b="${n}" style="left:${x}%;top:${y}%" aria-label="${n}"><span>${n}</span><i class="mark" aria-hidden="true"><i class="lion" style="--s:34px"></i></i></button>`).join('')}
      <small>Schematic map, not to scale</small>
    </div>
    <div class="side"><div id="branchCard" role="status"></div><ul id="branchList"></ul></div>
  </div>`);

let chosen = 'Centenary', onlyCafe = false;
function drawBranches() {
  const list = branches.map(b => b[0]).filter(n => !onlyCafe || cafes.includes(n));
  if (!list.includes(chosen)) chosen = list[0];
  $('#branchList').innerHTML = list.map(n => `<li><button data-b="${n}" aria-pressed="${n === chosen}">Simba ${n}${cafes.includes(n) ? '<em>Café</em>' : ''}</button></li>`).join('');
  $$('.pin').forEach(p => { p.hidden = !list.includes(p.dataset.b); p.classList.toggle('on', p.dataset.b === chosen); });
  $('#branchCard').innerHTML = `<h3>Simba ${chosen}</h3><p>${cafes.includes(chosen) ? 'Supermarket and coffee shop' : 'Supermarket'}</p>
    <a class="cta orange" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Simba Supermarket ' + chosen + ' Kigali')}">Get directions</a>`;
}
$('#branches').addEventListener('click', e => {
  const b = e.target.closest('[data-b]'), f = e.target.closest('[data-f]');
  if (b) chosen = b.dataset.b;
  if (f) { onlyCafe = !!f.dataset.f; $$('#branchFilter button').forEach(x => x.setAttribute('aria-pressed', x === f)); }
  if (b || f) drawBranches();
});
$$('[data-branch]').forEach(a => a.addEventListener('click', () => { chosen = a.dataset.branch; drawBranches(); }));
drawBranches();
/* pointing at a name in the list drops the lion on its spot too */
const peek = e => { const b = e.target.closest('#branchList [data-b]'); $$('.pin').forEach(p => p.classList.toggle('peek', !!b && p.dataset.b === b.dataset.b)); };
$('#branches').addEventListener('pointerover', peek);
$('#branches').addEventListener('focusin', peek);

/* ---------- about ---------- */
inPage('about', `
  <div class="hero">${vid('aisle', 'data-auto')}<div><p class="kicker">About us</p><h2>Kigali’s everyday<br>supermarket.</h2>
    <p>Meeting people’s daily needs in Kigali since 2008.</p></div></div>
  <div class="stats">${[[branches.length, '', 'branches in Kigali'], [450, '+', 'jobs created at launch'], [cafes.length, '', 'branches with coffee shops']]
    .map(([n, plus, label]) => `<div><b data-n="${n}" data-plus="${plus}">${n}${plus}</b><span>${label}</span></div>`).join('')}</div>
  <h3>Our story</h3>
  <ol class="timeline">
    <li><b>3 December 2007</b><p>Simba Supermarket Ltd is established, founded by Mr. Teklay Teame and partners.</p></li>
    <li><b>8 August 2008</b><p>Official launch, creating over 450 jobs for Rwandans.</p></li>
    <li><b>Today</b><p>${branches.length} branches, with butchery, bakery and coffee shop services.</p></li>
  </ol>
  <h3>Under one roof</h3>
  <div class="tiles">${[['rice', 'Supermarket', 'Food, cosmetics, toys, furniture, clothing and stationery.'], ['veg', 'Fresh counters', 'Fruit, vegetables and butchery.'], ['bread', 'Bakery', 'Bread and cakes.'], ['coffee', 'Coffee shop', 'Simba Coffee and One Trucillo Café.']]
    .map(([clip, t, d]) => `<article>${vid(clip, 'data-auto')}<div><b>${t}</b><p>${d}</p></div></article>`).join('')}</div>
  <h3>From near and far</h3>
  <p class="wide">Products imported from Europe, Egypt, Dubai, China, Turkey and more. Simba serves families, international organisations, NGOs, private companies and government ministries.</p>
  <a class="cta orange" href="#/branches">Visit a branch</a>`);

function countUp() {
  if (reduce) return;
  $$('.stats b').forEach(el => {
    let start;
    const step = t => {
      start ??= t;
      const k = clamp((t - start) / 1400);
      el.textContent = Math.round(+el.dataset.n * (1 - Math.pow(1 - k, 3))) + el.dataset.plus;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

/* ---------- checkout (demo: nothing is sent or charged) ---------- */
inPage('checkout', `
  <h2>Checkout</h2>
  <p class="sub">Demo only. No money moves and nothing is sent. Delivery comes in a later phase.</p>
  <div class="co">
    <form id="payForm">
      <fieldset><legend>1. Pick up at</legend><select id="pickup" aria-label="Pick-up branch">${branches.map(b => `<option>${b[0]}</option>`).join('')}</select></fieldset>
      <fieldset><legend>2. Pay with</legend>
        <div class="methods">${['Mobile Money', 'Card'].map((m, i) => `<label><input type="radio" name="method" value="${m}" ${i ? '' : 'checked'}><span>${m}</span></label>`).join('')}</div>
        <div id="momoBox" class="payview"><label>Phone number<input value="07XX XXX XXX" readonly></label><p>You would approve the payment on your phone.</p></div>
        <div id="cardBox" class="payview" hidden><div class="plastic"><i></i><b>•••• •••• •••• ••••</b><span>DEMO CARD</span><span>MM/YY</span></div><p>Card details would be entered on the payment provider’s secure page.</p></div>
      </fieldset>
      <label id="age" hidden><input type="checkbox" id="adult"> I am 18 or older. ID is checked at pick-up.</label>
      <button id="payBtn" class="orange"></button>
    </form>
    <aside id="summary" aria-label="Order summary"></aside>
  </div>
  <div id="done" hidden></div>`);

const total = () => Object.entries(cart).reduce((s, [k, q]) => s + find(k)[3] * q, 0);
function drawCheckout() {
  const keys = Object.keys(cart);
  $('#summary').innerHTML = '<h3>Your order</h3>' + (keys.length
    ? keys.map(k => `<div class="line"><span>${find(k)[1]}<small>${rwf(find(k)[3])}</small></span><span class="qty"><button type="button" data-q="-1" data-key="${k}" aria-label="One less ${find(k)[1]}">−</button>${cart[k]}<button type="button" data-q="1" data-key="${k}" aria-label="One more ${find(k)[1]}">+</button></span></div>`).join('') +
      `<div class="line"><b>Total</b><b>${rwf(total())}</b></div>`
    : '<p>Your cart is empty.</p><a class="cta orange" href="#/shop">Browse the shop</a>');
  const alcohol = keys.some(k => find(k)[4] === 'cellar');
  $('#age').hidden = !alcohol;
  $('#adult').required = alcohol;
  $('#payBtn').disabled = !keys.length;
  $('#payBtn').textContent = keys.length ? `Pay ${rwf(total())} (demo)` : 'Nothing to pay';
}
$('#summary').onclick = e => {
  const b = e.target.closest('[data-q]');
  if (!b) return;
  const k = b.dataset.key;
  cart[k] += +b.dataset.q;
  if (cart[k] < 1) delete cart[k];
  drawCart(); drawCheckout();
};
const payMethod = () => $('#payForm').elements.method.value;
$('#payForm').onchange = () => {
  $('#momoBox').hidden = payMethod() !== 'Mobile Money';
  $('#cardBox').hidden = payMethod() !== 'Card';
};
let paying = 0;
$('#payForm').onsubmit = e => {
  e.preventDefault();
  if (!Object.keys(cart).length) return;
  const paidTotal = total(), branch = $('#pickup').value;
  $('#payBtn').disabled = true;
  $('#payBtn').textContent = payMethod() === 'Card' ? 'Checking card…' : 'Waiting for approval…';
  paying = setTimeout(() => {
    Object.keys(cart).forEach(k => delete cart[k]);
    drawCart();
    $('#payForm').reset(); $('#payForm').onchange();
    $('.co').hidden = true;
    $('#done').hidden = false;
    $('#done').innerHTML = `<i class="tick">✓</i><h3>Order received</h3><p>${rwf(paidTotal)} for pick-up at Simba ${branch}.<br>Demo only: no money was taken.</p><a class="cta orange" href="#/shop">Keep shopping</a>`;
    scrollTo({ top: 0, behavior: 'instant' });
  }, 1800);
};

/* ---------- Christmas offers (sample). Alcohol and cigarettes are never promoted here. ---------- */
const offers = [['coffee', 'Rwandan Coffee', '500 g', 7800, 6500, 'food'], ['honey', 'Pure Honey', '500 g', 5500, 4500, 'food'],
  ['toys', 'Building Blocks', '250 pieces', 12000, 9500, 'toys'], ['kitchen', 'Frying Pan', '28 cm', 16500, 13900, 'kitchen']];
offers.forEach(([clip, name, size, , price, aisle]) => menu.push([clip, name + ' (Christmas offer)', size, price, aisle, 'xmas-' + clip]));
menu.forEach(m => { if (m[5]) m[0] = m[5]; });       // offers go in the cart under their own key, at the offer price
const snow = Array.from({ length: 70 }, (_, i) => {
  const size = 2 + (i * 7) % 6, secs = 7 + (i * 5) % 9;
  return `<i style="left:${(i * 37.7) % 100}%;width:${size}px;height:${size}px;opacity:${.35 + (i % 5) * .13};animation-duration:${secs}s;animation-delay:-${(i * 1.7) % secs}s"></i>`;
}).join('');
inPage('offers', `
  <div class="snow" aria-hidden="true">${snow}</div>
  <p class="kicker">Festive season</p><h2>Christmas at Simba</h2><p class="sub">Sample offers, to show how promotions would look.</p>
  <div class="deals">${offers.map(([clip, name, size, was, now]) => `<article data-k="xmas-${clip}">${vid(clip, 'data-auto')}<em>−${Math.round((1 - now / was) * 100)}%</em>
    <div><small>${size}</small><b>${name}</b><p><s>${rwf(was)}</s> <strong>${rwf(now)}</strong></p><button class="add" aria-label="Add ${name} to cart">+ Add</button></div></article>`).join('')}</div>`);

/* ---------- shared ---------- */
const autoplayer = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && !reduce ? play(e.target) : e.target.pause()));
$$('video[data-auto]').forEach(v => autoplayer.observe(v));

window.onShow = name => {
  clearTimeout(paying);                              // leaving the page cancels a pending demo payment
  if (name === 'about') countUp();
  if (name === 'checkout') { $('.co').hidden = false; $('#done').hidden = true; drawCheckout(); }
};
window.onShow(page);
