// Concept C effects: the arms sway like something under water, once when the page opens and again as you scroll. Nothing a guest needs depends on this.
{
  const r1 = (n) => Math.round(n * 10) / 10;
  const arm = ([bx, by, ox, oy, x, y, R, dir, wrap, w0], sway = 0, ph = 0) => {
    const dl = Math.atan2(y - by, x - bx), a0 = dl - dir * Math.PI / 2, E = [x + R * Math.cos(a0), y + R * Math.sin(a0)], tx = Math.cos(dl), ty = Math.sin(dl), L = Math.hypot(E[0] - bx, E[1] - by) * 0.48;
    const P = [[bx, by], [bx + ox * L, by + oy * L], [E[0] - tx * L, E[1] - ty * L], E], c = [], N = 22, M = 26;
    for (let i = 0; i <= N; i++) { const t = i / N, u = 1 - t; c.push([0, 1].map((k) => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k])); }
    for (let i = 1; i <= M; i++) { const t = i / M, a = a0 + dir * wrap * t, r = R * (1 - 0.3 * t * t); c.push([x + r * Math.cos(a), y + r * Math.sin(a)]); }
    let len = 0; const s = [0]; for (let i = 1; i < c.length; i++) { len += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]); s.push(len); }
    const reach = s[N] / len, move = (v) => { const g = Math.min(1, v / reach) ** 2; return [sway * g * Math.sin(ph + v * 2.4), sway * g * Math.cos(ph * 1.3 + v * 2)]; };
    const q = c.map((p, i) => { const m = move(s[i] / len); return [p[0] + m[0], p[1] + m[1]]; }), A = [], B = [], D = [], w = (v) => w0 * ((1 - v) ** 0.72 * 0.9 + 0.1);
    let dots = '', next = w0 * 1.5;
    q.forEach((p, i) => { const f = q[Math.max(0, i - 1)], g = q[Math.min(q.length - 1, i + 1)], h = Math.hypot(g[0] - f[0], g[1] - f[1]) || 1, nx = -(g[1] - f[1]) / h, ny = (g[0] - f[0]) / h, v = s[i] / len, W = w(v);
      A.push([p[0] + nx * W, p[1] + ny * W]); B.push([p[0] - nx * W, p[1] - ny * W]); if (v > 0.1 && v < 0.93) D.push([p[0] - nx * W * 0.52 * dir, p[1] - ny * W * 0.52 * dir]);
      while (i && s[i] >= next && next < len * 0.97) { const k = (next - s[i - 1]) / (s[i] - s[i - 1]), W2 = w(next / len), rr = W2 * 0.36, X = q[i - 1][0] + (p[0] - q[i - 1][0]) * k + nx * W2 * 0.36 * dir, Y = q[i - 1][1] + (p[1] - q[i - 1][1]) * k + ny * W2 * 0.36 * dir; dots += `M${r1(X - rr)} ${r1(Y)}a${r1(rr)} ${r1(rr)} 0 1 0 ${r1(rr * 2)} 0a${r1(rr)} ${r1(rr)} 0 1 0 ${r1(-rr * 2)} 0`; next += rr * 2 + W2 * 0.34 + 1.4; } });
    const soft = (l) => l.slice(1, -1).map((p, i) => `Q${r1(p[0])} ${r1(p[1])} ${r1((p[0] + l[i + 2][0]) / 2)} ${r1((p[1] + l[i + 2][1]) / 2)}`).join('');
    const back = [...B].reverse(), e = A.at(-1), b = back[0], tip = w(1);
    return [`M${r1(A[0][0])} ${r1(A[0][1])}${soft(A)}L${r1(e[0])} ${r1(e[1])}A${r1(tip)} ${r1(tip)} 0 0 0 ${r1(b[0])} ${r1(b[1])}${soft(back)}L${r1(back.at(-1)[0])} ${r1(back.at(-1)[1])}Z`, dots, `M${r1(D[0][0])} ${r1(D[0][1])}${soft(D)}`, move(1)];
  };
  // once a guest has used the cost guide, their numbers go with them whichever party, group or catering button they press
  let used = null;
  document.addEventListener('input', (e) => { used = e.target.closest('.guide') || used; });
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-enquire]'), b = used?.querySelector('.g-book'); if (a && b && a !== b && !a.closest('.guide') && !['', 'call', 'other', 'dining', 'dhow', 'entertainment'].includes(a.dataset.enquire)) { a.dataset.guests = b.dataset.guests; a.dataset.ask = b.dataset.ask; } }, true);
  // the number of days chosen in the cost guide goes into the form too
  document.addEventListener('click', (e) => { const b = e.target.closest('.g-book'), d = b?.closest('.guide').querySelector('[name=d]'), q = document.querySelector('#q-days'); if (d && q) q.value = d.value; });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelectorAll('svg.host, svg.arms').forEach((svg, n) => {
    const arms = [...svg.querySelectorAll('.arm')].map((g, i) => ({ spec: g.dataset.arm.split(' ').map(Number), paths: [...g.children], held: svg.querySelector(`.held[data-of="${i}"]`), i }));
    arms.forEach((a) => { a.home = a.held.getAttribute('transform'); });
    let power = svg.classList.contains('host') ? 1 : 0.8, seen = false, busy = 0, t0 = 0, last = scrollY;
    const draw = (t) => { power *= 0.982; const s = (t - t0) / 1000;
      arms.forEach((a) => { const [d, dots, line, m] = arm(a.spec, 26 * power, s * 2.6 + a.i * 1.7 + n); a.paths[0].setAttribute('d', d); a.paths[1].setAttribute('d', dots); a.paths[2].setAttribute('d', line); a.held.setAttribute('transform', `translate(${r1(m[0])} ${r1(m[1])}) ${a.home}`); });
      busy = seen && power > 0.012 ? requestAnimationFrame(draw) : 0; };
    const wake = () => { if (!busy && seen) { if (!t0) t0 = performance.now(); busy = requestAnimationFrame(draw); } };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(svg);
    addEventListener('scroll', () => { const v = Math.abs(scrollY - last); last = scrollY; if (seen && v > 2) { power = Math.min(0.9, power + v / 900); wake(); } }, { passive: true });
  });
}
