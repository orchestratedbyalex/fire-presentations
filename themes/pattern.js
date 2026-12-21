/* Pattern Sheet. The big folded sheet inside a sewing magazine: every piece in every size, printed on top of
   each other, and you follow one line through the tangle. Here each part of the talk is one of those lines. */
(() => {
  const { svg, f } = FP;
  const LINES = [
    { c: 'var(--k)', d: '' },
    { c: 'var(--r)', d: '' },
    { c: 'var(--b)', d: '2.3 1.1' },
    { c: 'var(--g)', d: '2.6 .8 .5 .8' },
    { c: 'var(--k)', d: '.5 .8' },
    { c: 'var(--r)', d: '1.1 .7' },
    { c: 'var(--b)', d: '3.4 .7 .5 .7 .5 .7' },
  ];
  const SIZES = ['', '1.5 .7', '2.4 .6 .4 .6', '.35 .6', '3.2 .6 .4 .6 .4 .6'];
  const line = part => LINES[part % LINES.length],
    dash = (d, u) =>
      d
        ? d
            .split(' ')
            .map(v => f(v * u))
            .join(' ')
        : null;

  /* Pieces in centimetres, drafted for five sizes (s = 0 to 4). */
  const CUT = {
    front: s => {
      const n = 7 + 0.2 * s,
        sh = n + 12.2 + 0.35 * s,
        b = 22.4 + 1.2 * s,
        w = 17.4 + 1.2 * s,
        h = 24.4 + 1.2 * s,
        a = 20 + 0.55 * s,
        l = 40 + 0.4 * s,
        e = 98 + 0.8 * s;
      return {
        d: `M0 ${8 + 0.25 * s}C${n * 0.6} ${8 + 0.25 * s} ${n} 5 ${n} 0L${sh} ${4.4 + 0.1 * s}C${sh - 2.8} 9 ${sh - 3.6} ${a - 4.5} ${b} ${a}C${b - 1} ${a + 8} ${w} ${l - 8} ${w} ${l}C${w + 0.6} ${l + 8} ${h} ${l + 12} ${h} ${l + 20}L${h + 3 + 0.4 * s} ${e}C${h * 0.7} ${e + 1.5} ${h * 0.3} ${e + 1.8} 0 ${e + 1.8}Z`,
        w: 32,
        h: 102,
        dart: [
          [9.6, 41, 9.6, 26, 1.5],
          [9.6, 41, 9.6, 53, 1.5],
        ],
        grain: [5, 60, 5, 90],
      };
    },
    back: s => {
      const n = 7.4 + 0.2 * s,
        sh = n + 12.8 + 0.35 * s,
        b = 21.8 + 1.2 * s,
        w = 16.6 + 1.2 * s,
        h = 23.6 + 1.2 * s,
        a = 21 + 0.55 * s,
        l = 41 + 0.4 * s,
        e = 99 + 0.8 * s;
      return {
        d: `M.4 2.4C${n * 0.6} 2.6 ${n - 0.3} 1.6 ${n} 0L${sh} ${4.2 + 0.1 * s}C${sh - 1.6} 9.6 ${sh - 2.2} ${a - 5} ${b} ${a}C${b - 1} ${a + 8} ${w} ${l - 8} ${w} ${l}C${w + 0.6} ${l + 8} ${h} ${l + 12} ${h} ${l + 20}L${h + 2 + 0.4 * s} ${e}L0 ${e}L0 ${l + 20}C0 ${l + 10} 1.8 ${l + 6} 1.8 ${l}C1.6 ${l - 14} 0 18 .4 2.4Z`,
        w: 30,
        h: 100,
        dart: [
          [9, 41.6, 9, 23, 1.6],
          [9, 41.6, 9, 56, 1.6],
        ],
        grain: [6, 62, 6, 90],
      };
    },
    sleeve: s => {
      const k = 15.6 + 0.8 * s,
        c = 14.4 + 0.35 * s,
        l = 58 + 0.5 * s,
        m = 5.2 - 0.2 * s;
      return {
        d: `M0 ${c}C${k * 0.34} ${c - 1.6} ${k * 0.5} ${c * 0.06} ${k} 0C${k * 1.42} 0 ${k * 1.62} ${c - 2.4} ${k * 2} ${c}L${k * 2 - m} ${l}C${k * 1.4} ${l + 1} ${k * 0.7} ${l - 1} ${m} ${l}Z`,
        w: 38,
        h: 61,
        grain: [k, 20, k, 48],
      };
    },
    leg: s => ({
      d: `M${4 - 0.1 * s} 0L${19.6 + s} -1C${20 + s} 8 ${20.8 + s} 15 ${20.8 + s} 19C${21 + s} 22 ${23 + s} 24 ${26 + 1.3 * s} 25C${24.4 + s} 42 ${22.6 + 0.7 * s} 58 ${22 + 0.5 * s} 102L${3 - 0.4 * s} 102C${2 - 0.5 * s} 62 ${-1 - s} 38 ${-1 - s} 20C${-0.8 - s} 12 ${2 - 0.4 * s} 5 ${4 - 0.1 * s} 0Z`,
      w: 32,
      h: 103,
      dart: [[12, -0.4, 12, 10, 1.4]],
      grain: [12, 40, 12, 86],
    }),
    skirt: s => {
      const r = 11 + 0.6 * s,
        R = r + 62 + 0.8 * s;
      return { d: `M0 ${r}A${r} ${r} 0 0 0 ${r} 0L${R} 0A${R} ${R} 0 0 1 0 ${R}Z`, w: 78, h: 78, grain: [26, 26, 44, 44] };
    },
    collar: s => ({ d: `M0 1.4C12 -.6 24 -.8 ${35 + s} 3L${41 + s} 12.4C28 9.4 12 9.4 0 10.6Z`, w: 46, h: 13, grain: [4, 6, 22, 5] }),
    band: s => ({ d: `M0 0H${64 + 2 * s}L${67 + 2 * s} 3.2L${64 + 2 * s} 6.4H0Z`, w: 76, h: 7 }),
  };
  const COLOURS = ['var(--r)', 'var(--b)', 'var(--g)', 'var(--k)'];
  /* Where the number of a piece may be printed: the first of these that is clear of the words on the slide. */
  const SPOTS = [
    [0.42, 0.52],
    [0.42, 0.74],
    [0.44, 0.3],
    [0.6, 0.86],
    [0.3, 0.14],
  ];
  function lay(o, g, kind, cx, cy, turn, cm, colour, { flip = 1, number, w = 0.095, sizes = 5 } = {}) {
    const u = o.u,
      k = cm * u,
      base = CUT[kind](2),
      t = svg(
        'g',
        {
          transform: `translate(${f(cx)} ${f(cy)}) rotate(${f(turn)}) scale(${f(k * flip)} ${f(k)}) translate(${f(-base.w / 2)} ${f(-base.h / 2)})`,
          fill: 'none',
          stroke: colour,
          'stroke-width': f((u * w) / k),
        },
        g,
      );
    const c = Math.cos((turn * Math.PI) / 180) * k,
      e = Math.sin((turn * Math.PI) / 180) * k,
      place = (x, y) => {
        const [a, b] = [(x - base.w / 2) * flip, y - base.h / 2];
        return [cx + a * c - b * e, cy + a * e + b * c];
      },
      free = (x, y, r) => {
        const [a, b] = place(x, y);
        return !o.clash(a - r, b - r, r * 2, r * 2);
      };
    for (let s = 0; s < sizes; s++)
      svg(
        'path',
        {
          d: CUT[kind](s).d,
          'stroke-dasharray': SIZES[s]
            ? SIZES[s]
                .split(' ')
                .map(v => f((v * u) / k))
                .join(' ')
            : null,
        },
        t,
      );
    for (const [x0, y0, x1, y1, q] of base.dart || []) svg('path', { d: `M${x0 - q} ${y0}L${x1} ${y1}L${x0 + q} ${y0}M${x0} ${y0}L${x1} ${y1}` }, t);
    const [x0, y0, x1, y1] = base.grain || [];
    if (base.grain && free(x0, y0, u * 0.9) && free(x1, y1, u * 0.9)) {
      const a = Math.atan2(y1 - y0, x1 - x0),
        h = 1.7,
        tip = (x, y, d) =>
          `M${x} ${y}L${f(x - Math.cos(a + 0.35 * d) * h * d)} ${f(y - Math.sin(a + 0.35 * d) * h * d)}M${x} ${y}L${f(x - Math.cos(a - 0.35 * d) * h * d)} ${f(y - Math.sin(a - 0.35 * d) * h * d)}`;
      svg('path', { d: `M${x0} ${y0}L${x1} ${y1}${tip(x1, y1, 1)}${tip(x0, y0, -1)}`, 'stroke-width': f((u * w * 1.6) / k) }, t);
    }
    const spot = number && SPOTS.map(([x, y]) => [base.w * x, base.h * y]).find(p => free(...p, u * 2));
    if (spot) {
      const gx = svg('g', { transform: `translate(${f(spot[0])} ${f(spot[1])}) scale(${f(flip / k)} ${f(1 / k)}) rotate(${f(-turn * flip)})` }, t);
      svg('circle', { r: f(u * 1.7), fill: 'var(--sheet)', 'stroke-width': f(u * 0.13) }, gx);
      svg('text', { y: f(u * 0.72), 'text-anchor': 'middle', 'font-size': f(u * 2), text: number, fill: colour, stroke: 'none', class: 'no' }, gx);
    }
    return t;
  }
  /* The tangle under everything, different on every slide. */
  function tangle(o, g, density = 1) {
    g = svg('g', { opacity: 0.82 }, g);
    const { rnd, W, H } = o,
      kinds = ['front', 'sleeve', 'back', 'leg', 'skirt', 'collar', 'band'],
      n = Math.round((o.tall ? 5 : 7) * density);
    const off = Math.floor(rnd() * kinds.length);
    for (let i = 0; i < n; i++) {
      const kind = kinds[(i + off) % kinds.length],
        col = i % (o.tall ? 2 : 4),
        row = Math.floor(i / (o.tall ? 2 : 4));
      lay(
        o,
        g,
        kind,
        W * ((col + 0.5 + (rnd() - 0.5) * 0.7) / (o.tall ? 2 : 4)),
        H * ((row + 0.5 + (rnd() - 0.5) * 0.7) / (o.tall ? 3 : 2)),
        [90, 0, -90, 78, 14, -12, 102][Math.floor(rnd() * 7)],
        0.74 + rnd() * 0.2,
        COLOURS[(i + off) % 4],
        { flip: rnd() < 0.5 ? -1 : 1, number: 11 + Math.floor(rnd() * 80) },
      );
    }
  }
  /* Cut pieces that hold words. Each is drawn for a box and can be graded outwards by k. */
  const SHAPE = {
    pocket: (x, y, r, b, k) => {
      const d = Math.min((r - x) * 0.13, (b - y) * 0.2);
      return `M${f(x - k)} ${f(y - k)}H${f(r + k)}V${f(b - d + k * 0.6)}L${f((x + r) / 2)} ${f(b + k * 1.15)}L${f(x - k)} ${f(b - d + k * 0.6)}Z`;
    },
    round: (x, y, r, b, k) => {
      const q = Math.min((r - x) * 0.26, (b - y) * 0.36);
      return `M${f(x - k)} ${f(y - k)}H${f(r + k)}V${f(b - q)}A${f(q + k)} ${f(q + k)} 0 0 1 ${f(r - q)} ${f(b + k)}H${f(x + q)}A${f(q + k)} ${f(q + k)} 0 0 1 ${f(x - k)} ${f(b - q)}Z`;
    },
    clip: (x, y, r, b, k) => {
      const q = Math.min(r - x, b - y) * 0.14,
        h = k * 0.41;
      return `M${f(x - k)} ${f(y - k)}H${f(r + k)}V${f(b - q + h)}L${f(r - q + h)} ${f(b + k)}H${f(x + q - h)}L${f(x - k)} ${f(b - q + h)}Z`;
    },
    flare: (x, y, r, b, k) => {
      const q = (r - x) * 0.1;
      return `M${f(x + q - k)} ${f(y - k)}Q${f((x + r) / 2)} ${f(y + q * 0.5 - k)} ${f(r - q + k)} ${f(y - k)}L${f(r + k * 1.1)} ${f(b)}Q${f((x + r) / 2)} ${f(b + q * 1.3 + k * 2)} ${f(x - k * 1.1)} ${f(b)}Z`;
    },
    label: (x, y, r, b, k) => {
      const q = Math.min(r - x, b - y) * 0.1,
        h = k * 0.41;
      return `M${f(x + q - h)} ${f(y - k)}H${f(r + k)}V${f(b + k)}H${f(x + q - h)}L${f(x - k)} ${f(b - q + h)}V${f(y + q - h)}Z`;
    },
    bodice: (x, y, r, b, k) => {
      const w = r - x,
        h = b - y,
        X = v => f(x + w * v),
        Y = v => f(y + h * v);
      return `M${f(x - k)} ${Y(0.12)}C${X(0.16)} ${Y(0.12)} ${X(0.24)} ${Y(0.08)} ${X(0.25)} ${f(y - k)}L${f(x + w * 0.74 + k)} ${f(y + h * 0.07 - k)}C${f(x + w * 0.7 + k)} ${Y(0.16)} ${f(x + w * 0.72 + k)} ${Y(0.28)} ${f(r + k)} ${Y(0.33)}C${f(r - w * 0.03 + k)} ${Y(0.5)} ${f(r - w * 0.05 + k)} ${Y(0.6)} ${f(r - w * 0.05 + k)} ${Y(0.72)}L${f(r + k)} ${f(b + k)}C${X(0.6)} ${f(b + k + h * 0.02)} ${X(0.3)} ${f(b + k + h * 0.02)} ${f(x - k)} ${f(b + k)}Z`;
    },
  };
  function piece(o, g, b, shape, { pad = [2.4, 2.4], part = o.part, grades = 3, stitch = 0, flip } = {}) {
    const u = o.u,
      [px, py] = pad.map(v => v * u),
      x = b.x - px,
      y = b.y - py,
      r = b.x + b.w + px,
      l = b.y + b.h + py,
      mine = line(part),
      t = svg('g', { fill: 'none', transform: flip ? `translate(${f(x + r)} 0) scale(-1 1)` : null }, g),
      draw = SHAPE[shape];
    svg('path', { d: draw(x, y, r, l, u * (grades * 0.62 + 0.5)), fill: 'var(--sheet)' }, t);
    for (let i = grades; i > 0; i--) {
      const s = i === 1 && part ? mine : LINES[1 + ((i + (part || 0)) % 3)];
      svg(
        'path',
        { d: draw(x, y, r, l, u * 0.62 * i + u * 0.1), stroke: s.c, 'stroke-width': f(u * 0.12), 'stroke-dasharray': dash(s.d, u * 0.7) },
        t,
      );
    }
    svg('path', { d: draw(x, y, r, l, 0), fill: 'var(--white)', stroke: 'var(--k)', 'stroke-width': f(u * 0.3), 'stroke-linejoin': 'round' }, t);
    if (stitch)
      svg(
        'path',
        {
          d: draw(x, y, r, l, -u * stitch),
          stroke: mine.c,
          'stroke-width': f(u * 0.2),
          'stroke-dasharray': dash('.95 .6', u),
          'stroke-linecap': 'butt',
        },
        t,
      );
    return { x, y, r, b: l };
  }
  const notch = (o, g, x, y, turn, n = 1) => {
    for (let i = 0; i < n; i++)
      svg(
        'path',
        {
          d: `M0 ${f(-o.u * 0.62)}L${f(o.u * 1.15)} 0L0 ${f(o.u * 0.62)}Z`,
          fill: 'var(--k)',
          transform: `translate(${f(x)} ${f(y + (i - (n - 1) / 2) * o.u * 1.5)}) rotate(${turn})`,
        },
        g,
      );
  };
  /* Tape measure: centimetres, half centimetres, millimetres. */
  function tape(o, g, x, y, w, h, from, cm, { tip = false, last = 1e9 } = {}) {
    const u = o.u,
      t = svg('g', {}, g),
      id = 'tape' + o.n + Math.round(x) + Math.round(y);
    svg('rect', { x: f(x), y: f(y), width: f(w), height: f(h) }, svg('clipPath', { id }, t));
    const c = svg('g', { 'clip-path': `url(#${id})` }, t);
    svg('rect', { x: f(x), y: f(y), width: f(w), height: f(h), fill: 'var(--y)' }, c);
    let big = '',
      small = '';
    for (let mm = Math.ceil(from * 10); (mm / 10 - from) * cm <= w; mm++) {
      if (mm < 0 || mm > last * 10) continue;
      const q = f(x + (mm / 10 - from) * cm);
      if (mm % 5 === 0) big += `M${q} ${f(y + h)}v${f(-h * (mm % 10 ? 0.34 : 0.46))}`;
      else if (cm > u * 2.6) small += `M${q} ${f(y + h)}v${f(-h * 0.2)}`;
    }
    svg('path', { d: big, stroke: 'var(--k)', 'stroke-width': f(u * 0.13) }, c);
    svg('path', { d: small, stroke: 'var(--k)', 'stroke-width': f(u * 0.07) }, c);
    for (let i = Math.max(1, Math.ceil(from)); (i - from) * cm <= w && i <= last; i++)
      svg(
        'text',
        {
          x: f(x + (i - from) * cm - h * 0.1),
          y: f(y + h * 0.52),
          'text-anchor': 'end',
          'font-size': f(h * 0.5),
          text: i,
          class: 'no',
          fill: 'var(--k)',
        },
        c,
      );
    if (tip) {
      const q = x + (0 - from) * cm;
      svg('rect', { x: f(q - h * 0.5), y: f(y), width: f(h * 0.5), height: f(h), fill: '#b9bfc2' }, c);
      svg('circle', { cx: f(q - h * 0.25), cy: f(y + h / 2), r: f(h * 0.09), fill: 'var(--k)' }, c);
      if (q - h * 0.5 > x) svg('rect', { x: f(x - 1), y: f(y - 1), width: f(q - h * 0.5 - x + 1), height: f(h + 2), fill: 'var(--sheet)' }, t);
    }
    return t;
  }
  function progress(o, g) {
    const u = o.ub * (o.tall ? 1.7 : 1),
      h = u * 2.3,
      cm = (o.W - u * 3) / Math.max(6, o.total),
      w = (o.n + 1) * cm + u * 0.4;
    tape(o, g, 0, o.H - h, w, h, 0, cm, { last: o.total });
    svg(
      'rect',
      {
        x: f(w),
        y: f(o.H - h - u * 0.12),
        width: f(u * 1.1),
        height: f(h + u * 0.24),
        fill: '#b9bfc2',
        stroke: 'var(--k)',
        'stroke-width': f(u * 0.12),
      },
      g,
    );
  }
  const nest = (o, node, layers) => {
    for (const l of layers) o.under(node, 'nest nest--' + l);
  };

  FP.themes.pattern = {
    draw(o) {
      const { u, W, H, type, part } = o,
        art = o.layer('art'),
        mine = line(part),
        PEN = ['a', 'b', 'c'][(part - 1) % 3];
      const heavy = (kind, x, y, turn, cm, flip = 1) => {
        const k = cm * u,
          b = CUT[kind](2);
        const g = svg(
          'g',
          { transform: `translate(${f(x)} ${f(y)}) rotate(${turn}) scale(${f(k * flip)} ${f(k)}) translate(${f(-b.w / 2)} ${f(-b.h / 2)})` },
          art,
        );
        svg(
          'path',
          {
            d: b.d,
            class: 'mine',
            stroke: mine.c,
            'stroke-width': f((u * 0.5) / k),
            'stroke-dasharray': mine.d
              ? mine.d
                  .split(' ')
                  .map(v => f((v * u) / k))
                  .join(' ')
              : null,
          },
          g,
        );
      };
      const gaps = (sel, mx = 0.8, my = 0.2) => {
        for (const n of o.$$(sel))
          for (const b of o.lines(n))
            svg(
              'rect',
              { x: f(b.x - u * mx), y: f(b.y - u * my), width: f(b.w + u * mx * 2), height: f(b.h + u * my * 2), fill: 'var(--sheet)' },
              art,
            );
      };
      if (type === 'hero') heavy('skirt', W * (o.tall ? 0.7 : 0.77), H * (o.n ? 0.4 : 0.62), o.n ? 180 : -90, o.tall ? 0.8 : 1.02);
      if (type === 'divider')
        heavy(
          ['front', 'sleeve', 'leg', 'back', 'skirt'][(part - 1) % 5],
          W * (o.tall ? 0.5 : 0.6),
          H * 0.42,
          part % 2 ? 84 : 96,
          o.tall ? 0.8 : 1.02,
        );
      if (type === 'statement') heavy('leg', W * 0.62, H * 0.5, 90, 1.5);
      if (type === 'quote') heavy('back', W * 0.52, H * 0.5, 90, 1.42);
      gaps('.slide__display, .statement, .quote p', 0.5, -0.4);
      if (!o.slide.matches('.is-full'))
        tangle(o, art, type === 'statement' || type === 'quote' ? 0.6 : type === 'table' || type === 'code' ? 0.8 : 1);
      const all = o.$$('.slide__display, .slide__title');
      const boxOf = sel => {
        const t = o.$$(sel).flatMap(n => o.lines(n));
        if (!t.length) return null;
        const x = Math.min(...t.map(q => q.x)),
          y = Math.min(...t.map(q => q.y));
        return { x, y, w: Math.max(...t.map(q => q.x + q.w)) - x, h: Math.max(...t.map(q => q.y + q.h)) - y };
      };
      if (type === 'hero') {
        const b = boxOf('.slide__lede');
        if (b) {
          if (o.$('.slide__lede code')) piece(o, art, b, 'label', { pad: [2.6, 1.8], stitch: 0.8, part: 1 });
          else {
            const p = piece(o, art, { ...b, h: b.h + u * 3.6 }, 'pocket', { pad: [3, 3.8], stitch: 1.1, part: 1 });
            svg('path', { d: `M${f(p.x)} ${f(p.y + u * 1.9)}H${f(p.r)}`, stroke: 'var(--k)', 'stroke-width': f(u * 0.16) }, art);
          }
        }
        gaps('.slide__kicker, .slide__meta span');
      } else if (o.slide.matches('.is-full')) {
        const b = boxOf('.slide__kicker, .slide__title, .slide__lede');
        if (b) piece(o, art, b, 'label', { pad: [2.6, 2], stitch: 0.8 });
      } else gaps('.slide__lede, .slide__kicker, .quote__by, .split__mid');
      if (o.$('.slide__foot')) piece(o, art, boxOf('.slide__foot'), 'label', { pad: [2, 0.9], grades: 0, part: 0 });

      if (type === 'agenda')
        o.$$('.agenda > li').forEach((li, i) => {
          // the key at the edge of the sheet: which line is yours
          const b = o.box(li),
            l = line(i + 1),
            t = o.lines(li.querySelector('.agenda__title'))[0];
          svg('rect', { x: 0, y: f(b.y + u * 0.5), width: f(W), height: f(b.h - u * 1), fill: 'var(--white)' }, art);
          const y = f(b.cy),
            x1 = t.x - u * 2.4;
          svg('path', { d: `M0 ${y}H${f(x1)}`, stroke: l.c, 'stroke-width': f(u * 0.62), 'stroke-dasharray': dash(l.d, u * 1.15) }, art);
          svg(
            'text',
            {
              x: f(o.box('.agenda').x + u * (o.tall ? 2 : 6)),
              y: f(b.cy + Math.min(u * 1.45, b.h * 0.18)),
              'text-anchor': 'middle',
              class: 'no key',
              'font-size': f(Math.min(u * 4, b.h * 0.5)),
              text: i + 1,
              fill: l.c,
              'stroke-width': f(u * 1.8),
            },
            art,
          );
        });
      if (type === 'content' && o.$('.slide__body')) {
        const p = piece(o, art, o.box('.slide__body'), 'clip', { pad: [0, 3] }),
          row = o.slide.matches('.is-stack') && !o.tall;
        o.$$('.slide__body .list > li').forEach((li, i) => {
          const q = o.lines(li)[0],
            y = q.y + q.h / 2;
          if (!row) notch(o, art, p.x + u * 0.1, y, 0, 1 + (i % 2));
          if (li.parentNode.tagName === 'OL') {
            const x = o.box(li).x + u * 2,
              l = line(1 + (i % 6));
            svg('circle', { cx: f(x), cy: f(y), r: f(u * 1.6), fill: 'none', stroke: l.c, 'stroke-width': f(u * 0.2) }, art);
            svg('text', { x: f(x), y: f(y + u * 0.74), 'text-anchor': 'middle', class: 'no', 'font-size': f(u * 2.05), text: i + 1, fill: l.c }, art);
          }
        });
      }
      const won = o.$('.split__side--win');
      if (type === 'split')
        o.$$('.split__side').forEach((s, i) => {
          const b = o.box(s);
          if (o.tall) piece(o, art, b, 'label', { pad: [1.4, 1.6], part: i ? part : 0, grades: i ? 3 : 1 });
          else piece(o, art, b, 'bodice', { pad: [2.2, 1.6], flip: !i, part: i || !won ? part : 0, grades: won ? (i ? 4 : 1) : 2 });
        });
      if (type === 'cards')
        o.$$('.card').forEach((s, i) => {
          const shape = ['pocket', 'round', 'clip'][i % 3],
            p = piece(o, art, o.box(s), shape, { pad: [0, 0], stitch: 0.95, part: 1 + (i % 3) });
          svg('path', { d: `M${f(p.x)} ${f(p.y + u * 2.6)}H${f(p.r)}`, stroke: 'var(--k)', 'stroke-width': f(u * 0.16) }, art);
        });
      if (type === 'code') piece(o, art, o.box('.code'), 'label', { pad: [1.2, 1.2], stitch: 0.8 });
      if (type === 'table') piece(o, art, o.box('.table'), 'label', { pad: [1.6, 1.4] });
      if (type === 'diagram') {
        const n = o.$$('.flow__node'),
          b = n.map(q => o.box(q)),
          shapes = ['flare', 'pocket', 'round', 'clip', 'flare'],
          P = b.map((q, i) => piece(o, art, q, shapes[i % 5], { pad: [0, 0], grades: 2 }));
        const over = o.layer('over'),
          pts = [];
        if (o.tall) {
          const x = P[0].x + u * 3;
          pts.push([x, P[0].y - u * 3.4]);
          P.forEach(p => {
            pts.push([x, p.y + u * 0.9], [x - u * 0.6, (p.y + p.b) / 2], [x, p.b - u * 0.4]);
          });
          pts.push([x + u * 1.5, P[P.length - 1].b + u * 3]);
        } else {
          pts.push([-u * 2, P[0].b - u * 5]);
          P.forEach((p, i) => {
            const y = p.y + u * (i % 2 ? 1.6 : 1.6) + (i % 2 ? 0 : u * 0.4);
            pts.push([p.x + u * 1.4, y + u * 0.6], [(p.x + p.r) / 2, y], [p.r - u * 1.4, y + u * 0.4]);
          });
          const e = P[P.length - 1];
          pts.push([Math.min(W - u * 9, e.r + u * 2.4), e.y + u * 1.4]);
        }
        const d = FP.curve(pts);
        svg('path', { d, class: 'thread', stroke: mine.c, 'stroke-width': f(u * 0.42), 'stroke-dasharray': dash('1.5 .9', u) }, over);
        const e = pts[pts.length - 1],
          k = svg('g', { transform: `translate(${f(e[0])} ${f(e[1])}) rotate(${f(o.tall ? 90 : -9)}) scale(${f(u * 1.15)})` }, over);
        svg(
          'path',
          {
            d: 'M-.6 0C0 -.55 1.6 -.5 2.6 -.36L8 0L2.6 .36C1.6 .5 0 .55 -.6 0ZM.2 0C.6 -.2 1.4 -.2 1.8 0C1.4 .2 .6 .2 .2 0Z',
            fill: '#8f989c',
            stroke: 'var(--k)',
            'stroke-width': 0.1,
            'fill-rule': 'evenodd',
          },
          k,
        );
        P.forEach((p, i) => {
          const x = o.tall ? p.x : p.x + (p.r - p.x) * 0.5,
            y = o.tall ? (p.y + p.b) / 2 : p.b + (shapes[i % 5] === 'pocket' ? 0 : 0);
          svg('circle', { cx: f(x), cy: f(y), r: f(u * 1.9), fill: 'var(--white)', stroke: 'var(--k)', 'stroke-width': f(u * 0.24) }, over);
          svg(
            'text',
            { x: f(x), y: f(y + u * 0.82), 'text-anchor': 'middle', class: 'no', 'font-size': f(u * 2.3), text: i + 1, fill: 'var(--k)' },
            over,
          );
        });
      }
      if (type === 'timeline') {
        const it = o.$$('.timeline__item'),
          b = it.map(q => o.box(q));
        if (!o.tall) {
          const y = b[0].y + u * 9,
            foot = Math.min(H - u * 5, Math.max(...b.map(q => q.b)) + u * 4);
          svg('rect', { x: 0, y: f(y - u * 7), width: f(W), height: f(foot - y + u * 7), fill: 'var(--white)' }, art);
          for (const [dy, s] of [
            [0, mine],
            [-1.1, LINES[(part % 3) + 1]],
            [1.1, LINES[((part + 1) % 3) + 1]],
          ])
            svg(
              'path',
              { d: `M0 ${f(y + dy * u)}H${f(W)}`, stroke: s.c, 'stroke-width': f(u * (dy ? 0.13 : 0.46)), 'stroke-dasharray': dash(s.d, u) },
              art,
            );
          for (const e of [y - u * 7, foot]) svg('path', { d: `M0 ${f(e)}H${f(W)}`, stroke: 'var(--k)', 'stroke-width': f(u * 0.3) }, art);
          b.forEach((q, i) => {
            const x = q.x + u * 1.2,
              now = it[i].matches('.is-now'),
              top = y - u * 3.2,
              g = svg('g', { transform: `rotate(${[-7, 5, -4, 6][i % 4]} ${f(x)} ${f(y)})` }, art);
            svg(
              'path',
              {
                d: `M${f(x)} ${f(top)}V${f(y - u * 0.6)}M${f(x)} ${f(y + u * 0.8)}V${f(y + u * 3.4)}`,
                stroke: '#7b8589',
                'stroke-width': f(u * 0.3),
                'stroke-linecap': 'round',
              },
              g,
            );
            svg(
              'circle',
              {
                cx: f(x),
                cy: f(top - u * 0.6),
                r: f(u * (now ? 1.7 : 1.2)),
                fill: now ? 'var(--r)' : ['var(--b)', 'var(--g)', 'var(--y)'][i % 3],
                stroke: 'var(--k)',
                'stroke-width': f(u * 0.2),
              },
              g,
            );
            svg('circle', { cx: f(x - u * 0.4), cy: f(top - u * 1), r: f(u * 0.28), fill: '#fff' }, g);
          });
        } else gaps('.timeline__when, .timeline__title, .timeline__item p');
      }
      if (type === 'stats') {
        const t = o.$$('.stat').map(s => o.box(s)),
          y0 = Math.min(...t.map(b => b.y)) - u * 0.6,
          y1 = Math.max(...t.map(b => b.b)) + u * 2.6;
        svg('rect', { x: 0, y: f(y0), width: f(W), height: f(y1 - y0), fill: 'var(--white)' }, art);
        svg('path', { d: `M0 ${f(y0)}H${f(W)}M0 ${f(y1)}H${f(W)}`, stroke: 'var(--k)', 'stroke-width': f(u * 0.3) }, art);
      }
      if (type === 'stats')
        o.$$('.stat').forEach(s => {
          // each figure is read off its own piece of tape
          const b = o.box(s),
            v = o.box(s.querySelector('.stat__value')),
            plain = s
              .querySelector('.stat__value')
              .firstChild.textContent.trim()
              .match(/^\D{0,2}(\d{1,3}(?:[.,]\d{1,2})?)\D{0,2}$/), // 1.250 may well be a thousand and something
            val = plain ? +plain[1].replace(',', '.') : 1.2,
            h = u * (o.tall ? 4 : 5.2),
            cm = b.w / 2.9,
            y = v.b + u * 0.8,
            from = val - (val >= 1 ? 1.2 : 0.62);
          tape(o, art, b.x - u, y, b.w + u * 2, h, from - u / cm, cm, { tip: val < 1 });
          if (!plain) return; // figures such as 24/7 are not on any tape
          const x = b.x + (val - from) * cm;
          svg('path', { d: `M${f(x)} ${f(y - u * 0.7)}V${f(y + h + u * 0.7)}`, stroke: 'var(--r)', 'stroke-width': f(u * 0.34) }, art);
          svg('path', { d: `M${f(x - u * 0.9)} ${f(y - u * 1.3)}h${f(u * 1.8)}l${f(-u * 0.9)} ${f(u * 1.3)}z`, fill: 'var(--r)' }, art);
        });
      if (type === 'image' && !o.slide.matches('.is-full')) {
        const b = o.box('.media'),
          z = u * 1.35,
          pts = [];
        const nx = Math.round(b.w / z),
          ny = Math.round(b.h / z),
          dx = b.w / nx,
          dy = b.h / ny,
          k = u * 0.75;
        for (let i = 0; i < nx; i++) pts.push([b.x + i * dx, b.y], [b.x + (i + 0.5) * dx, b.y - k]);
        for (let i = 0; i < ny; i++) pts.push([b.r, b.y + i * dy], [b.r + k, b.y + (i + 0.5) * dy]);
        for (let i = nx; i > 0; i--) pts.push([b.x + i * dx, b.b], [b.x + (i - 0.5) * dx, b.b + k]);
        for (let i = ny; i > 0; i--) pts.push([b.x, b.y + i * dy], [b.x - k, b.y + (i - 0.5) * dy]);
        const d = 'M' + pts.map(p => p.map(f).join(' ')).join('L') + 'Z';
        svg('path', { d, fill: 'rgba(17,17,17,.18)', transform: `translate(${f(u * 0.8)} ${f(u)})` }, art);
        svg('path', { d, fill: 'var(--white)', stroke: 'var(--k)', 'stroke-width': f(u * 0.2) }, art);
        for (const [x, y, r] of [
          [b.x + u * 2.2, b.y + u * 0.8, 24],
          [b.r - u * 2.2, b.y + u * 0.8, -24],
        ]) {
          const g = svg('g', { transform: `rotate(${r} ${f(x)} ${f(y)})` }, (o.top ||= o.layer('over')));
          svg(
            'path',
            {
              d: `M${f(x)} ${f(y - u * 3)}V${f(y - u * 0.4)}M${f(x)} ${f(y + u * 1.2)}v${f(u * 1.8)}`,
              stroke: '#7b8589',
              'stroke-width': f(u * 0.28),
              'stroke-linecap': 'round',
            },
            g,
          );
          svg('circle', { cx: f(x), cy: f(y - u * 3.4), r: f(u * 1.1), fill: 'var(--b)', stroke: 'var(--k)', 'stroke-width': f(u * 0.2) }, g);
        }
      }
      progress(o, art);

      if (type === 'hero' || type === 'divider') nest(o, o.$('.slide__display'), ['mask', 'c', 'b', 'a']);
      else all.forEach(n => nest(o, n, o.slide.matches('.is-full') ? [PEN || 'a'] : part ? ['mask', PEN] : ['mask', 'a']));
      o.$$('.statement, .quote p').forEach(n => {
        nest(o, n, ['mask']);
        nest(o, n, n.querySelector('em') ? ['c only', 'b only', 'a only'] : ['c', 'b', 'a']);
      });
      if (type === 'divider') {
        // the figure goes wherever the title leaves room
        const n = o.put('figure', o.slide.dataset.index || part),
          t = [...o.lines(o.$('.slide__display')), ...o.$$('.slide__lede, .slide__kicker').flatMap(q => o.lines(q))],
          q = o.box(n),
          hit = (x, y) => t.some(b => b.x < x + q.w && b.x + b.w > x && b.y + b.h * 0.1 < y + q.h * 0.86 && b.y + b.h * 0.9 > y + q.h * 0.14);
        const spots = o.tall
            ? [
                [W * 0.5, H * 0.26],
                [W * 0.5, H * 0.16],
              ]
            : [
                [W - q.w - u * 7, u * 3.4],
                [W - q.w - u * 7, H - q.h - u * 4],
                [W * 0.5, u * 3],
              ],
          at = spots.find(s => !hit(...s)) || spots[0];
        n.style.cssText += `;left:${f(at[0])}px;top:${f(at[1])}px;right:auto`;
        nest(o, n, ['mask', 'c', 'b', 'a']);
      }
      if (type === 'stats') o.$$('.stat__value').forEach(n => nest(o, n, ['c', 'b', 'a']));
    },
  };
})();
