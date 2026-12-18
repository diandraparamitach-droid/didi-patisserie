{
const $ = id => document.getElementById(id);
const stage = $('stage'), door = $('door');
const scenes = { depan: $('front'), toko: $('shop'), dapur: $('kitchen'), oven: $('oven'), kasir: $('kasir'), menu: $('menu') };

// Portrait screens: show the whole scene instead of cropping it
const fit = () => {
  const portrait = innerWidth / innerHeight < 1.1;
  const narrow = portrait || innerWidth <= 900;
  const mode = { ovenArt: narrow ? 'xMinYMid slice' : 'xMidYMid slice', kasirArt: narrow ? 'xMinYMid slice' : 'xMidYMid slice',
                 shopArt: 'xMidYMid slice', kitchenArt: 'xMidYMid slice', stage: portrait ? 'xMidYMid meet' : 'xMidYMid slice' };
  for (const svg of document.querySelectorAll('.scene > svg')) svg.setAttribute('preserveAspectRatio', mode[svg.id] || 'xMidYMid slice');
  stage.setAttribute('viewBox', portrait ? '360 40 1200 1040' : '0 0 1920 1080');
};
addEventListener('resize', fit); fit();

const reset = () => { door.classList.remove('open'); stage.classList.remove('zoom'); $('hint').style.display = ''; };
const show = name => {
  for (const k in scenes) scenes[k].classList.toggle('hidden', k !== name);
  if (name === 'depan') reset();
  history.replaceState(null, '', '#' + (name === 'oven' && typeof items !== 'undefined' ? 'oven-' + items[cur].id : name));
};

let busy = false;
const enterShop = () => {
  if (busy) return; busy = true;
  $('hint').style.display = 'none';
  door.classList.add('open');
  const r = door.getBoundingClientRect(), s = stage.getBoundingClientRect();
  stage.style.transformOrigin = `${r.left + r.width / 2 - s.left}px ${r.top + r.height / 2 - s.top}px`;
  const shade = $('enterShade');
  shade.style.setProperty('--x', `${r.left + r.width / 2}px`);
  shade.style.setProperty('--y', `${r.top + r.height / 2}px`);
  setTimeout(() => stage.classList.add('zoom'), 650);
  setTimeout(() => shade.classList.add('on'), 850);            // step into the dark room
  setTimeout(() => { show('toko'); }, 1550);
  setTimeout(() => { shade.classList.remove('on'); busy = false; }, 1750); // lights on inside
};
const onKey = fn => e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } };
const bind = (el, fn) => { el.addEventListener('click', fn); el.addEventListener('keydown', onKey(fn)); };

bind(door, enterShop);
bind($('kitchenDoor'), () => show('dapur'));
$('backFront').addEventListener('click', () => show('depan'));
$('backShop').addEventListener('click', () => show('toko'));

bind($('ovenNote'), () => show('oven'));
$('mToKitchen').addEventListener('click', () => show('dapur'));
$('mToOven').addEventListener('click', () => show('oven'));
$('backKitchen').addEventListener('click', () => show('dapur'));
// ---------- oven orders ----------
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tabs = $('orderTabs'), ticket = $('ticket');
const resColors = ['#ff8db3', '#9ad3ea', '#9cc792', '#ffd15c', '#b9a2e8', '#f6a35c', '#7cc0dc', '#f7a8c0'];
let cur = 0;
// Two lines in the oven: Kue (marketing & design) and Roti (tech & product)
const LINES = { kue: 'Kue · Marketing & Desain', roti: 'Roti · Tech & Product' };
const lineOf = o => (o.hatSet === 'tech' ? 'roti' : 'kue');
const items = ORDERS.map((o, i) => ({ id: o.id, line: lineOf(o), tab: o.tab }));
items.push({ id: 'menu-kecil', line: 'kue', tab: 'Menu kecil', small: true });
// small menu belongs at the end of the Kue line, before the Roti orders
items.sort((a, b) => (a.line === b.line ? 0 : a.line === 'kue' ? -1 : 1));
const counters = { kue: 0, roti: 0 };
for (const t of items) { if (!t.small) t.num = ++counters[t.line]; t.label = t.small ? 'Menu kecil' : `#0${t.num} ${t.tab}`; }
const lineItems = line => items.map((t, k) => [t, k]).filter(([t]) => t.line === line);
const lineSwitch = $('lineSwitch');
lineSwitch.innerHTML = Object.entries(LINES).map(([k, v]) => `<button type="button" data-line="${k}">${k === 'kue' ? '&#127856;' : '&#129366;'} ${esc(v)}</button>`).join('');
lineSwitch.addEventListener('click', e => { const b = e.target.closest('[data-line]'); if (b) renderOrder(lineItems(b.dataset.line)[0][1], true); });
function drawTabs(line) {
  tabs.innerHTML = lineItems(line).map(([t, k]) => `<button type="button" data-i="${k}" class="${t.small ? 'small' : ''}">${esc(t.label)}</button>`).join('');
  lineSwitch.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.line === line)));
}
tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) renderOrder(+b.dataset.i, true); });

function setCake(o) {
  $('cakeFrost').setAttribute('fill', o.frosting);
  $('cakeStripe').setAttribute('fill', o.sponge);
  $('ovenTimerText').textContent = o.timer;
}
function navHTML(i) {
  const list = lineItems(items[i].line), pos = list.findIndex(([, k]) => k === i);
  const p = list[pos - 1], n = list[pos + 1];
  const prev = p ? `<button type="button" class="prev" data-go="${p[1]}">&#8592; ${esc(p[0].label)}</button>` : '<span></span>';
  let next;
  if (n) next = `<button type="button" class="next" data-go="${n[1]}">${esc(n[0].label)} &#8594;</button>`;
  else if (items[i].line === 'kue') next = `<button type="button" class="next" data-line="roti">&#129366; Roti · Tech &#8594;</button>`;
  else next = '<button type="button" class="next" data-kasir="1">Ke kasir &#8594;</button>';
  return `<div class="tnav">${prev}${next}</div>`;
}
function renderOrder(i, focus) {
  cur = i;
  const it = items[i];
  drawTabs(it.line);
  tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-current', String(+b.dataset.i === i)));
  tabs.querySelector('[aria-current="true"]')?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  if (!scenes.oven.classList.contains('hidden')) history.replaceState(null, '', '#oven-' + it.id);
  if (it.small) {
    ticket.style.setProperty('--frost', '#fbe08c');
    ticket.innerHTML = `<p class="kicker">Menu kecil</p><h2 class="cake">Little bites</h2>
      <p class="meta">Peran lain yang ikut membentuk dapur ini.</p>
      <ul class="menuList">${SMALL_MENU.map(([r, org, d]) => `<li><b>${esc(r)}</b><i>${esc(org)}</i><div>${esc(d)}</div></li>`).join('')}</ul>${navHTML(i)}`;
  } else {
    const o = ORDERS.find(x => x.id === it.id);
    tabs.style.setProperty('--frost', o.frosting);
    setCake(o);
    ticket.innerHTML = `
      <p class="kicker">${esc(LINES[it.line])} · Pesanan #0${it.num}</p>
      <h2 class="cake">${esc(o.cake)}</h2>
      <p class="meta"><b>Klien</b>${esc(o.client)}</p>
      <p class="meta"><b>Posisi</b>${esc(o.role)} · ${esc(o.period)}</p>
      <h3>Topi yang dipakai</h3>
      <div class="hats">${(o.hatSet === 'tech' ? TECH_HATS : HATS).map(h => `<span class="hat ${o.hats.includes(h) ? 'on' : ''}">${esc(h)}</span>`).join('')}</div>
      <div class="cols">
        <section><h3>Jobdesc</h3><ul>${o.job.map(j => `<li>${esc(j)}</li>`).join('')}</ul>
          <div class="challenge"><h3>Tantangan utama</h3><p>${esc(o.problem)}</p>${o.insight ? `<p><b>Insight:</b> ${esc(o.insight)}</p>` : ''}</div></section>
        <section><h3>Resep (strategi)</h3><ol>${o.recipe.map(r => `<li>${esc(r)}</li>`).join('')}</ol></section>
      </div>
      <h3>Kue jadi (hasil)</h3>
      <div class="results">${o.results.map(([b, s], k) => `<div class="res" style="--c:${resColors[k % resColors.length]}"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('')}</div>
      <h3>Dari etalase</h3>
      <div class="gallery">${o.images.map(([f, c]) => `<button type="button" class="polaroid" data-src="assets/designs/${esc(f)}" data-cap="${esc(c)}"><img src="assets/designs/${esc(f)}" alt="${esc(c)}" loading="lazy"><span>${esc(c)}</span></button>`).join('')}</div>
      ${o.links.length ? `<div class="links">${o.links.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)} &#8599;</a>`).join('')}</div>` : ''}
      ${navHTML(i)}`;
  }
  ticket.scrollTop = 0;
  if (focus) ticket.focus({ preventScroll: true });
}
ticket.addEventListener('click', e => {
  if (e.target.closest('[data-kasir]')) return show('kasir');
  const ln = e.target.closest('[data-line]'); if (ln) return renderOrder(lineItems(ln.dataset.line)[0][1], true);
  const go = e.target.closest('[data-go]'); if (go) return renderOrder(+go.dataset.go, true);
  const p = e.target.closest('.polaroid'); if (p) openLB(p.dataset.src, p.dataset.cap);
});
const lb = $('lightbox');
function openLB(src, cap) { $('lbImg').src = src; $('lbImg').alt = cap; $('lbCap').textContent = cap; lb.hidden = false; $('lbClose').focus(); }
const closeLB = () => { lb.hidden = true; };
$('lbClose').addEventListener('click', closeLB);
lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
addEventListener('keydown', e => {
  if (e.key === 'Escape' && !lb.hidden) closeLB();
  if (!scenes.oven.classList.contains('hidden') && lb.hidden && document.activeElement?.tagName !== 'INPUT') {
    const list = lineItems(items[cur].line), pos = list.findIndex(([, k]) => k === cur);
    if (e.key === 'ArrowRight' && list[pos + 1]) renderOrder(list[pos + 1][1], true);
    if (e.key === 'ArrowLeft' && list[pos - 1]) renderOrder(list[pos - 1][1], true);
  }
});
renderOrder(0);

// award poster on the shop wall (desktop) and in the mobile panel
const AWARD = ['assets/awards/sdg-infographic.jpg', 'Juara 4 · SDGs Infographic Pitching Competition, Impact Circle 13.0 (2026) · "Saving the Earth or Saving the Aesthetic?"'];
bind($('awardPoster'), () => openLB(...AWARD));
$('mAward').addEventListener('click', () => openLB(...AWARD));

// ---------- kasir ----------
$('backOven').addEventListener('click', () => show('oven'));
$('startOver').addEventListener('click', () => show('depan'));
document.querySelectorAll('.cvLink').forEach(a => a.addEventListener('click', async e => {
  try { const r = await fetch(e.currentTarget.getAttribute('href'), { method: 'HEAD' }); if (r.ok) return; } catch {}
  e.preventDefault();
  const t = $('toast3'); t.textContent = 'CV-nya sedang dicetak. Hubungi lewat email atau LinkedIn dulu, ya!';
  t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2600);
}));

// Didi's real photo: shown in the window and the wall frame once assets/didi.jpg exists
{
  const img = new Image();
  img.onload = () => document.querySelectorAll('.photoSlot').forEach(el => el.setAttribute('href', img.src));
  img.src = 'assets/didi.jpg';
}

// ---------- quick menu (one-minute summary for busy recruiters) ----------
$('qmCols').innerHTML = Object.entries(LINES).map(([line, title]) => `<section><h2>${line === 'kue' ? '&#127856;' : '&#129366;'} ${esc(title)}</h2><ul>${
  ORDERS.filter(o => lineOf(o) === line).map(o => `<li><a href="#oven-${esc(o.id)}"><b>${esc(o.tab)}</b><span>${esc(o.role)} · ${esc(o.period)}</span><em>${esc(o.results[0][0])} ${esc(o.results[0][1])}</em></a></li>`).join('')
}</ul><a class="qmMore" href="#${line}">Lihat semua ${line === 'kue' ? 'kue' : 'roti'} di oven &#8594;</a></section>`).join('');
$('qmAward').addEventListener('click', () => openLB(...AWARD));
$('backFrontQ').addEventListener('click', () => show('depan'));

const route = () => {
  const n = decodeURIComponent(location.hash.slice(1));
  if (n.startsWith('oven-') || n === 'kue' || n === 'roti') {
    const k = n === 'kue' || n === 'roti' ? lineItems(n)[0][1] : items.findIndex(t => t.id === n.slice(5));
    show('oven'); renderOrder(k >= 0 ? k : 0); return;
  }
  if (n === 'oven') { show('oven'); renderOrder(cur); return; }
  show(scenes[n] ? n : 'depan');
};
addEventListener('hashchange', route); route();
}
