/* Glass Plate. Until the 1990s astronomers photographed the sky on sheets of glass and read the negatives:
   black stars on silver grey, marked up by hand in ink. Every bright star here is where it is in the real sky.
   The number of steps on a slide decides which constellation carries them. */
(() => {
  const { svg, f, slides, root, reduced } = FP;
  const D = Math.PI / 180,
    unit = (ra, dec) => [Math.cos(dec * D) * Math.cos(ra * D), Math.cos(dec * D) * Math.sin(ra * D), Math.sin(dec * D)];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    norm = v => {
      const l = Math.hypot(...v) || 1;
      return v.map(c => c / l);
    };
  const bytes = Uint8Array.from(atob(window.STARS), c => c.charCodeAt(0)),
    read = new DataView(bytes.buffer),
    N = bytes.length / 5;
  const SKY = Array.from({ length: N }, (_, i) => ({
    v: unit((read.getUint16(i * 5, true) / 65535) * 360, (read.getUint16(i * 5 + 2, true) / 65535) * 180 - 90),
    m: (read.getUint8(i * 5 + 4) / 255) * 9 - 2,
  }));

  /* Star patterns by number of points, in reading order. */
  const line = {
    2: [
      [116.33, 28.03],
      [113.65, 31.89],
    ],
    3: [
      [85.19, -1.94],
      [84.05, -1.2],
      [83, -0.3],
    ],
    4: [
      [206.89, 49.31],
      [200.98, 54.93],
      [193.51, 55.96],
      [183.86, 57.03],
    ],
    5: [
      [28.6, 63.67],
      [21.45, 60.24],
      [14.18, 60.72],
      [10.13, 56.54],
      [2.29, 59.15],
    ],
    6: [
      [146.46, 23.77],
      [148.19, 26.01],
      [154.17, 23.42],
      [154.99, 19.84],
      [151.83, 16.76],
      [152.09, 11.97],
    ],
    7: [
      [206.89, 49.31],
      [200.98, 54.93],
      [193.51, 55.96],
      [183.86, 57.03],
      [178.46, 53.69],
      [165.46, 56.38],
      [165.93, 61.75],
    ],
    8: [
      [240.08, -22.62],
      [247.35, -26.43],
      [248.97, -28.22],
      [252.54, -34.29],
      [253.08, -38.05],
      [253.65, -42.36],
      [264.33, -43],
      [263.4, -37.1],
    ],
  };
  const wide = {
    ...line,
    3: [
      [311.55, 33.97],
      [305.56, 40.26],
      [296.24, 45.13],
    ],
    4: [
      [30.97, 42.33],
      [17.43, 35.62],
      [9.83, 30.86],
      [2.1, 29.09],
    ], // Andromeda's chain: four stars almost in a line, so four cards stay level
  };
  const steps = {
    ...line,
    4: [
      [240.08, -22.62],
      [247.35, -26.43],
      [252.54, -34.29],
      [263.4, -37.1],
    ], // down the back of the Scorpion, with Antares second: a real zigzag leaves room for the words
  };
  const NAMED = [
    [56.75, 24.1, 7.4],
    [67, 16.4, 19],
    [84, -5, 14],
    [51, 49, 18],
    [130.1, 19.7, 14],
    [186, 26, 18],
    [283, 33, 17],
  ]; // clusters and groups for the part slides
  const FIELD = {
    hero: [310.36, 45.28, 50, -128, 0.82, 0.63],
    statement: [62, 25, 44, 18, 0.8, 0.74],
    content: [68, 34, 46, 0, 0.38, 0.5],
    quote: [192, 27, 30, 0, 0.5, 0.5],
    code: [84, 4, 44, 0, 0.4, 0.62],
    table: [270, -20, 40, 0, 0.5, 0.5],
    image: [355, 38, 44, 0, 0.5, 0.5],
    split: [84, 0, 34, 0, 0.5, 0.5],
    default: [84, 4, 50, 0, 0.5, 0.5],
  };

  const basis = c => {
    const e = norm([-c[1], c[0], 0]);
    return [e, [c[1] * e[2] - c[2] * e[1], c[2] * e[0] - c[0] * e[2], c[0] * e[1] - c[1] * e[0]]];
  };
  const flat = (s, c, e, n) => {
    const k = 2 / (1 + dot(s, c));
    return [-k * dot(s, e), -k * dot(s, n)];
  }; // north up, east to the left
  const place = (view, s) => {
    const [x, y] = flat(s, view.c, view.e, view.n),
      [a, b] = view.a;
    return [a * x - b * y + view.b[0], b * x + a * y + view.b[1]];
  };
  const make = (c, a, b) => {
    const [e, n] = basis(c);
    return { c, e, n, a, b };
  };
  function field(o, [ra, dec, span, turn = 0, x = 0.5, y = 0.5]) {
    const k = (o.tall ? o.H * 1.1 : o.W) / (span * D);
    return make(unit(ra, dec), [k * Math.cos(turn * D), k * Math.sin(turn * D)], [o.W * x, o.H * y]);
  }
  /* Turn and enlarge the sky until these stars land as close as they can to these points. */
  function aim(stars, points) {
    const v = stars.map(s => unit(...s)),
      c = norm(v.reduce((a, b) => a.map((q, i) => q + b[i]), [0, 0, 0])),
      [e, n] = basis(c),
      p = v.map(s => flat(s, c, e, n));
    const mid = q => q.reduce((a, b) => [a[0] + b[0] / q.length, a[1] + b[1] / q.length], [0, 0]),
      pm = mid(p),
      tm = mid(points);
    let re = 0,
      im = 0,
      d = 0;
    p.forEach((q, i) => {
      const x = q[0] - pm[0],
        y = q[1] - pm[1],
        X = points[i][0] - tm[0],
        Y = points[i][1] - tm[1];
      re += X * x + Y * y;
      im += Y * x - X * y;
      d += x * x + y * y;
    });
    const a = [re / d, im / d],
      view = make(c, a, [tm[0] - a[0] * pm[0] + a[1] * pm[1], tm[1] - a[1] * pm[0] - a[0] * pm[1]]);
    return { view, at: v.map(s => place(view, s)) };
  }

  /* ---------- The plate ---------- */
  const INK = '#15181b',
    sky = [];
  let canvas,
    ctx,
    base,
    Q = 1,
    W = 0,
    H = 0,
    cur = null,
    from = null,
    to = null,
    t0 = 0,
    raf = 0,
    want = 0,
    live = false;
  const dots = new Map();
  const dot_ = r => {
    const k = Math.max(1, Math.round(r * 2));
    if (!dots.has(k)) {
      const R = k / 2,
        s = document.createElement('canvas'),
        c = (s.width = s.height = Math.ceil(R * 5)) / 2,
        g = s.getContext('2d'),
        h = g.createRadialGradient(c, c, 0, c, c, R * 2.4);
      h.addColorStop(0, 'rgba(21,24,27,.30)');
      h.addColorStop(0.42, 'rgba(21,24,27,.20)');
      h.addColorStop(1, 'rgba(21,24,27,0)');
      g.fillStyle = h;
      g.fillRect(0, 0, c * 2, c * 2);
      const q = g.createRadialGradient(c, c, 0, c, c, R * 1.12);
      q.addColorStop(0, INK);
      q.addColorStop(0.78, INK);
      q.addColorStop(1, 'rgba(21,24,27,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, c * 2, c * 2);
      dots.set(k, s);
    }
    return dots.get(k);
  };
  function glass(w, h, q) {
    // the empty plate: fogged in the middle, clear at the edge, scratched
    const c = document.createElement('canvas');
    c.width = Math.round(w * q);
    c.height = Math.round(h * q);
    const g = c.getContext('2d'),
      rnd = FP.rng(1887),
      u = Math.min(w / 100, (h * 1.7778) / 100);
    g.scale(q, q);
    g.fillStyle = '#e9edea';
    g.fillRect(0, 0, w, h);
    const m = u * 1.05,
      pts = [];
    const edge = (x0, y0, x1, y1) => {
      const n = 26;
      for (let i = 0; i < n; i++) {
        const k = i / n;
        pts.push([x0 + (x1 - x0) * k + (rnd() - 0.5) * u * 0.34, y0 + (y1 - y0) * k + (rnd() - 0.5) * u * 0.34]);
      }
    };
    edge(m, m, w - m, m);
    edge(w - m, m, w - m, h - m);
    edge(w - m, h - m, m, h - m);
    edge(m, h - m, m, m);
    const fog = g.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.56);
    fog.addColorStop(0, '#c6cdca');
    fog.addColorStop(0.55, '#ccd3d0');
    fog.addColorStop(1, '#d8deda');
    g.fillStyle = fog;
    g.beginPath();
    pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p));
    g.closePath();
    g.fill();
    for (let i = 0; i < 9; i++) {
      g.strokeStyle = `rgba(246,248,247,${0.25 + rnd() * 0.4})`;
      g.lineWidth = u * (0.03 + rnd() * 0.05);
      const x = rnd() * w,
        y = rnd() * h,
        a = rnd() * 7,
        l = u * (3 + rnd() * 16);
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + u * rnd(), y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
    const n = 220,
      grain = document.createElement('canvas');
    grain.width = grain.height = n;
    const gg = grain.getContext('2d'),
      d = gg.createImageData(n, n);
    for (let i = 0; i < n * n; i++) {
      const v = rnd();
      d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v < 0.5 ? 0 : 255;
      d.data[i * 4 + 3] = Math.pow(Math.abs(v - 0.5) * 2, 3) * 26;
    }
    gg.putImageData(d, 0, 0);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = g.createPattern(grain, 'repeat');
    g.fillRect(0, 0, c.width, c.height);
    return c;
  }
  const size = (m, u, k) => {
    const s = Math.max(0, 6.5 - m);
    return u * (0.1 + 0.07 * s + 0.0215 * s * s) * k;
  };
  const covered = (keep, x, y, r) => keep.some(b => x > b.x - r && x < b.x + b.w + r && y > b.y - r && y < b.y + b.h + r);
  /* One exposure. out = how far the exposure has got: the faintest stars come last. */
  function expose(g, q, s, view, prev, out, w, h, u) {
    g.setTransform(q, 0, 0, q, 0, 0);
    g.lineCap = 'round';
    g.strokeStyle = INK;
    g.fillStyle = INK;
    const zoom = Math.min(1.6, Math.max(0.8, Math.pow(Math.hypot(...view.a) / (w / (45 * D)), 0.3))) * (s.big || 1),
      settled = out > 0,
      keep = settled ? s.keep : [];
    if (s.trail && settled) return trails(g, q, s, view, out, w, h, u);
    for (const star of SKY) {
      if (dot(star.v, view.c) < 0.2 || (settled && star.m > s.limit)) continue;
      const [x, y] = place(view, star.v),
        r = size(star.m, u, zoom);
      if (x < -r || y < -r || x > w + r || y > h + r) continue;
      if (prev) {
        const [a, b] = place(prev, star.v),
          l = Math.hypot(x - a, y - b);
        if (l > 1.5 && l < w) {
          g.globalAlpha = Math.min(1, 0.25 + (r * 5) / l);
          g.lineWidth = r * 1.5;
          g.beginPath();
          g.moveTo(a, b);
          g.lineTo(x, y);
          g.stroke();
          g.globalAlpha = 1;
          continue;
        }
      }
      if (keep.length && covered(keep, x, y, r * 0.7 + u * 0.35)) continue;
      const im = dot_(r * q),
        k = im.width / q;
      g.drawImage(im, x - k / 2, y - k / 2, k, k);
    }
    if (settled)
      for (const p of s.faint) {
        const a = Math.min(1, Math.max(0, (out * 1.5 - p.when) * 3));
        if (!a) continue;
        g.globalAlpha = a * p.a;
        g.beginPath();
        g.arc(p.x * w, p.y * h, p.r * u, 0, 7);
        g.fill();
      }
    g.globalAlpha = 1;
  }
  /* A camera left open while the sky turns: every star draws an arc around the pole. */
  function trails(g, q, s, view, out, w, h, u) {
    const [px, py] = place(view, [0, 0, 1]),
      sweep = s.trail * out;
    const arc = (x, y, r, a) => {
      const R = Math.hypot(x - px, y - py),
        th = Math.atan2(y - py, x - px);
      g.globalAlpha = a;
      g.lineWidth = r;
      g.beginPath();
      g.arc(px, py, R, th, th - sweep, true);
      g.stroke();
    };
    g.lineCap = 'butt';
    for (const star of SKY) {
      if (star.m > 4.9 || dot(star.v, view.c) < -0.2) continue;
      const [x, y] = place(view, star.v),
        r = size(star.m, u, 0.8);
      if (Math.hypot(x - w / 2, y - h / 2) > w * 1.5) continue;
      arc(x, y, Math.max(u * 0.07, r * (w > h ? 0.8 : 0.45)), star.m < 3.6 ? 0.95 : 0.62);
    }
    s.faint.forEach((p, i) => {
      if (i % 5 === 0) arc(p.x * w * 1.6 - w * 0.3, p.y * h * 1.6 - h * 0.3, p.r * u * 0.7, p.a * 0.5);
    });
    g.globalAlpha = 1;
    g.globalAlpha = 0.5;
    for (const k of [2.1, 1.7, 1.3, 1, 0.7, 0.4])
      for (const b of s.keep) {
        const m = u * k,
          x = b.x - m,
          y = b.y - m * 0.6,
          bw = b.w + m * 2,
          bh = b.h + m * 1.2;
        g.drawImage(base, x * Q, y * Q, bw * Q, bh * Q, x, y, bw, bh);
      }
    g.globalAlpha = 1;
  }
  const lerp = (a, b, t) => a + (b - a) * t;
  function between(A, B, t) {
    const d = Math.min(1, Math.max(-1, dot(A.c, B.c))),
      th = Math.acos(d),
      c = th < 1e-4 ? B.c : norm(A.c.map((q, i) => (Math.sin((1 - t) * th) * q + Math.sin(t * th) * B.c[i]) / Math.sin(th)));
    const la = Math.log(Math.hypot(...A.a)),
      lb = Math.log(Math.hypot(...B.a)),
      aa = Math.atan2(A.a[1], A.a[0]);
    let ab = Math.atan2(B.a[1], B.a[0]);
    while (ab - aa > Math.PI) ab -= 2 * Math.PI;
    while (ab - aa < -Math.PI) ab += 2 * Math.PI;
    const k = Math.exp(lerp(la, lb, t) - Math.sin(t * Math.PI) * Math.min(0.7, th * 0.6)),
      r = lerp(aa, ab, t);
    return make(c, [k * Math.cos(r), k * Math.sin(r)], [lerp(A.b[0], B.b[0], t), lerp(A.b[1], B.b[1], t)]);
  }
  const SLEW = 950,
    OPEN = 1500;
  function wipe() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(base, 0, 0);
  }
  function frame(now) {
    raf = 0;
    if (!live || !to) return;
    const t = (now - t0) / SLEW,
      u = to.u;
    wipe();
    if (t < 1 && from) {
      const k = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
        was = cur;
      cur = between(from, to.view, k);
      expose(ctx, Q, to, cur, was, 0, W, H, u);
      raf = requestAnimationFrame(frame);
      return;
    }
    cur = to.view;
    const out = from ? Math.min(1, (now - t0 - SLEW) / OPEN + 0.02) : 1;
    expose(ctx, Q, to, cur, null, 1 - Math.pow(1 - out, 2), W, H, u);
    if (out < 1) raf = requestAnimationFrame(frame);
  }
  function show(n, still) {
    want = n;
    const next = sky[n];
    if (!next || !live) return;
    if (next === to && !still) return;
    to = next;
    from = still || reduced.matches || !cur ? null : cur;
    t0 = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  }
  function fitPlate() {
    W = innerWidth;
    H = innerHeight;
    Q = Math.min(devicePixelRatio || 1, 1.6);
    canvas.width = Math.round(W * Q);
    canvas.height = Math.round(H * Q);
    base = glass(W, H, Q);
    to = null;
    cur = null;
  }

  /* ---------- Pen and ink ---------- */
  let ids = 0;
  const RED = 'var(--red)',
    BLUE = 'var(--blue)',
    GREEN = 'var(--green)',
    PENS = [RED, BLUE, GREEN];
  function pen(o, pts, { color = RED, w = 0.27, delay = 0, time = 0.7 } = {}) {
    const P = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[Math.max(0, i - 1)],
        b = pts[i],
        c = pts[i + 1],
        e = pts[Math.min(pts.length - 1, i + 2)],
        n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / (o.u * 0.5)));
      for (let j = 0; j < n; j++) {
        const t = j / n,
          h = q =>
            0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * t * t * t);
        P.push([h(0), h(1)]);
      }
    }
    P.push(pts[pts.length - 1]);
    const n = P.length - 1,
      p1 = o.rnd() * 7,
      p2 = o.rnd() * 7,
      L = [],
      R = [];
    P.forEach((p, i) => {
      const a = P[Math.max(0, i - 1)],
        b = P[Math.min(n, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        k = i / n,
        h =
          o.u *
          w *
          0.5 *
          (0.8 + 0.28 * Math.sin(i * 0.21 + p1) + 0.14 * Math.sin(i * 0.57 + p2)) *
          Math.min(1, 0.45 + k * 9) *
          Math.min(1, 0.3 + (1 - k) * 7),
        nx = (-(b[1] - a[1]) / l) * h,
        ny = ((b[0] - a[0]) / l) * h;
      L.push([p[0] + nx, p[1] + ny]);
      R.push([p[0] - nx, p[1] - ny]);
    });
    const shape = { d: 'M' + [...L, ...R.reverse()].map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z', style: `fill:${color}` };
    if (root.classList.contains('is-print')) return svg('path', shape, o.ink);
    const id = 'pen' + ++ids,
      mask = svg('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: f(o.W), height: f(o.H) }, o.ink);
    svg(
      'path',
      {
        d: 'M' + P.map(p => f(p[0]) + ' ' + f(p[1])).join('L'),
        class: 'pen',
        pathLength: 1,
        'stroke-width': f(o.u * w * 3),
        style: `--d:${f(delay)}s;--t:${time}s`,
      },
      mask,
    );
    return svg('path', { ...shape, mask: `url(#${id})` }, o.ink);
  }
  function ring(o, x, y, rx, ry = rx, opt = {}) {
    const a0 = -2.4 + o.rnd() * 1.6,
      p = o.rnd() * 7,
      pts = [];
    for (let i = 0; i <= 17; i++) {
      const a = a0 + (i / 16) * Math.PI * 2.08,
        k = 1 + 0.028 * Math.sin(2 * a + p) + 0.02 * Math.sin(3 * a + p * 2) + (i > 13 ? (i - 13) * 0.018 : 0);
      pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]);
    }
    pen(o, pts, opt);
  }
  const stroke = (o, x0, y0, x1, y1, opt = {}) => {
    const l = Math.hypot(x1 - x0, y1 - y0),
      b = (opt.bow ?? (o.rnd() - 0.5) * 0.07) * l,
      nx = -(y1 - y0) / l,
      ny = (x1 - x0) / l;
    pen(
      o,
      [
        [x0, y0],
        [x0 + (x1 - x0) * 0.33 + nx * b, y0 + (y1 - y0) * 0.33 + ny * b],
        [x0 + (x1 - x0) * 0.67 + nx * b, y0 + (y1 - y0) * 0.67 + ny * b],
        [x1, y1],
      ],
      opt,
    );
    return Math.atan2(y1 - (y0 + (y1 - y0) * 0.67 + ny * b), x1 - (x0 + (x1 - x0) * 0.67 + nx * b));
  };
  function arrow(o, x0, y0, x1, y1, opt = {}) {
    const a = stroke(o, x0, y0, x1, y1, opt),
      h = o.u * (opt.head || 1.5),
      d = (opt.delay || 0) + 0.5;
    for (const k of [2.65, -2.7])
      pen(
        o,
        [
          [x1, y1],
          [x1 + Math.cos(a + k) * h * 0.5, y1 + Math.sin(a + k) * h * 0.5],
          [x1 + Math.cos(a + k) * h, y1 + Math.sin(a + k) * h],
        ],
        { ...opt, delay: d, time: 0.2 },
      );
  }
  /* Figures written with the same pen. */
  const FIG = {
    0: [
      [
        [5, 0],
        [1.5, 3],
        [0.5, 8],
        [2, 14],
        [5, 16],
        [8, 14],
        [9.5, 8],
        [8, 2.5],
        [4.6, 0.2],
      ],
    ],
    1: [
      [
        [1.2, 4.6],
        [3.8, 2.6],
        [5.6, 0],
      ],
      [
        [5.6, 0],
        [5.4, 8],
        [5, 16],
      ],
    ],
    2: [
      [
        [1, 4],
        [2.5, 1],
        [5.5, 0],
        [8.5, 2],
        [8.5, 5.5],
        [5.5, 10],
        [1, 15.6],
      ],
      [
        [1, 15.6],
        [5, 15],
        [9.8, 15.7],
      ],
    ],
    3: [
      [
        [1.2, 2],
        [4, 0.2],
        [7.5, 1.2],
        [8.2, 4],
        [6.5, 7],
        [3.8, 7.6],
      ],
      [
        [3.8, 7.6],
        [7.5, 8.4],
        [9.2, 11.5],
        [7.5, 15],
        [4, 16],
        [0.8, 14.2],
      ],
    ],
    4: [
      [
        [6, 0],
        [3.5, 5],
        [0.5, 10.5],
      ],
      [
        [0.5, 10.5],
        [5, 10.8],
        [9.8, 10.3],
      ],
      [
        [7, 5.5],
        [6.8, 10],
        [6.2, 16],
      ],
    ],
    5: [
      [
        [8.7, 0.2],
        [5, 0.5],
        [2.2, 0.4],
      ],
      [
        [2.2, 0.4],
        [1.8, 3.5],
        [1.4, 7],
      ],
      [
        [1.4, 7],
        [4.5, 5.8],
        [8, 7.4],
        [9, 11],
        [7, 14.8],
        [3.5, 16],
        [0.6, 14.4],
      ],
    ],
    6: [
      [
        [7.5, 0],
        [3.5, 4],
        [1, 10],
        [2, 14.6],
        [5, 16],
        [8.2, 14],
        [8.6, 10.6],
        [6, 8.4],
        [3, 9.2],
        [1.2, 11.8],
      ],
    ],
    7: [
      [
        [0.8, 0.6],
        [5, 0.9],
        [9.2, 0.2],
      ],
      [
        [9.2, 0.2],
        [6.2, 7],
        [4, 16],
      ],
      [
        [3.2, 8],
        [8.4, 7.4],
      ],
    ],
    8: [
      [
        [7.6, 2.2],
        [5, 0],
        [2, 2],
        [3, 5.6],
        [6.8, 8.6],
        [8.8, 12],
        [6.6, 15.4],
        [3, 15.4],
        [1.2, 12],
        [3.4, 8.4],
        [7, 5.4],
        [7.8, 1.6],
      ],
    ],
    9: [
      [
        [8.2, 3],
        [5.4, 0.2],
        [1.8, 2],
        [1.4, 5.6],
        [4.2, 7.8],
        [7.4, 6],
        [8.3, 2.4],
      ],
      [
        [8.3, 2.4],
        [8, 8],
        [6, 16],
      ],
    ],
  };
  function numeral(o, n, x, y, h, opt) {
    let d = opt.delay || 0;
    [...String(n)].forEach((c, i) =>
      (FIG[c] || []).forEach(s => {
        pen(
          o,
          s.map(p => [x + ((p[0] + i * 12) * h) / 16, y + (p[1] * h) / 16]),
          { ...opt, delay: d, time: 0.3 },
        );
        d += 0.22;
      }),
    );
  }
  const paper = (o, b, m = 1.6) => {
    const u = o.u,
      j = () => (o.rnd() - 0.5) * u * 0.5,
      x = b.x - u * m,
      y = b.y - u * m * 0.8,
      r = b.x + b.w + u * m,
      l = b.y + b.h + u * m * 0.8,
      p = [
        [x + j(), y + j()],
        [r + j(), y + j()],
        [r + j(), l + j()],
        [x + j(), l + j()],
      ];
    const d = 'M' + p.map(q => q.map(f).join(' ')).join('L') + 'Z';
    svg('path', { d, class: 'slip__edge', transform: `translate(${f(u * 0.22)} ${f(u * 0.3)})` }, o.art);
    svg('path', { d, class: 'slip' }, o.art);
  };
  /* The nearest bright star to a point that is not hidden behind words. */
  function near(o, view, x, y, { max = 4.2, lo = 0, hi = 1e9, clear = 1.8, taken = [], area } = {}) {
    let best = null,
      score = 1e9;
    for (const s of SKY) {
      if (s.m > max || dot(s.v, view.c) < 0.3) continue;
      const [a, b] = place(view, s.v),
        u = o.u;
      if (a < u * 4 || b < u * 4 || a > o.W - u * 4 || b > o.H - u * 5 || (area && !area(a, b)) || covered(o.keep, a, b, u * clear)) continue;
      const d = Math.hypot(a - x, b - y);
      if (d < lo || d > hi || taken.some(t => Math.hypot(t[0] - a, t[1] - b) < u * 4)) continue;
      const k = d + s.m * u * 1.4;
      if (k < score) {
        score = k;
        best = [a, b, size(s.m, u, 1)];
      }
    }
    return best;
  }
  /* A bright star of its own to the left of every line, each within its own row so the pointers never cross. */
  function beside(o, view, text, gap, reach) {
    const u = o.u,
      taken = [];
    return text.map(b => {
      const y = b.y + b.h / 2,
        s = near(o, view, b.x - u * Math.min(9, reach * 0.6), y, {
          max: 5.9,
          taken,
          area: (a, c) => a < b.x - u * 4 && a > b.x - u * reach && Math.abs(c - y) < Math.min(u * 5, gap * 0.46),
        }),
        p = s || [b.x - u * (4.6 + 3 * o.rnd()), y + (o.rnd() - 0.5) * u, u * 0.55];
      if (!s) o.fake.push(p);
      taken.push(p);
      return p;
    });
  }
  const words =
    '.slide__display, .slide__title, .slide__foot, .slide__body p, .split__mid, .split__side p, .card__tag, .statement, .quote p, .slide__lede, .slide__kicker, .slide__meta span, .quote__by, .agenda__title, .agenda__note, .slide__body .list li, .split__tag, .split__title, .split__side li, .flow__node strong, .flow__node small, .card__title, .card__body, .timeline__when, .timeline__title, .timeline__item p, .stat__value, .stat__label, .stat__note';
  const pull = nodes =>
    nodes.forEach(n => {
      n.style.translate = '';
      n.style.removeProperty('--room');
      n.querySelector('.timeline__title')?.style.removeProperty('margin-top');
    });

  FP.themes.plate = {
    mount() {
      canvas = document.createElement('canvas');
      canvas.className = 'plate';
      document.body.prepend(canvas);
      ctx = canvas.getContext('2d', { alpha: false });
      live = true;
      fitPlate();
      addEventListener('resize', fitPlate);
    },
    unmount() {
      live = false;
      cancelAnimationFrame(raf);
      raf = 0;
      removeEventListener('resize', fitPlate);
      canvas.remove();
      cur = to = null;
      sky.length = 0;
      slides.forEach(s => {
        s.style.removeProperty('--still');
        pull([...s.querySelectorAll('.flow__node, .card, .timeline__item, .agenda > li')]);
      });
    },
    enter(o) {
      show(o.n);
    },
    tidy(slide) {
      pull([...slide.querySelectorAll('.flow__node, .timeline__item, .card')]);
    },
    still(n, size = 420) {
      const s = sky[n];
      if (!s) return;
      const q = size / s.w,
        c = document.createElement('canvas'),
        g = c.getContext('2d'),
        keep = [base, Q];
      c.width = size;
      c.height = Math.round(s.h * q);
      if (size > 1000) {
        base = glass(s.w, s.h, q);
        Q = q;
      }
      g.drawImage(base, 0, 0, c.width, c.height);
      expose(g, q, s, s.view, null, 1, s.w, s.h, s.u);
      [base, Q] = keep;
      slides[n].style.setProperty('--still', `url(${c.toDataURL('image/jpeg', 0.86)})`);
    },
    draw(o) {
      const { u, W: w, H: h, rnd, type } = o,
        nodes = o.$$('.flow__node, .card, .timeline__item');
      pull(nodes);
      o.art = o.layer('art');
      o.ink = o.layer('art ink');
      o.keep = [];
      o.more = [];
      o.fake = [];
      if (o.slide.matches('.is-full')) {
        const b = o.$$('.slide__kicker, .slide__title, .slide__lede').flatMap(n => o.lines(n));
        if (b.length) {
          const x = Math.min(...b.map(q => q.x)),
            y = Math.min(...b.map(q => q.y));
          paper(o, { x, y, w: Math.max(...b.map(q => q.x + q.w)) - x, h: Math.max(...b.map(q => q.y + q.h)) - y }, 2.4);
        }
      }
      const learn = () => {
        o.keep = [...o.more, ...o.$$(words).flatMap(n => o.lines(n))];
        for (const n of o.$$('.table, .code, .media')) {
          const b = o.box(n);
          o.keep.push(b);
        }
      };
      learn();
      let view = field(o, FIELD[type] || FIELD.default),
        trail = 0,
        dense = 1,
        big = 1,
        limit = 7;

      if (type === 'hero') {
        const last = o.n > 0 && o.n === o.total - 1,
          lede = o.box('.slide__lede'),
          slip = last ? [] : o.$$('.slide__kicker, .slide__meta span').flatMap(n => o.lines(n));
        if (slip.length) {
          const x = Math.min(...slip.map(b => b.x)),
            y = Math.min(...slip.map(b => b.y)),
            lab = { x, y, w: Math.max(...slip.map(b => b.x + b.w)) - x, h: Math.max(...slip.map(b => b.y + b.h)) - y };
          paper(o, lab, 1.8);
          o.more.push({ x: lab.x - u * 2, y: lab.y - u * 2, w: lab.w + u * 4, h: lab.h + u * 4 });
          learn();
        }
        dense = 1.7;
        big = 1.45;
        if (last) {
          const k = (o.tall ? h * 1.1 : w) / (74 * D);
          view = make(unit(40, 88.5), [k, 0], [w * (o.tall ? 0.6 : 0.76), h * (o.tall ? 0.3 : 0.4)]);
          trail = 1.02;
        } else {
          const s = near(o, view, w * (o.tall ? 0.7 : 0.82), h * (o.tall ? 0.3 : 0.63), {
            max: 3.8,
            clear: o.tall ? 4.6 : 6,
            area: (a, b) => !lede || (o.tall ? b < lede.y - u * 3 : b > lede.b + u * 4),
          });
          if (s) {
            const R = s[2] * big + u * 3.4;
            ring(o, s[0], s[1], R * 1.04, R, { delay: 1.2, w: 0.4, time: 1 });
            if (lede) {
              const lx = lede.x + (o.tall ? lede.w * 0.4 : lede.w * 0.34),
                ly = o.tall ? lede.y - u * 0.8 : lede.b + u * 0.8,
                a = Math.atan2(ly - s[1], lx - s[0]) + 0.22;
              arrow(o, lx, ly, s[0] + Math.cos(a) * (R + u * 1.1), s[1] + Math.sin(a) * (R + u * 1.1), {
                delay: 2,
                bow: o.tall ? 0.1 : 0.14,
                w: 0.32,
                head: 1.9,
              });
            }
          }
        }
      }
      if (type === 'statement' || type === 'quote')
        o.$$('em').forEach(em =>
          o.lines(em).forEach(b => ring(o, b.x + b.w / 2, b.y + b.h * 0.53, b.w / 2 + u * 1.5, b.h * 0.55, { delay: 1, w: 0.36, time: 0.9 })),
        );
      if (type === 'agenda') {
        const rows = o.$$('.agenda > li').map(n => o.box(n)),
          text = o.$$('.agenda__title').map(q => o.lines(q)[0]),
          n = rows.length,
          x = rows[0].x + u * (o.tall ? 3 : 13),
          set = line[n],
          gap = n > 1 ? rows[1].cy - rows[0].cy : u * 12;
        const a =
          set &&
          aim(
            set,
            rows.map((b, i) => [x + (i % 2 ? u * 0.6 : -u * 0.4), b.cy]),
          );
        const fits = a && a.at.every((p, i) => Math.abs(p[1] - rows[i].cy) < gap * 0.62 && p[0] < text[i].x - u * 4 && p[0] > u * 4); // a constellation, if its stars fall beside their rows
        const at = fits ? a.at : beside(o, view, text, gap, o.tall ? 6 : 15);
        if (fits) view = a.view;
        at.forEach((p, i) => {
          const t = text[i];
          ring(o, p[0], p[1], u * 2.5, u * 2.4, { color: PENS[i % 3], delay: 1 + i * 0.25 });
          stroke(o, p[0] + u * 3.1, p[1], t.x - u * 0.9, t.y + t.h * 0.56, { color: PENS[i % 3], delay: 1.35 + i * 0.25, time: 0.3, w: 0.2 });
        });
      }
      if (type === 'divider') {
        const c = NAMED[(Math.max(1, o.part) - 1) % NAMED.length],
          above = Math.max(u * 5, ...o.$$('.slide__kicker, .slide__lede').map(q => o.box(q).b)),
          room = o.box('.slide__display').y - above,
          x = o.tall ? 0.5 : 0.72,
          y = o.tall ? (above + room / 2) / h : 0.31,
          r = o.tall ? Math.max(u * 5, Math.min(u * 9, room / 2 - u * 2)) : u * 10;
        view = field(o, [c[0], c[1], c[2] * (o.tall ? 1 : 3.1), 12, x, y]);
        big = 1.3;
        ring(o, w * x, h * y, r * 1.12, r * 0.98, { color: PENS[(o.part - 1) % 3], w: 0.42, delay: 1.1, time: 1 });
        numeral(o, o.slide.dataset.index || o.part, w * x + r * 1.42, h * y - r * (o.tall ? 1.3 : 1.02), u * (o.tall ? 8 : 10.5), {
          color: PENS[(o.part - 1) % 3],
          w: 0.62,
          delay: 1.9,
        });
      }
      if (type === 'content') {
        const li = o.$$('.slide__body .list > li'),
          first = li.map(q => o.lines(q)[0]),
          gap = li.length > 1 ? o.box(li[1]).y - o.box(li[0]).y : u * 14,
          row = o.slide.matches('.is-stack') && !o.tall;
        const at = !li.length
          ? []
          : row
            ? first.map(b => {
                const p = [b.x - u * 3.6, b.y + b.h / 2, u * 0.5];
                o.fake.push(p);
                return p;
              })
            : beside(o, view, first, gap, 25);
        at.forEach((p, i) => {
          const b = first[i],
            color = PENS[i % 3],
            y = b.y + b.h / 2,
            r = p[2] + u * 1.9,
            a = Math.atan2(y - p[1], b.x - u - p[0]),
            delay = 1 + i * 0.3;
          ring(o, p[0], p[1], p[2] + u * 1.35, p[2] + u * 1.25, { color, delay });
          if (!row)
            stroke(o, p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, b.x - u * 0.9, b.y + b.h * 0.54, {
              color,
              delay: delay + 0.35,
              time: 0.35,
              w: 0.2,
            });
          if (li[i].parentNode.tagName === 'OL')
            numeral(o, i + 1, p[0] - r - u * 1.7, p[1] - u * 2.4, u * 2.4, { color, delay: delay + 0.3, w: 0.26 });
        });
      }
      if (type === 'split') {
        view = field(o, [200, -80, 40, 0, 0.5, 0.5]);
        dense = 0.12;
        limit = 0;
        comparator(o);
      }
      if (type === 'diagram' || type === 'cards') {
        const n = nodes.length,
          set = (type === 'diagram' ? steps : wide)[n],
          r = u * (type === 'diagram' ? 2.8 : o.tall ? 4 : n > 3 ? 4.6 : 5.1),
          zig = type === 'diagram' && !o.tall;
        let box = nodes.map(q => o.box(q)),
          side = box.map((_, i) => (i % 2 ? 1 : -1)); // a step hangs above its star (-1) or below it (1)
        const above = Math.max(0, ...box.filter((_, i) => side[i] < 0).map(b => b.h)),
          fy = zig ? o.box('.flow').y + above + r + u * 1.6 : 0;
        const spot = box.map((b, i) =>
            o.tall ? [b.x + u * 3.6, b.y + u * 3.4] : zig ? [b.x + u * 5.4, fy + (i % 2 ? u * 6 : 0)] : [b.x + u * 5.4, b.y + u * 5.6],
          ),
          a = set && !o.tall ? aim(set, spot) : null,
          at = a ? a.at : spot;
        if (a) {
          view = a.view;
          /* Words go on the side the arrows leave free, and get no wider than the gap to the next words on that side. */
          const hang = () => {
            if (!zig) return;
            side = at.map((p, i) => {
              const q = at[i + 1] || at[i - 1] || p;
              return Math.abs(q[1] - p[1]) < u * 2 ? (i % 2 ? 1 : -1) : q[1] > p[1] ? -1 : 1;
            });
            nodes.forEach((q, i) => {
              const mate = side.findIndex((v, j) => j > i && v === side[i]),
                room = mate < 0 ? w - u * 1.6 - at[i][0] : at[mate][0] - at[i][0] - u * (mate === n - 1 ? 1.4 : 4.6);
              q.style.setProperty('--room', f(Math.max(u * 9, room)) + 'px');
            });
            box = nodes.map(q => o.box(q));
          };
          const move = d => {
              view.b[1] += d;
              at.forEach(p => {
                p[1] += d;
              });
            },
            head = o.box('.slide__head').b + u * 2.2, // keep the whole figure between the headline and the edge
            floor = h - u * 6;
          const top = () => Math.min(...at.map((p, i) => p[1] - r - (zig && side[i] < 0 ? box[i].h + u : 0))),
            low = () => Math.max(...at.map((p, i) => p[1] + (zig ? r + (side[i] > 0 ? box[i].h + u : 0) : box[i].b - spot[i][1])));
          hang();
          const ys = at.map(p => p[1]),
            spread = Math.max(...ys) - Math.min(...ys),
            over = low() - top() - (floor - head);
          if (over > 0 && spread) {
            const k = Math.max(0.5, 1 - over / spread),
              c = [0, 1].map(q => at.reduce((sum, p) => sum + p[q] / n, 0)); // a full slide gets a smaller constellation
            view.a = view.a.map(v => v * k);
            view.b = view.b.map((v, q) => c[q] + (v - c[q]) * k);
            at.forEach(p => p.forEach((v, q) => (p[q] = c[q] + (v - c[q]) * k)));
            hang();
          }
          if (low() > floor) move(floor - low());
          if (top() < head) move(head - top());
          if (zig) move(Math.max(0, floor - low() - (top() - head)) * 0.4); // a small one hangs near the middle of the free room
          nodes.forEach((q, i) => {
            const b = box[i],
              dy = zig ? (side[i] > 0 ? at[i][1] + r + u * 0.9 - b.y : at[i][1] - r - u * 1 - b.b) : at[i][1] - spot[i][1],
              dx = at[i][0] - spot[i][0];
            const slack = u * (n > 3 ? 1.4 : 3);
            q.style.translate = `${f(type === 'cards' ? Math.max(-slack, Math.min(slack, dx)) : dx)}px ${f(dy)}px`;
          });
        } else o.fake.push(...at);
        learn();
        at.forEach((p, i) => {
          ring(o, p[0], p[1], r * (type === 'cards' ? 1 + 0.22 * Math.sin(i * 2.3) : 1), r * 0.96, {
            color: type === 'cards' ? PENS[i % 3] : RED,
            delay: 1 + i * 0.28,
            w: type === 'cards' ? 0.34 : 0.28,
          });
          if (type === 'diagram') {
            const from = at[i - 1],
              last = zig && i === n - 1; // the number stands clear of the arrow coming in, and the last one on the side where no arrow leaves
            const x = p[0] + r * (last ? (side[i] < 0 ? 1.4 : 1.15) : -2.1),
              y = p[1] + r * (last ? (side[i] < 0 ? -0.3 : -2.05) : zig && from && from[1] < p[1] ? 0.35 : -1.6);
            numeral(o, i + 1, x, y, u * 3.4, { color: RED, delay: 1.3 + i * 0.28, w: 0.3 });
          }
        });
        if (type === 'diagram')
          at.slice(1).forEach((p, i) => {
            const q = at[i],
              d = Math.atan2(p[1] - q[1], p[0] - q[0]),
              k = r + u * 0.8;
            arrow(o, q[0] + Math.cos(d) * k, q[1] + Math.sin(d) * k, p[0] - Math.cos(d) * k, p[1] - Math.sin(d) * k, {
              color: BLUE,
              delay: 1.25 + i * 0.28,
              bow: 0.05,
            });
          });
        else if (!o.tall)
          at.forEach((p, i) => {
            const t = o.lines(nodes[i].firstElementChild)[0];
            stroke(o, p[0] - r * 0.55, p[1] + r * 1.05, t.x + u * 1.2, t.y - u * 0.3, {
              color: PENS[i % 3],
              delay: 1.4 + i * 0.28,
              w: 0.2,
              time: 0.3,
            });
          });
      }
      if (type === 'timeline') {
        const it = nodes.map(q => o.box(q));
        trail = o.tall ? 0.5 : 1.15;
        if (!o.tall) {
          const px = w * 0.47,
            py = -h * 1.25,
            y0 = it[0].y + u * 5.4,
            R = Math.hypot(it[0].x + u * 1.6 - px, y0 - py),
            at = it.map(b => {
              const x = b.x + u * 1.6;
              return [x, py + Math.sqrt(R * R - (x - px) ** 2)];
            });
          const k = (h * 1.9) / (62 * D);
          view = make(unit(0, 89.99), [k, 0], [px, py]);
          nodes.forEach((q, i) => {
            // words start under the lowest part of the trail that passes over them
            q.style.translate = `0 ${f(at[i][1] - y0)}px`;
            const h3 = q.querySelector('.timeline__title'),
              b = o.lines(h3),
              wide = Math.max(...b.map(l => l.x + l.w)),
              low = Math.max(
                ...[0, 0.25, 0.5, 0.75, 1].map(k => {
                  const x = at[i][0] + (wide - at[i][0]) * k;
                  return x > at[at.length - 1][0] ? 0 : py + Math.sqrt(R * R - (x - px) ** 2);
                }),
              );
            h3.style.marginTop = f(Math.max(0, low + u * 1.5 - b[0].y)) + 'px';
          });
          learn();
          o.keep = o.keep.filter(b => b.w);
          const now = o.$$('.timeline__item').findIndex(q => q.matches('.is-now')),
            end = at[now < 0 ? at.length - 1 : now],
            a0 = Math.atan2(at[0][1] - py, -u * 3 - px);
          svg(
            'path',
            {
              d: `M${f(px + Math.cos(a0) * R)} ${f(py + Math.sin(a0) * R)}A${f(R)} ${f(R)} 0 0 0 ${f(end[0])} ${f(end[1])}`,
              class: 'trail',
              'stroke-width': f(u * 0.85),
            },
            o.art,
          );
          svg('circle', { cx: f(end[0]), cy: f(end[1]), r: f(u * 1.15), class: 'star' }, o.art);
          at.forEach((p, i) => ring(o, p[0], p[1], u * 1.9, u * 1.8, { color: i === now ? RED : BLUE, delay: 1.2 + i * 0.25 }));
        }
      }
      if (type === 'stats') {
        view = field(o, [200, -80, 40, 0, 0.5, 0.5]);
        dense = 0.3;
        limit = 0;
        eyepieces(o);
      }
      if (type === 'quote') dense = 0.55;
      if (type === 'table') {
        const art = o.art;
        o.$$('.table .is-hl').forEach((q, i) =>
          o
            .lines(q)
            .slice(0, 1)
            .forEach(b => {
              o.ink = o.over ||= o.layer('over');
              ring(o, b.x + b.w / 2, b.y + b.h * 0.5, b.w / 2 + u * 1.3, b.h * 0.74, { delay: 1 + i * 0.3, w: 0.3 });
            }),
        );
        o.art = art;
      }
      if (type === 'image' && !o.slide.matches('.is-full')) {
        const b = o.box('.media'),
          c = u * 3.6;
        for (const [x, y, sx, sy] of [
          [b.x, b.y, 1, 1],
          [b.r, b.y, -1, 1],
          [b.r, b.b, -1, -1],
          [b.x, b.b, 1, -1],
        ])
          svg(
            'path',
            {
              d: `M${f(x - sx * u * 0.5)} ${f(y - sy * u * 0.5)}h${f(sx * c)}L${f(x - sx * u * 0.5)} ${f(y - sy * u * 0.5 + sy * c)}z`,
              class: 'corner',
            },
            (o.over ||= o.layer('over')),
          );
      }
      if (type === 'statement' || type === 'quote') {
        const s = near(o, view, w * 0.8, h * 0.8, { max: 3.4 });
        if (s && type === 'statement') ring(o, s[0], s[1], s[2] + u * 1.6, s[2] + u * 1.5, { color: BLUE, delay: 1.9 });
      }
      if (!o.slide.matches('.is-full')) wedge(o);

      const faint = [],
        total = Math.round((o.tall ? 420 : 820) * dense),
        dir = rnd() * Math.PI;
      learn();
      for (let i = 0, tries = 0; i < total && tries < total * 6; tries++) {
        const x = 0.012 + rnd() * 0.976,
          y = 0.022 + rnd() * 0.956,
          band = Math.abs((x - 0.62) * Math.sin(dir) * 1.78 - (y - 0.45) * Math.cos(dir));
        if (rnd() > 0.16 + 0.84 * Math.exp(-band * band * 16)) continue;
        i++;
        if (!trail && covered(o.keep, x * w, y * h, u * 0.4)) continue;
        const m = Math.pow(rnd(), 2.6);
        faint.push({ x, y, r: 0.045 + m * 0.135, a: 0.42 + m * 0.5, when: 1 - m * 0.9 });
      }
      const s = (sky[o.n] = { view, keep: o.keep, faint, trail, u, big, limit });
      s.w = w;
      s.h = h;
      o.slide.style.removeProperty('--still');
      if (root.classList.contains('is-print')) this.still(o.n, 1600);
      o.fake.forEach(p => svg('circle', { cx: f(p[0]), cy: f(p[1]), r: f(p[2] || u * 1.05), class: 'star' }, o.art));
      if (o.slide.classList.contains('is-current') || want === o.n) show(o.n, true);
    },
  };
  /* Calibration spots: every plate has a row of them along the edge, exposed from faint to black. */
  function wedge(o) {
    const u = o.ub * (o.tall ? 1.7 : 1),
      step = Math.min(u * 1.75, (o.W * 0.8) / o.total),
      r = Math.min(u * 0.52, step * 0.32),
      x0 = o.W - u * 5.4 - step * (o.total - 1),
      y = o.H - u * 3.1;
    for (let i = 0; i < o.total; i++)
      svg(
        'circle',
        { cx: f(x0 + i * step), cy: f(y), r: f(r), fill: '#15181b', opacity: f(0.09 + 0.91 * Math.pow(i / Math.max(1, o.total - 1), 1.35)) },
        o.art,
      );
    o.more.push({ x: x0 - u, y: y - u, w: step * o.total + u, h: u * 2 });
    ring(o, x0 + o.n * step, y, r + u * 0.55, r + u * 0.5, { w: 0.2, delay: 0.2, time: 0.4 });
  }
  /* Two plates of the same place, taken weeks apart. Blink from one to the other and what is new jumps out. */
  function comparator(o) {
    const { u, rnd } = o,
      won = o.$('.split__side--win'),
      extra = Array.from({ length: 150 }, () => [rnd() - 0.5, rnd() - 0.5, 6.4 + rnd() * 1.2]);
    o.$$('.split__side').forEach((side, i) => {
      const view = field(o, [i && !won ? 187 : 84, i && !won ? -19 : 3, 70, 0, 0, 0]),
        stars = SKY.filter(s => s.m < 6 && dot(s.v, view.c) > 0.9).map(s => [...place(view, s.v), s.m]);
      const b = o.box(side),
        w = b.w,
        h = parseFloat(getComputedStyle(side).paddingTop) - u * 2.1,
        y = b.y,
        id = `blink${o.n}-${i}`,
        g = svg('g', { transform: `translate(${f(b.x)} ${f(y)}) rotate(${i ? 0.7 : -0.5} ${f(w / 2)} ${f(h / 2)})` }, o.art);
      svg('rect', { x: f(-u * 0.7), y: f(-u * 0.7), width: f(w + u * 1.4), height: f(h + u * 1.4), class: 'glass' }, g);
      svg('rect', { width: f(w), height: f(h), class: 'emulsion' }, g);
      svg('rect', { width: f(w), height: f(h) }, svg('clipPath', { id }, g));
      const s = svg('g', { 'clip-path': `url(#${id})`, fill: '#15181b' }, g);
      for (const [x, yy, m] of stars)
        if (Math.abs(x) < w / 2 && Math.abs(yy) < h / 2) svg('circle', { cx: f(x + w / 2), cy: f(yy + h / 2), r: f(size(m, u, 0.82)) }, s);
      for (const [x, yy, m] of extra) svg('circle', { cx: f(x * w + w / 2), cy: f(yy * h + h / 2), r: f(size(m, u, 0.7)), opacity: 0.7 }, s);
      if (side === won) {
        const nx = w * 0.74,
          ny = h * 0.36;
        svg('circle', { cx: f(nx), cy: f(ny), r: f(u * 0.95), class: 'nova' }, s);
        ring(o, b.x + nx, y + ny, u * 2.6, u * 2.5, { delay: 1.5, w: 0.36 });
        arrow(o, b.x + nx - u * 9, y + ny + u * 4.6, b.x + nx - u * 2.9, y + ny + u * 1.1, { delay: 1.9, bow: -0.12 });
      }
    });
  }
  /* A small whole number is shown as that many stars in the eyepiece. Anything that can't be counted shows a cluster. */
  function eyepieces(o) {
    o.$$('.stat').forEach((s, i) => {
      const b = o.box(s),
        u = o.u,
        R = u * (o.tall ? 5 : 6.7),
        cx = b.x + R + u * 0.4,
        cy = b.y + R + u * 0.6,
        text = s.querySelector('.stat__value').firstChild.textContent.trim(),
        whole = text.match(/^[^\d.,/]{0,2}(\d{1,2})[^\d.,/]{0,2}$/),
        n = whole ? +whole[1] : 0,
        c = PENS[i % 3],
        pts = [];
      ring(o, cx, cy, R, R * 0.98, { color: c, delay: 0.9 + i * 0.3, w: 0.36, time: 0.9 });
      o.more.push({ x: cx - R, y: cy - R, w: R * 2, h: R * 2 });
      if (!whole) {
        // a globular cluster: crowded in the middle, thinning out
        for (let k = 0; k < 150; k++) {
          const a = o.rnd() * 7,
            d = R * 0.8 * Math.pow(o.rnd(), 1.9),
            m = Math.pow(o.rnd(), 3);
          svg(
            'circle',
            {
              cx: f(cx + Math.cos(a) * d),
              cy: f(cy + Math.sin(a) * d),
              r: f(u * (0.1 + m * 0.42)),
              class: 'star star--in',
              style: `--d:${f(1.2 + i * 0.3 + (d / R) * 0.7)}s`,
            },
            o.art,
          );
        }
      }
      let gap = (R * 1.5) / Math.sqrt(n + 1);
      for (let k = 0, tries = 0; k < n && tries < 4000; tries++) {
        const a = o.rnd() * 7,
          d = Math.sqrt(o.rnd()) * R * 0.78,
          x = cx + Math.cos(a) * d,
          y = cy + Math.sin(a) * d;
        if (pts.every(p => Math.hypot(p[0] - x, p[1] - y) > gap)) {
          pts.push([x, y]);
          k++;
        } else if (tries % 200 === 199) gap *= 0.85;
      }
      pts.forEach((p, k) =>
        svg(
          'circle',
          {
            cx: f(p[0]),
            cy: f(p[1]),
            r: f(u * (n === 1 ? 1.6 : 0.42 + 0.5 * o.rnd() + 1.2 / (n + 2))),
            class: 'star star--in',
            style: `--d:${f(1.2 + i * 0.3 + k * 0.05)}s`,
          },
          o.art,
        ),
      );
    });
  }
})();
