/* Sugar Paper. The coloured paper on a classroom wall fades in the sun, except where something was pinned on top.
   Here nothing is printed: the sheet bleaches and the words are what stayed. The patch of sunlight crosses the
   wall as the talk goes on. Rosettes are folded and cut with the letters of the slide's own title. */
(() => {
  const { svg, f, slides, root } = FP;
  const HUES = ['blue', 'green', 'red', 'purple', 'black'],
    hue = part => (part ? HUES[1 + ((part - 1) % 4)] : 'blue');
  const CUTS = window.CUTS,
    only = text => [...new Set([...text.toUpperCase().normalize('NFD')].filter(c => CUTS[c]))];

  /* Paper is not flat colour: short fibres, light and dark. One small tile, drawn once. */
  let grain = '';
  function fibres() {
    if (grain) return grain;
    const n = 360,
      c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d'),
      r = FP.rng(77);
    for (let i = 0; i < 1900; i++) {
      const x = r() * n,
        y = r() * n,
        a = r() * 7,
        l = 2 + r() * 11,
        w = r() < 0.5;
      g.strokeStyle = w ? `rgba(255,255,255,${0.05 + r() * 0.2})` : `rgba(10,10,30,${0.03 + r() * 0.1})`;
      g.lineWidth = 0.4 + r() * 0.7;
      for (const [dx, dy] of [
        [0, 0],
        [n, 0],
        [-n, 0],
        [0, n],
        [0, -n],
      ]) {
        g.beginPath();
        g.moveTo(x + dx, y + dy);
        g.quadraticCurveTo(
          x + dx + Math.cos(a) * l * 0.5 + r() * 2,
          y + dy + Math.sin(a) * l * 0.5,
          x + dx + Math.cos(a) * l,
          y + dy + Math.sin(a) * l,
        );
        g.stroke();
      }
    }
    return (grain = `url(${c.toDataURL('image/png')})`);
  }
  let ids = 0;
  /* Fold a disc n times round, cut letters into both folds, open it up. A letter cut on a fold comes out as a pair. */
  function rosette(o, g, cx, cy, R, text, n, { cls = 'print', hole = 0.1, turn = 0, to = 1 } = {}) {
    const t = svg('g', { transform: `translate(${f(cx)} ${f(cy)}) rotate(${f(turn)})`, class: cls }, g);
    if (n < 3) {
      svg('circle', { r: f(R) }, t);
      return t;
    }
    const a = Math.PI / n,
      tan = Math.tan(a),
      id = 'fold' + ++ids,
      L = only(text),
      rnd = FP.rng(FP.hash(text + n)),
      kind = Math.floor(rnd() * 3),
      at = (r, th) => `${f(Math.cos(th) * r)} ${f(Math.sin(th) * r)}`,
      r0 = R * hole,
      low = n > 10 ? 0.84 : 0.78;
    const rim =
      kind === 0
        ? `L${at(R, 0)}C${at(R * 1.0, a * 0.5)} ${at(R * 0.95, a * 0.92)} ${at(R * low, a)}`
        : kind === 1
          ? `L${at(R, 0)}L${at(R * 0.9, a * 0.34)}L${at(R * 0.95, a * 0.52)}L${at(R * low, a)}`
          : `L${at(R * 0.9, 0)}C${at(R * 0.96, a * 0.06)} ${at(R, a * 0.22)} ${at(R, a * 0.46)}C${at(R, a * 0.8)} ${at(R * 0.93, a * 0.98)} ${at(R * low, a)}`;
    svg('path', { d: `M0 0L${at(R * 1.1, -0.0035)}L${at(R * 1.1, a + 0.0035)}Z` }, svg('clipPath', { id }, t));
    const wedge = svg('g', { id: id + 'w' }, svg('defs', {}, t)),
      w = svg('g', { 'clip-path': `url(#${id})` }, wedge);
    let holes = '',
      r = r0 + R * 0.05,
      i = Math.floor(rnd() * 2),
      k = 0;
    const dia = (q, h, wide, edge) => {
      const c = edge ? a : 0,
        s = edge ? -1 : 1,
        p = (x, y) => {
          const X = x,
            Y = y * s;
          return `${f(X * Math.cos(c) - Y * Math.sin(c))} ${f(X * Math.sin(c) + Y * Math.cos(c))}`;
        };
      return `M${p(q, 0)}L${p(q + h * 0.5, wide)}L${p(q + h, 0)}Z`;
    };
    while (L.length && k < 11) {
      const wide = r * tan * 0.73,
        [adv, d] = CUTS[L[k % L.length]],
        s = Math.min(wide / adv, (R * 0.3) / 700),
        h = 700 * s,
        edge = i % 2,
        end = (edge ? low : 1) * R * 0.955;
      if (r + h > end) {
        const m = end - r;
        if (m > R * 0.045) holes += tidy(d, edge ? a : 0, r, Math.min(s, (m * 0.9) / 700), edge ? -1 : 1) + dia(r, m * 0.7, r * tan * 0.2, 1 - edge);
        break;
      }
      holes += tidy(d, edge ? a : 0, r, s, edge ? -1 : 1) + dia(r + h * 0.08, h * 0.84, r * tan * 0.19, 1 - edge);
      r += h + r * tan * 0.17;
      i++;
      k++;
    }
    svg('path', { d: `M${at(r0, 0)}${rim}L${at(r0, a)}Z${holes}`, 'fill-rule': 'evenodd' }, w);
    for (let q = 0; q < n * to; q++)
      for (const m of [1, -1]) svg('use', { href: `#${id}w`, transform: `rotate(${f((q * 360) / n)}) scale(1 ${m})` }, t);
    return t;
  }
  /* A letter with its left side on the fold at angle th, standing outwards from distance r. */
  function tidy(d, th, r, k, side = 1, mid = 0) {
    const c = Math.cos(th),
      s = Math.sin(th);
    let out = '',
      X = 0,
      Y = 0;
    const pt = (x, y) => {
      const px = r - y * k,
        py = (x - mid) * k * side;
      return f(px * c - py * s) + ' ' + f(px * s + py * c);
    };
    for (const m of d.matchAll(/([MLHVCQZ])([^MLHVCQZ]*)/g)) {
      const cmd = m[1],
        v = (m[2].match(/-?[\d.]+/g) || []).map(Number);
      if (cmd === 'Z') {
        out += 'Z';
        continue;
      }
      if (cmd === 'H')
        for (const x of v) {
          X = x;
          out += 'L' + pt(X, Y);
        }
      else if (cmd === 'V')
        for (const y of v) {
          Y = y;
          out += 'L' + pt(X, Y);
        }
      else {
        out += cmd;
        const q = [];
        for (let i = 0; i < v.length; i += 2) {
          X = v[i];
          Y = v[i + 1];
          q.push(pt(X, Y));
        }
        out += q.join(' ');
      }
    }
    return out;
  }

  const rough = (o, x, y, r, b, k = 0.28) => {
    const u = o.u,
      j = () => (o.rnd() - 0.5) * u * k,
      n = Math.max(2, Math.round((r - x) / (u * 16))),
      m = Math.max(2, Math.round((b - y) / (u * 16))),
      p = [];
    for (let i = 0; i < n; i++) p.push([x + ((r - x) * i) / n + j(), y + j()]);
    for (let i = 0; i < m; i++) p.push([r + j(), y + ((b - y) * i) / m + j()]);
    for (let i = n; i > 0; i--) p.push([x + ((r - x) * i) / n + j(), b + j()]);
    for (let i = m; i > 0; i--) p.push([x + j(), y + ((b - y) * i) / m + j()]);
    return 'M' + p.map(q => q.map(f).join(' ')).join('L') + 'Z';
  };
  const staple = (o, g, x, y, a) => {
    const u = o.u,
      t = svg('g', { transform: `translate(${f(x)} ${f(y)}) rotate(${f(a)})` }, g);
    svg('rect', { x: f(-u * 0.95), y: f(u * 0.05), width: f(u * 1.9), height: f(u * 0.3), rx: f(u * 0.1), fill: 'rgba(20,20,40,.35)' }, t);
    svg('rect', { x: f(-u * 0.95), y: f(-u * 0.14), width: f(u * 1.9), height: f(u * 0.26), rx: f(u * 0.1), fill: '#dfe3e6' }, t);
  };
  /* One sheet of coloured paper on the wall. */
  function sheet(o, g, x, y, w, h, hueName, { turn = 0, fresh = false, staples = true, shadow = true } = {}) {
    const u = o.u,
      t = svg('g', { class: 'hue-' + hueName, transform: turn ? `rotate(${turn} ${f(x + w / 2)} ${f(y + h / 2)})` : null }, g),
      d = rough(o, x, y, x + w, y + h);
    if (shadow) svg('path', { d, class: 'lift', transform: `translate(${f(u * 0.35)} ${f(u * 0.5)})` }, t);
    svg('path', { d, class: fresh ? 'fresh' : 'ground' }, t);
    svg('path', { d, class: 'fibre', fill: 'url(#fibre' + o.n + ')' }, t);
    if (staples)
      for (const [a, b, r] of [
        [x + u * 2, y + u * 1.3, -8],
        [x + w - u * 2, y + u * 1.3, 11],
      ])
        staple(o, t, a, b, r);
    return t;
  }
  /* Where words run into a rosette, the rosette is cut away around them. Returns the layer to draw it in. */
  function around(o, g, words, x, y, R) {
    const u = o.u,
      id = 'around' + o.n;
    let d = `M0 0H${f(o.W)}V${f(o.H)}H0Z`;
    for (const node of o.$$(words)) {
      const lines = o.lines(node),
        ends = lines.map(b => b.x + b.w + u * (node.matches('.slide__display') ? 2.2 : 1.1));
      const from = x - R - u * 2,
        steps = [];
      lines.forEach((b, i) => {
        const [up, down] = [ends[i - 1] || 0, ends[i + 1] || 0],
          close = [up, down].filter(e => e - ends[i] < u * 5); // no scraps: lines that end near each other share an edge, and a short one between two long ones follows them
        const end = Math.max(from, ends[i], Math.min(up, down), ...close),
          top = i ? steps[steps.length - 1][1] : b.y - b.h * 0.06;
        steps.push(
          [end + (o.rnd() - 0.5) * u * 0.4, top],
          [end + (o.rnd() - 0.5) * u * 0.4, i < lines.length - 1 ? lines[i + 1].y - b.h * 0.02 : b.y + b.h * 1.04],
        );
      });
      if (steps.length)
        d += `M${f(from)} ${f(steps[0][1])}${steps.map(q => `L${q.map(f).join(' ')}`).join('')}L${f(from)} ${f(steps[steps.length - 1][1])}Z`;
    }
    svg('path', { d, 'clip-rule': 'evenodd' }, svg('clipPath', { id }, g));
    return svg('g', { 'clip-path': `url(#${id})` }, g);
  }
  /* Sunlight through a classroom window, further along the wall on every slide. */
  function sun(o, g) {
    const { W, H, u, t } = o,
      k = o.tall ? 0.62 : 1,
      w = u * 19 * k,
      h = u * 21 * k,
      skew = u * 7 * k,
      x0 = -w * 1.1 + (W + w * 0.5) * t,
      s = svg('g', { class: 'sun' }, g);
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        const x = x0 + i * (w + u * 2 * k),
          y = H * 0.06 + j * (h + u * 2 * k),
          a = -skew * (y / h),
          b = -skew * ((y + h) / h);
        svg(
          'path',
          { d: `M${f(x + a + skew * 2)} ${f(y + i * u * 1.6)}h${f(w)}L${f(x + b + skew * 2 + w)} ${f(y + h + i * u * 1.6 + u * 1.6)}h${f(-w)}Z` },
          s,
        );
      }
  }
  const tapes = (o, g) => {
    const u = o.u,
      a = u * 7.4,
      b = u * 2.5;
    for (const [x, y, r] of [
      [u * 1.6, u * 1.8, -42],
      [o.W - u * 1.6, u * 1.6, 47],
      [u * 1.7, o.H - u * 1.7, 44],
      [o.W - u * 1.8, o.H - u * 1.8, -46],
    ])
      svg(
        'rect',
        {
          x: f(-a / 2),
          y: f(-b / 2),
          width: f(a),
          height: f(b),
          class: 'print',
          transform: `translate(${f(x)} ${f(y)}) rotate(${r + (o.rnd() - 0.5) * 8})`,
        },
        g,
      );
  };

  FP.themes.sugar = {
    mount() {
      root.style.setProperty('--fibres', fibres());
      slides.forEach(s => {
        const p = +s.dataset.part || 0;
        s.dataset.hue = hue(p);
      });
    },
    unmount() {
      root.style.removeProperty('--fibres');
      slides.forEach(s => {
        delete s.dataset.hue;
      });
    },
    draw(o) {
      const { u, W, H, type, n, part } = o,
        art = o.layer('art'),
        mine = hue(part),
        title = (o.$('.slide__display, .slide__title, .statement, .quote p')?.textContent || 'A').trim();
      const defs = svg('defs', {}, art),
        pat = svg('pattern', { id: 'fibre' + n, width: 360, height: 360, patternUnits: 'userSpaceOnUse' }, defs);
      svg('image', { href: grain.slice(4, -1), width: 360, height: 360 }, pat);
      const whole = !['agenda', 'split', 'quote'].includes(type) && !o.slide.matches('.is-full');
      const above = o.$$('.slide__kicker, .slide__lede').map(q => o.box(q));
      if (whole && ['hero', 'statement', 'divider', 'content', 'diagram', 'timeline', 'stats', 'image'].includes(type)) tapes(o, art);

      if (type === 'hero') {
        const top = o.$('.slide__kicker') ? o.box('.slide__kicker').b : 0,
          room = o.box('.slide__display').y - top;
        const x = W * (o.tall ? 0.7 : 0.84),
          y = o.tall ? top + room / 2 : H * 0.48,
          R = o.tall ? Math.min(u * 19, room / 2 + u * 3) : o.ub * 27;
        rosette(o, around(o, art, '.slide__display, .slide__kicker, .slide__lede, .slide__meta', x, y, R), x, y, R, title, 12, { turn: 7.5 });
      }
      if (type === 'divider') {
        const top = Math.max(u * 4, ...above.map(b => b.b)),
          room = o.box('.slide__display').y - top,
          R = o.tall ? Math.max(u * 11, Math.min(u * 19, room / 2 + u * 1)) : o.ub * 24.5,
          x = W * (o.tall ? 0.6 : 0.765),
          y = o.tall ? top + room / 2 : H * 0.47;
        rosette(o, around(o, art, '.slide__display, .slide__kicker, .slide__lede', x, y, R), x, y, R, title, 10, { hole: 0.33, turn: 9 });
        sun(o, o.layer('art'));
        svg(
          'text',
          {
            x: f(x),
            y: f(y + R * 0.18),
            'text-anchor': 'middle',
            'font-size': f(R * 0.52),
            class: 'print cut-type',
            text: o.slide.dataset.index || part,
          },
          o.layer('art'),
        );
      }
      if (type === 'statement')
        o.$$('em').forEach(em =>
          o
            .lines(em)
            .forEach(b =>
              svg('path', { d: rough(o, b.x - u * 1.1, b.y + b.h * 0.06, b.x + b.w + u * 1.1, b.y + b.h * 0.93, 0.5), class: 'print' }, art),
            ),
        );
      if (type === 'agenda') {
        const li = o.$$('.agenda > li');
        li.forEach((q, i) => {
          const b = o.box(q),
            h = HUES[1 + (i % 4)],
            last = i === li.length - 1;
          q.dataset.hue = h;
          const x = o.tall ? 0 : u * [5, 8.6, 3][i % 3];
          sheet(o, art, x, b.y, W - x + u * 3, (last ? H + u * 2 : b.b) - b.y + u * 1.2, h, { turn: [-0.35, 0.4, -0.25][i % 3], staples: false });
          staple(o, art, x + u * 2, b.y + u * 1.5, -10);
          staple(o, art, W - u * 4, b.y + u * 1.6, 9);
        });
      }
      if (type === 'content')
        o.$$('.slide__body .list > li').forEach((q, i) => {
          const b = o.lines(q)[0],
            r = u * 2.6;
          rosette(
            o,
            art,
            o.box(q).x + r,
            b.y + b.h / 2,
            r,
            q.textContent
              .trim()
              .replace(/[^\p{L}]/gu, '')
              .slice(0, 3),
            8,
            { turn: i * 11, hole: 0.2 },
          );
          if (q.parentNode.tagName === 'OL') {
            const top = o.layer('art'),
              x = o.box(q).x + r,
              y = b.y + b.h / 2;
            svg('circle', { cx: f(x), cy: f(y), r: f(r * 0.6), class: 'ground' }, top);
            svg('text', { x: f(x), y: f(y + u * 0.78), 'text-anchor': 'middle', 'font-size': f(u * 2.2), class: 'print cut-type', text: i + 1 }, top);
          }
        });
      if (type === 'split' && !o.$('.split__side--win')) {
        // two sheets of their own colour
        const mid = o.box('.split__mid'),
          pair = HUES.filter(q => q !== mine);
        o.$$('.split__side').forEach((q, i) => {
          const b = o.box(q);
          q.dataset.hue = pair[i];
          sheet(o, art, b.x - u * 3, b.y - u * 3, b.w + u * 6, b.h + u * 5.6, pair[i], { turn: i ? 0.6 : -0.7 });
        });
        if (mid) {
          const g = o.layer('art');
          svg('circle', { cx: f(mid.cx), cy: f(mid.cy), r: f(u * 5.2), class: 'ground' }, g);
          rosette(o, g, mid.cx, mid.cy, u * 5, o.$('.split__mid').textContent, 14, { hole: 0.02 });
          svg('circle', { cx: f(mid.cx), cy: f(mid.cy), r: f(u * 3.6), class: 'print' }, g);
        }
      } else if (type === 'split') {
        const b = o.box('.split__side--win');
        o.$('.split__side--win').dataset.hue = mine;
        if (o.tall) {
          const y = b.y - u * 2.4;
          sheet(o, art, -u, y, W + u * 2, H - y + u * 2, mine, { fresh: true, staples: false });
        } else {
          const x = W / 2 + u * 0.5;
          sheet(o, art, x, u * 3.2, W / 2 - u * 4, H - u * 6.4, mine, { fresh: true, turn: 0.7 });
          const top = o.box(o.$('.split__side--win').firstElementChild).y - u * 1.6,
            R = Math.min(u * 12.5, (top - u * 5.4) / 2);
          if (R > u * 5)
            rosette(o, art, x + (W / 2 - u * 4) / 2, u * 5 + R, R, o.$('.split__side--win .split__title')?.textContent || title, 9, {
              cls: 'pale hue-' + mine,
              hole: 0.14,
            });
        }
      }
      if (type === 'cards')
        o.$$('.card').forEach((q, i) => {
          const b = o.box(q),
            h = HUES.filter(q => q !== mine)[i % 4],
            t = [-1.4, 1, -0.6, 1.3][i % 4],
            body = o.box(q.lastElementChild).b,
            Rc = Math.min(b.w * 0.5, (b.b - body - u * 1.2) / 0.84);
          q.dataset.hue = h;
          q.style.rotate = t + 'deg';
          sheet(o, art, b.x, b.y, b.w, b.h, h, { turn: t });
          const g = svg('g', { class: 'hue-' + h, transform: `rotate(${t} ${f(b.cx)} ${f(b.cy)})` }, art),
            id = 'card' + n + i;
          svg('rect', { x: f(b.x), y: f(b.y), width: f(b.w), height: f(b.h) }, svg('clipPath', { id }, g));
          rosette(
            o,
            svg('g', { 'clip-path': `url(#${id})` }, g),
            b.x + b.w * (o.tall ? 0.95 : 0.56),
            o.tall ? b.cy : b.b + Rc * 0.16,
            o.tall ? Math.min(b.h * 0.52, u * 10.4) : Rc,
            q.querySelector('.card__title').textContent,
            9,
            { turn: 4 },
          );
        });
      if (type === 'stats')
        o.$$('.stat').forEach(q => {
          const b = o.box(q),
            v = o.box(q.querySelector('.stat__value')),
            raw = q
              .querySelector('.stat__value')
              .firstChild.textContent.trim()
              .match(/^[^\d.,/]{0,2}(\d{1,2})[^\d.,/]{0,2}$/),
            k = raw ? Math.min(24, +raw[1]) : 12,
            R = u * (o.tall ? 7.4 : 10.4),
            cx = b.x + R,
            cy = v.cy;
          q.classList.toggle('is-solid', k < 3);
          rosette(o, art, cx, cy, R, q.querySelector('.stat__label').textContent, k, { hole: 0.6, turn: -90 });
        });
      if (type === 'diagram') {
        // fold, fold again, cut, open
        const q = o.$$('.flow__node'),
          last = q.length - 1;
        q.forEach((s, i) => {
          const b = o.box(s),
            R = u * (o.tall ? 4.2 : 7.4),
            cx = b.x + R,
            cy = b.y + R;
          if (i === last) return rosette(o, art, cx, cy, R, title, 10, { turn: 9 });
          const g = svg('g', { transform: `translate(${f(cx)} ${f(cy)})` }, art);
          if (i === 0) {
            svg('circle', { r: f(R), class: 'print' }, g);
            return;
          }
          const cut = i === last - 1,
            half = cut ? 18 : 90 / Math.pow(2, i - 1),
            y0 = cut ? R : half < 60 ? R * 0.72 : R * 0.5;
          const w = svg('g', { transform: `translate(0 ${f(y0)})` }, g);
          const S = cut ? 1.9 : half < 60 ? 1.45 : 1,
            pp = d => {
              const a = ((d - 90) * Math.PI) / 180;
              return `${f(Math.cos(a) * R * S)} ${f(Math.sin(a) * R * S)}`;
            };
          let holes = '';
          if (cut)
            only(title)
              .slice(0, 3)
              .forEach((c, j) => {
                holes += tidy(CUTS[c][1], -Math.PI / 2, R * S * [0.3, 0.52, 0.74][j], (R * S * [0.15, 0.17, 0.15][j]) / 700, 1, CUTS[c][0] / 2);
              });
          svg('path', { d: `M0 0L${pp(-half)}A${f(R * S)} ${f(R * S)} 0 0 1 ${pp(half)}Z${holes}`, class: 'print', 'fill-rule': 'evenodd' }, w);
          if (!cut) svg('path', { d: `M0 0L${pp(0)}`, class: 'crease', 'stroke-width': f(u * 0.22), 'stroke-dasharray': `${f(u)} ${f(u * 0.8)}` }, w);
        });
      }
      if (type === 'timeline' && !o.tall) {
        // a paper chain; the newest links have seen the least sun
        const it = o.$$('.timeline__item').map(q => o.box(q)),
          r = u * 4.1,
          w = u * 2.35,
          y0 = it[0].y + u * 4.4,
          step = r * 1.36,
          m = Math.ceil(W / step) + 2,
          P = Array.from({ length: m }, (_, i) => {
            const x = -r + i * step,
              k = (x / W - 0.5) * 2;
            return [x, y0 + u * 4.4 * (1 - k * k)];
          }),
          x1 = it[it.length - 1].x + u * 4,
          g = svg('g', { fill: 'none', 'stroke-width': f(w) }, art);
        const tone = x => f(Math.min(1, Math.max(0.3, 0.3 + (0.7 * x) / x1))),
          arc = (p, a0, a1) => {
            const q = a => `${f(p[0] + Math.cos(a) * r)} ${f(p[1] + Math.sin(a) * r)}`;
            return `M${q(a0)}A${f(r)} ${f(r)} 0 ${Math.abs(a1 - a0) > Math.PI ? 1 : 0} 1 ${q(a1)}`;
          },
          ring = (p, a0, a1) => {
            svg('path', { d: arc(p, a0, a1), class: 'gap', 'stroke-width': f(w + u * 0.5) }, g);
            svg('path', { d: arc(p, a0, a1), class: 'gap' }, g);
            svg('path', { d: arc(p, a0, a1), class: 'link hue-' + ['green', 'red', 'blue', 'purple'][p.k % 4], 'stroke-opacity': tone(p[0]) }, g);
          };
        P.forEach((p, i) => {
          p.k = i;
        });
        P.forEach((p, i) => {
          ring(p, 0, 3.1415);
          ring(p, 3.1415, 6.283);
          if (i) ring(P[i - 1], -1.25, -0.28);
        });
        it.forEach((b, i) => {
          const k = P.reduce((a, p) => (Math.abs(p[0] - b.x - u * 2) < Math.abs(a[0] - b.x - u * 2) ? p : a));
          svg(
            'path',
            {
              d: `M${f(k[0])} ${f(k[1] + r + w * 0.2)}V${f(o.lines(o.$$('.timeline__when')[i])[0].y - u * 0.8)}`,
              class: 'string',
              'stroke-width': f(u * 0.24),
            },
            art,
          );
        });
      }
      if (o.slide.matches('.is-full')) {
        const w = o.$$('.slide__kicker, .slide__title, .slide__lede').flatMap(q => o.lines(q));
        if (w.length) {
          const x = Math.min(...w.map(b => b.x)) - u * 3,
            y = Math.min(...w.map(b => b.y)) - u * 3;
          sheet(o, art, x, y, Math.max(...w.map(b => b.x + b.w)) + u * 3 - x, Math.max(...w.map(b => b.y + b.h)) + u * 2.4 - y, mine, { turn: -0.6 });
        }
      } else if (type === 'image') {
        const b = o.box('.media');
        svg('path', { d: rough(o, b.x - u * 5.6, b.y + u * 3, b.r - u * 5.6, b.b + u * 3), class: 'print' }, art);
        const t = o.layer('over');
        for (const [x, y, r] of [[b.cx, b.y, -3]])
          svg(
            'rect',
            {
              x: f(-u * 4.4),
              y: f(-u * 1.3),
              width: f(u * 8.8),
              height: f(u * 2.6),
              class: 'tape',
              transform: `translate(${f(x)} ${f(y)}) rotate(${r})`,
            },
            t,
          );
      }
      if (whole && type !== 'divider') sun(o, o.layer('art')); // the light falls on everything that is pinned up
      if (type === 'code' || type === 'table') {
        const b = o.box('.table, .code'),
          t = o.layer('over');
        for (const [x, y, r] of [
          [b.x + u * 1, b.y + u * 0.6, -38],
          [b.r - u * 1, b.y + u * 0.6, 41],
        ])
          svg(
            'rect',
            {
              x: f(-u * 3.2),
              y: f(-u * 1.15),
              width: f(u * 6.4),
              height: f(u * 2.3),
              class: 'tape',
              transform: `translate(${f(x)} ${f(y)}) rotate(${r})`,
            },
            t,
          );
      }
    },
  };
})();
