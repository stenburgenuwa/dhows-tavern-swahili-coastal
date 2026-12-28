// Concept C effects: the host sways once when the page opens and answers every touch; plates fill the party mat; cloths grow into the next page.
// Nothing a guest needs depends on this, and with reduced motion everything stands still in its finished state.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const r1 = (n) => Math.round(n * 10) / 10;
  const arm = ([bx, by, ox, oy, x, y, R, dir, wrap, w0, sh = 0.3, ex = 2], sway = 0, ph = 0, from = 0) => {
    const dl = Math.atan2(y - by, x - bx), a0 = dl - dir * Math.PI / 2, E = [x + R * Math.cos(a0), y + R * Math.sin(a0)], tx = Math.cos(dl), ty = Math.sin(dl), L = Math.hypot(E[0] - bx, E[1] - by) * 0.48;
    const P = [[bx, by], [bx + ox * L, by + oy * L], [E[0] - tx * L, E[1] - ty * L], E], c = [], N = 22, M = 26;
    for (let i = 0; i <= N; i++) { const t = i / N, u = 1 - t; c.push([0, 1].map((k) => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k])); }
    for (let i = 1; i <= M; i++) { const t = i / M, a = a0 + dir * wrap * t, r = R * (1 - sh * t ** ex); c.push([x + r * Math.cos(a), y + r * Math.sin(a)]); }
    let len = 0; const s = [0]; for (let i = 1; i < c.length; i++) { len += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]); s.push(len); }
    if (from < 0) from = s[N + Math.round(-from * M)] / len;
    const reach = s[N] / len, move = (v) => { const g = Math.min(1, v / reach) ** 2; return [sway * g * Math.sin(ph + v * 2.4), sway * g * Math.cos(ph * 1.3 + v * 2)]; };
    const q = c.map((p, i) => { const m = move(s[i] / len); return [p[0] + m[0], p[1] + m[1]]; }), A = [], B = [], D = [], w = (v) => w0 * ((1 - v) ** 0.72 * 0.9 + 0.1);
    let dots = '', next = w0 * 1.5;
    q.forEach((p, i) => { const f = q[Math.max(0, i - 1)], g = q[Math.min(q.length - 1, i + 1)], h = Math.hypot(g[0] - f[0], g[1] - f[1]) || 1, nx = -(g[1] - f[1]) / h, ny = (g[0] - f[0]) / h, v = s[i] / len, W = w(v);
      if (v >= from) { A.push([p[0] + nx * W, p[1] + ny * W]); B.push([p[0] - nx * W, p[1] - ny * W]); } if (v >= from && v > 0.1 && v < 0.93) D.push([p[0] - nx * W * 0.52 * dir, p[1] - ny * W * 0.52 * dir]);
      while (i && s[i] >= next && next < len * 0.97) { const k = (next - s[i - 1]) / (s[i] - s[i - 1]), W2 = w(next / len), rr = W2 * 0.36, X = q[i - 1][0] + (p[0] - q[i - 1][0]) * k + nx * W2 * 0.36 * dir, Y = q[i - 1][1] + (p[1] - q[i - 1][1]) * k + ny * W2 * 0.36 * dir; if (next / len >= from) dots += `M${r1(X - rr)} ${r1(Y)}a${r1(rr)} ${r1(rr)} 0 1 0 ${r1(rr * 2)} 0a${r1(rr)} ${r1(rr)} 0 1 0 ${r1(-rr * 2)} 0`; next += rr * 2 + W2 * 0.34 + 1.4; } });
    const soft = (l) => l.slice(1, -1).map((p, i) => `Q${r1(p[0])} ${r1(p[1])} ${r1((p[0] + l[i + 2][0]) / 2)} ${r1((p[1] + l[i + 2][1]) / 2)}`).join('');
    const back = [...B].reverse(), e = A.at(-1), b = back[0], tip = w(1);
    return [`M${r1(A[0][0])} ${r1(A[0][1])}${soft(A)}L${r1(e[0])} ${r1(e[1])}A${r1(tip)} ${r1(tip)} 0 0 0 ${r1(b[0])} ${r1(b[1])}${soft(back)}L${r1(back.at(-1)[0])} ${r1(back.at(-1)[1])}`, dots, `M${r1(D[0][0])} ${r1(D[0][1])}${soft(D)}`, move(1)];
  };

  /* ---------- the party planner ---------- */
  const MAX = 150, kind = (s) => (/pilau|biryani/i.test(s) ? 'rice' : /stew|curry/i.test(s) ? 'stew' : /octopus/i.test(s) ? 'octo' : /calamari/i.test(s) ? 'rings' : /prawn/i.test(s) ? 'prawn' : /fish|snapper/i.test(s) ? 'fish' : 'meat');
  const sideOf = (s) => (/ugali/i.test(s) ? 'ugali' : /rice/i.test(s) ? 'grain' : /potato/i.test(s) ? 'potato' : 'greens'), cupOf = (s) => (/tea|coffee|chocolate/i.test(s) ? 'cup' : /water|soda|predator|monster|red bull|lemonade/i.test(s) ? 'bottle' : 'glass');
  // where each plate stands for a table of n
  const tablePlan = (n) => { const W = 600, H = 400; let best = [0, 1]; for (let c = 1; c <= n; c++) { const s = Math.min(W / c, H / Math.ceil(n / c)); if (s > best[0] + 0.01) best = [s, c]; }
    const [s0, cols] = best, s = Math.min(s0, 210), rows = Math.ceil(n / cols), out = []; for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), k = r === rows - 1 ? n - r * cols : cols; out.push([r1(W / 2 + (i % cols - (k - 1) / 2) * Math.min(W / cols, s * 1.15)), r1(H / 2 + (r - (rows - 1) / 2) * Math.min(H / rows, s)), Math.round(s / 1.06) / 100]); } return out; };
  const PARTY = ['birthday-graduation', 'graduation', 'mbuzi', 'gala', 'cocktail-white', 'sundowner'];
  let used = null, occasion = ''; // the planner a guest has worked with, and the party they chose in it
  $$('.spread').forEach((box) => {
    const g = $('.guide', box), f = $('form', g), n = f.elements.n, b = $('.g-book', g), total = $('.g-total', g), say = $('.mat-say', box), more = $('.mat-more', box), room = $('.sets', box), pid = `#${$('defs>g:last-child', box).id}`, title = $('h3', g), words = [title.textContent, b.textContent];
    let was = total.textContent, own = false;
    const name = (k) => f.elements[k].selectedOptions[0].dataset.n || '';
    const lay = () => { const c = Math.floor(+n.value), ok = c >= 1 && c <= 5000, k = ok ? Math.min(c, MAX) : 0, at = tablePlan(k), pre = $('defs>g', box).id.split('-')[0], d = +f.elements.d?.value || 1;
      // one copy of the place setting for each guest: new ones start at their place, small, and grow; the ones that leave go at once
      while (room.children.length > k) room.lastChild.remove(); const fresh = [];
      at.forEach(([x, y, z], i) => { let u = room.children[i]; if (!u) { u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('class', 'set'); u.setAttribute('href', pid); room.append(u); if (!still) { u.style.transform = `translate(${x}px,${y}px) scale(0)`; fresh.push([u, x, y, z]); return; } } u.style.transform = `translate(${x}px,${y}px) scale(${z})`; });
      if (fresh.length) { void box.offsetWidth; fresh.forEach(([u, x, y, z]) => { u.style.transform = `translate(${x}px,${y}px) scale(${z})`; }); }
      // the dish is drawn once, so all the plates change together
      { const set = $(pid, box), side = name('s'), cup = name('k'); $('.main', set).setAttribute('href', `#${pre}-${kind(name('m'))}`); $('.side', set).classList.toggle('off', !side); if (side) $('.side', set).setAttribute('href', `#${pre}-${sideOf(side)}`); $('.cup', set).classList.toggle('off', !cup); if (cup) $('.cup', set).setAttribute('href', `#${pre}-${cupOf(cup)}`); }
      more.textContent = c > MAX && ok ? `+${(c - MAX).toLocaleString('en-GB')} more` : '';
      $('b', say).textContent = ok ? c.toLocaleString('en-GB') : '?'; $('span', say).textContent = `${c === 1 ? 'person' : 'people'}${d > 1 ? `, ${d} days` : ''}`;
      if (total.textContent !== was) { was = total.textContent; if (!still) total.animate([{ transform: 'none' }, { transform: 'scale(1.09) rotate(-1.200deg)' }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.3,1.6,.5,1)' }); } };
    // the party chosen here is the party the form opens with
    const setParty = (t) => { occasion = t; b.dataset.enquire = t; b.href = `contact.html?type=${t}`; const gala = t === 'gala'; title.textContent = gala ? 'Dinner for your guests' : words[0]; b.textContent = gala ? 'Plan a gala with this' : words[1]; if (gala) delete b.dataset.extra; else b.dataset.extra = 'Food for everyone';
      if (!own) { n.value = gala ? 80 : n.defaultValue; const o = [...f.elements.m.options].find((x) => x.dataset.n === (gala ? 'Biryani' : 'Chicken Pilau')); if (o) f.elements.m.value = o.value, o.selected = true; } };
    if (f.elements.o) { setParty('birthday-graduation'); occasion = ''; box.party = (t) => { [...f.elements.o].forEach((x) => { x.checked = x.value === t; }); setParty(t); f.dispatchEvent(new Event('input', { bubbles: true })); }; }
    if (g.dataset.type === 'corporate') b.dataset.extra = 'I need a written quote';
    // before the shared script adds it up, so that the sum and the party always match
    f.addEventListener('input', (e) => { used = g; if (e.target.name === 'o') setParty(e.target.value); else if (e.target !== f) own = true; }, true);
    f.addEventListener('input', lay);
    $$('.step', f).forEach((s) => { s.hidden = false; s.addEventListener('click', () => { const v = Math.floor(+n.value) || 0, by = +s.dataset.by, step = v + by <= 10 ? 1 : v + by <= 60 ? 5 : 10; n.value = Math.max(1, Math.min(5000, v % step ? (by > 0 ? Math.ceil(v / step) : Math.floor(v / step)) * step : v + by * step)); n.dispatchEvent(new Event('input', { bubbles: true })); }); });
    $$('.occ-pick input', f).forEach((x) => x.addEventListener('change', (e) => e.stopPropagation()));
  });
  $$('.to-gala').forEach((a) => a.addEventListener('click', () => $('.spread').party?.('gala')));

  // Once a guest has used the planner, their numbers go with them whichever party, place or quote button they press, and so does the party they chose.
  const OWN = new WeakMap(), TAKES = [...PARTY, 'party-other', 'corporate', 'catering', ''];
  addEventListener('click', (e) => { const a = e.target.closest?.('[data-enquire]'); if (!a || !a.closest('main,header,.dock,.foot,#menu')) return;
    if (!OWN.has(a)) OWN.set(a, { ask: a.dataset.ask || '', enquire: a.dataset.enquire, extra: a.dataset.extra || '' });
    const mine = OWN.get(a), b = used && $('.g-book', used);
    if (a.classList.contains('g-book')) { if (mine.enquire === 'catering' && !/transport and serving/.test(a.dataset.ask)) a.dataset.ask += ' Please add transport and serving to the quote.'; return; }
    if (occasion && mine.enquire === 'birthday-graduation' && !a.closest('.flags,.banner')) a.dataset.enquire = occasion;
    if (!b || !TAKES.includes(mine.enquire)) return;
    a.dataset.guests = b.dataset.guests; if (b.dataset.days) a.dataset.days = b.dataset.days; a.dataset.ask = [mine.ask, b.dataset.ask, mine.enquire === 'catering' ? 'Please add transport and serving to the quote.' : ''].filter(Boolean).join(' '); }, true);

  /* ---------- which night should we save? the next eight days ---------- */
  $$('.week').forEach((ul) => { const pad = (n) => String(n).padStart(2, '0'); ul.hidden = false;
    for (let i = 0; i < 8; i++) { const d = new Date(); d.setDate(d.getDate() + i); const a = document.createElement('a'); a.href = 'contact.html?type=entertainment'; a.dataset.enquire = 'entertainment'; a.dataset.date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      a.innerHTML = `<span>${i ? d.toLocaleDateString('en-GB', { weekday: 'short' }) : 'Today'}</span> <b>${d.getDate()}</b> <span>${d.toLocaleDateString('en-GB', { month: 'short' })}</span>`; const li = document.createElement('li'); li.append(a); ul.append(li); } });

  /* ---------- the form: a drawing beside each choice, and how the answer comes ---------- */
  { const form = $('#enquiry form'); if (form) {
    Object.entries({ table: 'fish', party: 'cake', dhow: 'dhow', night: 'mic', work: 'tea', catering: 'pot', call: 'phone', ask: 'ask' }).forEach(([k, t]) => $(`input[name=job][value=${k}]`, form)?.insertAdjacentHTML('afterend', `<svg aria-hidden="true"><use href="#toy-${t}"/></svg>`));
    const how = document.createElement('p'); how.className = 'how'; $('button.go', form).before(how); const job = () => $('input[name=job]:checked', form)?.value, tell = () => { how.textContent = job() === 'call' ? 'We call you on the number you leave here.' : 'We reply on the phone number you leave here.'; };
    const ask = () => { if (job() === 'dhow') $$('input[name=extras]', form).slice(0, 2).forEach((x) => { x.checked = true; }); }; // price and safety, always asked for a dhow ride
    form.addEventListener('change', (e) => { if (e.target.name === 'job') { tell(); ask(); } });
    // on the booking page the day and the number of people show from the start, for a table; the other choices stay in sight
    if ($('.ask-form')) { if (!job()) { const t = $('input[name=job][value=table]', form); t.checked = true; t.dispatchEvent(new Event('change', { bubbles: true })); } else ask(); }
    tell(); document.addEventListener('click', (e) => { if (e.target.closest('[data-enquire]')) tell(); }); } }

  /* ---------- the invitation to go on: it leaves with the first scroll, and steps aside if a very low screen would put it over words ---------- */
  { const cue = $('.cue'), first = $('main>.leso'); if (cue && first) { let over = false; const set = () => cue.classList.toggle('away', over || scrollY > 30);
    const look = () => { if (scrollY > 30) return; const r = cue.getBoundingClientRect(); over = $$('h1,h2,p,.btn,.name,.ticket,.jina', $('main')).some((e) => { if (cue.contains(e) || !e.checkVisibility()) return false; const b = e.getBoundingClientRect(); return b.width && b.left < r.right - 4 && b.right > r.left + 4 && b.top < r.bottom - 4 && b.bottom > r.top + 4; }); set(); };
    setTimeout(look, 2600); // the arms have come to rest by then
    addEventListener('scroll', set, { passive: true }); addEventListener('resize', look); document.fonts?.ready.then(look); look(); } }

  /* ---------- cloths ---------- */
  $$('.pile').forEach((p) => p.addEventListener('click', () => p.classList.add('used')));
  if (still) return;
  // the cloth, plate or thing you press becomes the next page's opening cloth
  addEventListener('click', (e) => { const a = e.target.closest?.('a[href]'); if (!a || a.dataset.enquire !== undefined || !/^[a-z]+\.html/.test(a.getAttribute('href')) || e.metaKey || e.ctrlKey) return; const from = a.closest('.kanga') || a, now = $('main>.leso'); if (a instanceof SVGElement || a.classList.contains('btn') && !a.closest('.kanga')) return; if (now) now.style.viewTransitionName = 'none'; from.style.viewTransitionName = 'kanga'; });
  addEventListener('pageshow', (e) => { if (e.persisted) $$('[style*=view-transition-name]').forEach((x) => { x.style.viewTransitionName = ''; }); });

  /* ---------- the host ---------- */
  $$('svg.host, svg.scene').forEach((svg) => { const pupils = $$('.pupil', svg), body = $('.body', svg); if (!pupils.length) return;
    let t = 0; const look = (x, y) => { if (t) return; t = requestAnimationFrame(() => { t = 0; const b = $('.eye', svg).getBoundingClientRect(), dx = x - b.right, dy = y - b.top, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160); pupils.forEach((p) => { p.style.transform = `translate(${r1(11 * k * dx / d)}px,${r1(10 * k * dy / d)}px)`; }); }); };
    const at = (el) => { const r = ($('.toy', el) || el).getBoundingClientRect(); look(r.left + r.width / 2, r.top + r.height / 2); };
    svg.closest('section').addEventListener('pointermove', (e) => look(e.clientX, e.clientY), { passive: true });
    $$('a', svg).forEach((a) => { a.addEventListener('focus', () => at(a)); a.addEventListener('pointerdown', () => { at(a); body.classList.remove('boo'); void svg.getBoundingClientRect(); body.classList.add('boo'); }); }); });

  // Arms sway like something under water, once when the page opens and a little as you scroll.
  $$('svg.host, svg.arms:not(.tip), svg.scene').forEach((svg, n) => {
    const box = svg.closest('.grip'), tip = box && $('.tip .arm', box), arms = $$('.arm:not(.still)', svg).map((g, i) => ({ spec: g.dataset.arm.split(' ').map(Number), cut: +g.dataset.from || 0, paths: [...g.children], held: box ? null : g.parentNode.querySelector('.held'), i }));
    arms.forEach((a) => { a.home = a.held?.getAttribute('transform'); });
    const plates = box ? $$('.on-arm', box) : [], low = box ? 9 : 24; let power = svg.classList.contains('host') ? 1 : 0.8, seen = false, busy = 0, t0 = 0, last = scrollY;
    const put = (paths, [d, dots, line]) => { paths[0].setAttribute('d', d); paths[1].setAttribute('d', dots); paths[2].setAttribute('d', line); };
    const draw = (t) => { power *= 0.982; const s = (t - t0) / 1000;
      arms.forEach((a) => { const big = a.spec[6] > 150, w = [(big ? 9 : low) * power, s * 2.6 + (big ? 0 : a.i * 1.7) + n], now = arm(a.spec, ...w, a.cut), m = now[3]; put(a.paths, now); a.held?.setAttribute('transform', `translate(${r1(m[0])} ${r1(m[1])}) ${a.home}`);
        if (tip) { put([...tip.children], arm(a.spec, ...w, +tip.dataset.from)); const z = svg.clientWidth / svg.viewBox.baseVal.width; plates.forEach((p, i) => { const k = 1 - i * 0.3; p.style.translate = `${r1(m[0] * z * k)}px ${r1(m[1] * z * k)}px`; }); } });
      busy = seen && power > 0.012 ? requestAnimationFrame(draw) : 0; };
    const wake = () => { if (!busy && seen) { if (!t0) t0 = performance.now(); busy = requestAnimationFrame(draw); } };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(svg);
    addEventListener('scroll', () => { const v = Math.abs(scrollY - last); last = scrollY; if (seen && v > 2) { power = Math.min(0.7, power + v / 1100); wake(); } }, { passive: true });
  });
})();
