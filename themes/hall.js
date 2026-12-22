/* Sports Hall. The floor is one scale drawing of a school gym, in metres: a 28 x 15 basketball court,
   a 40 x 20 handball court, a volleyball court and three badminton courts on top of each other.
   Every slide is a spot on that floor. Where two lines meet, the less important one stops short. */
(() => {
  const { svg, f } = FP;
  const R = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
  const LINES = [];
  const add = (c, w, d, dash) => LINES.push({ c, w, d, dash });
  for (const x of [-10, 0, 10]) {
    // badminton
    add(
      4,
      0.045,
      R(x - 3.05, -6.7, 6.1, 13.4) +
        `M${x - 2.59} -6.7v13.4M${x + 2.59} -6.7v13.4M${x - 3.05} -5.94h6.1M${x - 3.05} 5.94h6.1M${x - 3.05} -1.98h6.1M${x - 3.05} 1.98h6.1M${x} -6.7v4.72M${x} 6.7v-4.72`,
    );
  }
  add(2, 0.055, R(-9, -4.5, 18, 9) + 'M0 -4.5v9M-3 -4.5v9M3 -4.5v9'); // volleyball
  add(2, 0.055, 'M-3 -4.5v-1.8M-3 4.5v1.8M3 -4.5v-1.8M3 4.5v1.8', '.18 .22');
  add(3, 0.055, R(-20, -10, 40, 20) + 'M0 -10v20'); // handball
  for (const s of [-1, 1]) {
    const k = s > 0 ? 0 : 1,
      a = (r, x) => `M${s * 20} ${-1.5 - r}A${r} ${r} 0 0 ${k} ${s * x} -1.5V1.5A${r} ${r} 0 0 ${k} ${s * 20} ${1.5 + r}`;
    add(3, 0.055, a(6, 14));
    add(3, 0.055, `M${s * 17.04} -10A9 9 0 0 ${k} ${s * 11} -1.5V1.5A9 9 0 0 ${k} ${s * 17.04} 10`, '.42 .3');
    add(3, 0.055, `M${s * 13} -.5v1`);
  }
  add(1, 0.06, R(-14, -7.5, 28, 15) + 'M0 -7.5v15'); // basketball
  add(1, 0.06, 'M1.8 0A1.8 1.8 0 1 1 -1.8 0A1.8 1.8 0 1 1 1.8 0');
  for (const s of [-1, 1]) {
    const k = s > 0 ? 0 : 1,
      x = v => f(s * v);
    add(1, 0.06, `M${x(14)} -2.45H${x(8.2)}V2.45H${x(14)}M${x(8.2)} -1.8A1.8 1.8 0 0 ${k} ${x(8.2)} 1.8`);
    add(1, 0.06, `M${x(14)} -6.6H${x(11.01)}A6.75 6.75 0 0 ${k} ${x(11.01)} 6.6H${x(14)}`);
    add(1, 0.06, `M${x(12.425)} -1.25A1.25 1.25 0 0 ${k} ${x(12.425)} 1.25`);
  }
  // where the camera stands for each kind of slide: x, y, metres across the picture, turn
  const VIEW = {
    hero: [5.2, 1.2, 21, -13],
    statement: [0, 0, 7.35, 9],
    agenda: [-3, 9, 16, 0],
    divider: [9.2, -0.4, 13, 62],
    content: [-12.5, 3.4, 9.5, -24],
    split: [0, 3.4, 15, 0],
    diagram: [10.2, 0, 16.5, 90],
    cards: [3.4, -3.4, 9, 17],
    code: [-8, -3.2, 10, -31],
    table: [6, 6.6, 12, 8],
    timeline: [-6.4, -4.6, 11, -11],
    stats: [-13, -2, 12, -58],
    image: [17, 5, 10, -38],
    quote: [13.4, 2.2, 9.6, 28],
  };

  function floor(o, layer, view, ground = 'var(--floor)', ink) {
    const [x, y, across, turn] = view,
      k = o.W / across,
      g = svg('g', { transform: `translate(${f(o.W / 2)} ${f(o.H / 2)})` }, layer);
    const cam = svg('g', { class: 'cam', style: `--turn:${turn}deg` }, g);
    const inner = svg('g', { transform: `rotate(${turn}) scale(${f(k)}) translate(${-x} ${-y})`, fill: 'none', 'stroke-linejoin': 'miter' }, cam);
    for (const l of LINES) {
      svg('path', { d: l.d, stroke: ground, 'stroke-width': l.w + 0.11 }, inner);
      svg('path', { d: l.d, stroke: ink || `var(--l${l.c})`, 'stroke-width': l.w, 'stroke-dasharray': l.dash }, inner);
    }
  }
  /* One lap of the screen is the length of the talk. */
  function lap(o) {
    const top = o.layer('art lap'),
      m = o.ub * 1.5,
      w = o.W - 2 * m,
      h = o.H - 2 * m,
      r = o.ub * 4.4,
      len = 2 * (w + h) - 8 * r + 2 * Math.PI * r;
    const d = `M${f(m + r)} ${f(m)}H${f(m + w - r)}a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(r)}V${f(m + h - r)}a${f(r)} ${f(r)} 0 0 1 ${f(-r)} ${f(r)}H${f(m + r)}a${f(r)} ${f(r)} 0 0 1 ${f(-r)} ${f(-r)}V${f(m + r)}a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(-r)}`;
    svg('path', { d, class: 'lap__track' }, top);
    const run = svg('path', { d, class: 'lap__run', style: `stroke-dasharray:${f(len * o.t)} ${f(len + 20)}` }, top);
    const at = run.getPointAtLength(run.getTotalLength() * Math.min(0.9999, o.t));
    svg('circle', { cx: f(at.x), cy: f(at.y), r: f(o.ub * 0.95), class: 'lap__head' }, top);
  }
  function cone(x, y, r, c, layer) {
    svg('circle', { cx: f(x), cy: f(y), r: f(r), fill: c }, layer);
    svg('circle', { cx: f(x), cy: f(y), r: f(r * 0.42), fill: 'var(--floor)' }, layer);
  }

  /* The halfway line. The better half gets its floor painted, and the lines carry on across it. */
  function paint(o, art, view) {
    const { u, W, H } = o,
      sides = o.$$('.split__side'),
      won = !!o.$('.split__side--win'),
      id = 'half' + o.n;
    const x = o.tall ? 0 : W / 2,
      y = o.tall ? (o.box(sides[0]).b + o.box(sides[1]).y) / 2 : 0,
      w = f(u * 0.75);
    if (won) {
      svg('rect', { x: f(x), y: f(y), width: f(W - x), height: f(H - y) }, svg('clipPath', { id }, art));
      const g = svg('g', { 'clip-path': `url(#${id})` }, art);
      svg('rect', { x: 0, y: 0, width: f(W), height: f(H), fill: 'var(--paint)' }, g);
      floor(o, g, view, 'var(--paint)', 'rgba(255,255,255,.3)');
    }
    svg('path', { d: o.tall ? `M0 ${f(y)}H${f(W)}` : `M${f(x)} 0V${f(H)}`, stroke: '#fff', 'stroke-width': w }, art);
    svg(
      'circle',
      { cx: f(o.tall ? W / 2 : x), cy: f(o.tall ? y : H * 0.3), r: f(u * (o.tall ? 5 : 9.5)), fill: 'none', stroke: '#fff', 'stroke-width': w },
      art,
    );
  }

  FP.themes.hall = {
    mount() {
      FP.slides.forEach((s, i) => {
        const part = +s.dataset.part || 0,
          closing = i && s.dataset.end === 'last' && s.matches('.slide--hero');
        s.dataset.hall = closing || !part ? 0 : ((part - 1) % 3) + 1;
      });
    },
    unmount() {
      FP.slides.forEach(s => {
        delete s.dataset.hall;
      });
    },
    draw(o) {
      const { u, W, H } = o,
        art = o.layer(),
        over = o.layer('over');
      if (o.slide.matches('.is-full')) {
        lap(o);
        return;
      }
      let view = VIEW[o.type] || VIEW.content;
      if (o.type === 'hero' && o.n && o.n === o.total - 1) view = [0, 0, o.tall ? 27 : 47, -7];
      if (o.type === 'divider')
        view = [
          [9.2, -0.4, 13, 62],
          [-16.4, 1, 12.5, -18],
          [0, 4.6, 12, 22],
        ][(o.part - 1) % 3];
      if (o.tall) view = [view[0], view[1], view[2] * 0.62, view[3] + (view[3] ? 18 : 0)];
      if (o.type === 'statement') view = [0, 0, o.tall ? 4.6 : 7.35, 9];
      let ground = art;
      const lanes = o.type === 'agenda' ? o.$$('.agenda > li').map(li => o.box(li)) : [];
      if (lanes.length) {
        // an agenda is a set of lanes, painted over the other courts
        const id = 'lanes' + o.n,
          end = lanes[lanes.length - 1].b;
        svg('path', { d: `M0 0H${f(W)}V${f(lanes[0].y)}H0ZM0 ${f(end)}H${f(W)}V${f(H)}H0Z` }, svg('clipPath', { id }, art));
        ground = svg('g', { 'clip-path': `url(#${id})` }, art);
      }
      floor(o, ground, view);
      if (o.type === 'split') paint(o, art, view);
      lap(o);
      /* Every court line stops short of the words. */
      const gaps = o.layer('art');
      for (const node of o.$$(
        '.slide__lede, .slide__kicker, .slide__meta span, .quote__by, .agenda__title, .agenda__note, .slide--content :is(.list li, .slide__body p), .split__side:not(.split__side--win) :is(p, h3, li), .flow__node strong, .flow__node small, .timeline__title, .timeline__item p:not([class]), .timeline__item' +
          (o.tall ? '' : ':not(.is-now)') +
          ' .timeline__when',
      ))
        for (const b of o.lines(node))
          svg('rect', { x: f(b.x - u * 0.7), y: f(b.y - u * 0.1), width: f(b.w + u * 1.4), height: f(b.h + u * 0.2), fill: 'var(--floor)' }, gaps);
      for (const node of o.$$('.split__side--win :is(p, h3, li)'))
        for (const b of o.lines(node))
          svg('rect', { x: f(b.x - u * 0.7), y: f(b.y - u * 0.1), width: f(b.w + u * 1.4), height: f(b.h + u * 0.2), fill: 'var(--paint)' }, gaps);
      o.$$('.slide__display, .slide__title, .statement, .quote').forEach(node => {
        o.under(node);
        // between two words or two lines, a bit of court line could pass for a hyphen or an accent
        const clear = (x, y, r, b) =>
          r > x && b > y && svg('rect', { x: f(x), y: f(y), width: f(r - x), height: f(b - y), fill: 'var(--floor)' }, gaps);
        o.lines(node).forEach((b, i, all) => {
          const next = all[i + 1],
            m = b.h * 0.17;
          clear(b.x - m, b.y + b.h * 0.11, b.r + m, b.y + b.h * 0.89);
          if (next) clear(Math.max(b.x, next.x) - m, b.cy, Math.min(b.r, next.r) + m, next.cy);
        });
      });
      const cones = ['var(--l2)', 'var(--l3)', '#fff', 'var(--l4)'];
      if (o.type === 'content')
        o.$$('.slide__body .list > li').forEach((li, i) => {
          const x = o.box(li).x + u * 1.5,
            line = o.lines(li)[0],
            y = line.y + line.h / 2,
            ordered = li.parentNode.tagName === 'OL',
            c = ordered ? cones[(i % 2) * 2] : cones[i % 4];
          if (!ordered) {
            cone(x, y, u * 1.35, c, over);
            return;
          }
          svg('circle', { cx: f(x), cy: f(y), r: f(u * 1.7), fill: c }, over);
          svg('text', { x: f(x), y: f(y + u * 0.85), 'text-anchor': 'middle', 'font-size': f(u * 2.4), text: i + 1, class: 'cone__no' }, over);
        });
      if (o.type === 'agenda') {
        const w = f(u * 0.55);
        lanes.forEach((b, i) => {
          svg('path', { d: `M0 ${f(b.y)}H${f(W)}`, stroke: 'var(--ink)', 'stroke-width': w }, over);
          if (i === lanes.length - 1) svg('path', { d: `M0 ${f(b.b)}H${f(W)}`, stroke: 'var(--ink)', 'stroke-width': w }, over);
        });
      }
      if (o.type === 'diagram') {
        // a play: five players, four passes
        const nodes = o.$$('.flow__node').map(node => o.box(node)),
          r = u * 4;
        const p = nodes.map(b => [b.x + r, b.y + r]);
        p.slice(1).forEach((b, i) => {
          const a = p[i],
            len = Math.hypot(b[0] - a[0], b[1] - a[1]),
            ux = (b[0] - a[0]) / len,
            uy = (b[1] - a[1]) / len,
            g = r + u * 1.1;
          const x0 = a[0] + ux * g,
            y0 = a[1] + uy * g,
            x1 = b[0] - ux * g,
            y1 = b[1] - uy * g,
            L = len - 2 * g;
          let d = `M${f(x0)} ${f(y0)}`;
          if (i % 2) {
            const k = Math.max(2, Math.round(L / (u * 2.4)));
            for (let q = 1; q < k * 2; q++) {
              const s = (q / (k * 2)) * (L - u * 1.6),
                side = q % 2 ? 1 : -1;
              d += `L${f(x0 + ux * s - uy * side * u * 0.8)} ${f(y0 + uy * s + ux * side * u * 0.8)}`;
            }
            d += `L${f(x1 - ux * u * 1.4)} ${f(y1 - uy * u * 1.4)}L${f(x1)} ${f(y1)}`;
          } else d += `L${f(x1)} ${f(y1)}`;
          svg('path', { d, class: 'halo' }, art);
          svg('path', { d, class: 'pass', 'stroke-dasharray': i % 2 ? null : `${f(u * 1.1)} ${f(u * 0.8)}` }, art);
          svg(
            'path',
            {
              d: `M${f(x1 - ux * u * 1.7 - uy * u)} ${f(y1 - uy * u * 1.7 + ux * u)}L${f(x1)} ${f(y1)}L${f(x1 - ux * u * 1.7 + uy * u)} ${f(y1 - uy * u * 1.7 - ux * u)}`,
              class: 'pass',
            },
            art,
          );
        });
        const b = svg('g', { class: 'ball', style: `offset-path:path("M${p.map(q => q.map(f).join(' ')).join('L')}")` }, over);
        svg('circle', { r: f(u * 1.35), fill: '#e8641b' }, b);
        svg('path', { d: `M${f(-u * 1.35)} 0H${f(u * 1.35)}M0 ${f(-u * 1.35)}V${f(u * 1.35)}`, stroke: '#1c0f06', 'stroke-width': f(u * 0.16) }, b);
        b.style.setProperty('--dx', f(u * 3.6) + 'px');
      }
      if (o.type === 'timeline') {
        // a sprint lane with hand-over marks
        const items = o.$$('.timeline__item').map(li => o.box(li)),
          w = f(u * 0.55);
        if (o.tall) {
          const x = items[0].x - u * 2.4;
          svg('path', { d: `M${f(x)} 0V${f(H)}`, stroke: '#fff', 'stroke-width': w }, art);
          items.forEach(b => svg('path', { d: `M${f(x - u * 1.4)} ${f(b.y + u * 1.3)}h${f(u * 2.8)}`, stroke: '#fff', 'stroke-width': w }, art));
        } else {
          const y0 = items[0].y,
            y1 = y0 + u * 9.4;
          const now = o.$$('.timeline__item').findIndex(li => li.matches('.is-now'));
          if (now >= 0)
            svg(
              'rect',
              {
                x: f(items[now].x - u * 1.6),
                y: f(y0),
                width: f(now < items.length - 1 ? items[now + 1].x - items[now].x : W),
                height: f(y1 - y0),
                fill: 'var(--l2)',
              },
              art,
            );
          svg(
            'path',
            {
              d: `M0 ${f(y0)}H${f(W)}M0 ${f(y1)}H${f(W)}` + items.map(b => `M${f(b.x - u * 1.6)} ${f(y0)}V${f(y1)}`).join(''),
              stroke: 'var(--ink)',
              'stroke-width': w,
            },
            art,
          );
        }
      }
      if (o.type === 'stats')
        o.$$('.stat').forEach((s, i) => {
          // numbers belong on shirts
          const b = o.box(s),
            x = b.x,
            y = b.y,
            w = b.w,
            h = b.h,
            c = ['#fff', '#16181c'][i % 2];
          const p = (a, q) => `${f(x + w * a)} ${f(y + h * q)}`;
          svg(
            'path',
            {
              d: `M${p(0.2, 0)}L${p(0.34, 0)}C${p(0.36, 0.13)} ${p(0.64, 0.13)} ${p(0.66, 0)}L${p(0.8, 0)}C${p(0.8, 0.13)} ${p(0.86, 0.22)} ${p(0.99, 0.25)}L${p(1, 1)}L${p(0, 1)}L${p(0.01, 0.25)}C${p(0.14, 0.22)} ${p(0.2, 0.13)} ${p(0.2, 0)}Z`,
              fill: c,
            },
            art,
          );
          svg(
            'path',
            {
              d: `M${p(0.34, 0)}C${p(0.36, 0.13)} ${p(0.64, 0.13)} ${p(0.66, 0)}M${p(0.2, 0)}C${p(0.2, 0.13)} ${p(0.14, 0.22)} ${p(0.01, 0.25)}M${p(0.8, 0)}C${p(0.8, 0.13)} ${p(0.86, 0.22)} ${p(0.99, 0.25)}`,
              fill: 'none',
              stroke: 'var(--l2)',
              'stroke-width': f(u * 0.8),
            },
            art,
          );
        });
    },
  };
})();
