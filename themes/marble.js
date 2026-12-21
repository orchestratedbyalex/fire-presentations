/* Marbled Paper. Ink is dropped on a bath, combed, and lifted off on a sheet: no two sheets are ever alike.
   Here the letters of the deck's title are the drops, so every deck gets a paper of its own, and the comb is
   pulled a little further on every slide. By the last slide the sheet is finished. */
(() => {
  const { svg, f, slides, root, reduced } = FP;
  const hex = h => [16, 8, 0].map(s => ((h >> s) & 255) / 255);
  const INKS = {
    sheet: [0xf4efe5, 0x15335f, 0xab2a1e, 0xe3a324, 0x1c4c3d, 0xa7c8d6, 0x17171b, 0xe9ab95],
    deep: [0x17171b, 0x15335f, 0xab2a1e, 0x9a5b0c, 0x1c4c3d, 0x2f6d8c, 0x17171b, 0xc2452f],
  };
  const LEATHER = ['#1b2b3f', '#7e1f19', '#1c4033', '#4a3520', '#33363c'];

  /* ---------- The recipe: a list of drops, then a list of pulls ---------- */
  const letters = text => [...text.toLowerCase()].filter(c => /[\p{L}\p{N}]/u.test(c));
  function drops(text, w = 100, h = 56.25, scale = 1) {
    const L = letters(text),
      area = (w * h) / 5625,
      n = Math.round(200 * Math.min(1.25, Math.max(0.35, area))),
      out = [],
      order = [6, 1, 2, 5, 3, 1, 4, 0, 2, 5, 7, 0];
    for (let i = 0; i < n; i++) {
      const c = L[i % L.length] || 'a',
        r = FP.rng(FP.hash(c + i + text)),
        k = i / n,
        big = k < 0.26 ? 9.4 : k < 0.56 ? 6 : k < 0.8 ? 3.2 : 1.25,
        q = big * (0.72 + 0.56 * r()) * scale;
      out.push([
        0,
        -8 * scale + r() * (w + 16 * scale),
        -8 * scale + r() * (h + 16 * scale),
        q,
        k > 0.8 ? [0, 0, 6, 5, 0, 3][i % 6] : order[(i + c.codePointAt(0)) % order.length],
        0,
        0,
        0,
      ]);
    }
    return out;
  }
  const comb = (a, s, z, u, alt = 1, ph = 0) => [1, (a * Math.PI) / 180, s, z, u, ph, alt, 0],
    wave = (a, len, z, ph = 0) => [2, (a * Math.PI) / 180, (2 * Math.PI) / len, z, ph, 0, 0, 0],
    curl = (x, y, r, t) => [3, x, y, r, t, 0, 0, 0];
  const PULLS = [
    comb(90, 17, 9, 6),
    comb(0, 13, 8, 5, 1, 4),
    comb(90, 8.5, 6.5, 3.4, 1, 2),
    comb(0, 6.4, 6, 2.6),
    comb(90, 1.9, 4.6, 0.8, 0),
    wave(0, 25, 1.9),
    comb(0, 11, 4.4, 3.4, 1, 3),
    wave(90, 34, 2.4, 1),
  ];
  /* amount: how many pulls have been made, 0 to PULLS.length, fractions included */
  const pulled = (list, amount) =>
    list.flatMap((p, i) => {
      const k = Math.max(0, Math.min(1, amount - i));
      if (!k) return [];
      const q = [...p];
      q[3] *= k;
      return [q];
    });
  const TITLE = slides[0].querySelector('h1, h2, .slide__display')?.textContent || document.title;
  const BATH = drops(TITLE);
  const sheet = (amount, land = 1) => {
    const n = BATH.length * land,
      out = BATH.slice(0, Math.ceil(n)).map(d => [...d]);
    if (land < 1 && out.length) {
      const l = out[out.length - 1],
        k = n - Math.floor(n) || 1;
      l[3] *= Math.sqrt(k);
    }
    return [...out, ...pulled(PULLS, amount)];
  };

  /* ---------- The bath ---------- */
  const VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D ops; uniform int count, aa; uniform vec2 res; uniform vec4 win; uniform vec3 pal[8]; out vec4 o;
float h(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
vec3 look(vec2 p){
  for (int i = count - 1; i >= 0; i--) {
    vec4 a = texelFetch(ops, ivec2(i & 127, (i >> 7) * 2), 0), b = texelFetch(ops, ivec2(i & 127, (i >> 7) * 2 + 1), 0);
    if (a.x < .5) { vec2 d = p - a.yz; float q = dot(d, d), r = a.w * a.w; if (q < r) return pal[int(b.x + .5)] * (1. - .07 * smoothstep(.55, 1., q / r)); p = a.yz + d * sqrt(1. - r / q); }
    else if (a.x < 1.5) { vec2 m = vec2(cos(a.y), sin(a.y)); float s = a.z, k = dot(p, vec2(-m.y, m.x)) + b.y, z;
      if (b.z > .5) { float g = mod(k, 2. * s); z = exp(-min(g, 2. * s - g) / b.x) - exp(-abs(g - s) / b.x); } else { float g = mod(k, s); z = exp(-min(g, s - g) / b.x); }
      p -= m * a.w * z; }
    else if (a.x < 2.5) { vec2 m = vec2(cos(a.y), sin(a.y)); p -= m * a.w * sin(dot(p, vec2(-m.y, m.x)) * a.z + b.x); }
    else if (a.x < 3.5) { vec2 d = p - a.yz; float l = length(d) / a.w, t = -b.x * exp(-l * l * 1.5), c = cos(t), s = sin(t); p = a.yz + vec2(c * d.x - s * d.y, s * d.x + c * d.y); }
    else { p.y -= a.w * exp(-abs(p.x - a.y) / b.x) * step(.0, a.w * a.w); }
  }
  return pal[0];
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y); vec3 c = vec3(0.);
  for (int j = 0; j < aa; j++) for (int i = 0; i < aa; i++) { vec2 s = px + (vec2(i, j) + .5) / float(aa) - .5; c += look(win.xy + s / res * win.zw); }
  c /= float(aa * aa); c *= 1. + (h(floor(px)) - .5) * .045; o = vec4(c, 1.);
}`;
  let live = false,
    screen,
    raf = 0,
    now = { amount: 0, land: 0 },
    goal = null,
    lab,
    t0 = 0,
    from = null;
  function tank(c) {
    const g = c.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!g) return null;
    const sh = (t, src) => {
        const s = g.createShader(t);
        g.shaderSource(s, src);
        g.compileShader(s);
        if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(s));
        return s;
      },
      p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, VS));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, FS));
    g.linkProgram(p);
    g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const l = g.getAttribLocation(p, 'a');
    g.enableVertexAttribArray(l);
    g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    g.bindTexture(g.TEXTURE_2D, g.createTexture());
    for (const [k, v] of [
      [g.TEXTURE_MIN_FILTER, g.NEAREST],
      [g.TEXTURE_MAG_FILTER, g.NEAREST],
      [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE],
      [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE],
    ])
      g.texParameteri(g.TEXTURE_2D, k, v);
    const loc = {};
    const at = n => (loc[n] ??= g.getUniformLocation(p, n));
    return {
      c,
      g,
      pour(w, h, ops, win, inks = 'sheet', aa = 2) {
        if (c.width !== w || c.height !== h) {
          c.width = w;
          c.height = h;
        }
        g.viewport(0, 0, w, h);
        const rows = Math.ceil(ops.length / 128) * 2 || 2,
          data = new Float32Array(128 * rows * 4);
        ops.forEach((o, i) => {
          const y = (i >> 7) * 2,
            x = i & 127;
          data.set(o.slice(0, 4), (y * 128 + x) * 4);
          data.set(o.slice(4, 8), ((y + 1) * 128 + x) * 4);
        });
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, 128, rows, 0, g.RGBA, g.FLOAT, data);
        g.uniform1i(at('count'), ops.length);
        g.uniform1i(at('aa'), aa);
        g.uniform2f(at('res'), w, h);
        g.uniform4f(at('win'), ...win);
        g.uniform3fv(at('pal'), INKS[inks].flatMap(hex));
        g.drawArrays(g.TRIANGLES, 0, 3);
      },
    };
  }
  /* The same bath without a graphics chip: slower and softer, but the same paper. */
  const basin = () => {
    const c = document.createElement('canvas'),
      g = c.getContext('2d');
    return {
      c,
      pour(w, h, ops, win, inks = 'sheet') {
        const s = Math.min(1, 420 / w);
        c.width = Math.max(1, Math.round(w * s));
        c.height = Math.max(1, Math.round(h * s));
        const im = g.createImageData(c.width, c.height),
          pal = INKS[inks].map(v => hex(v).map(q => q * 255));
        for (let j = 0, q = 0; j < c.height; j++)
          for (let i = 0; i < c.width; i++, q += 4) {
            let x = win[0] + ((i + 0.5) / c.width) * win[2],
              y = win[1] + ((j + 0.5) / c.height) * win[3],
              col = pal[0];
            for (let n = ops.length - 1; n >= 0; n--) {
              const o = ops[n];
              if (o[0] === 0) {
                const dx = x - o[1],
                  dy = y - o[2],
                  d = dx * dx + dy * dy,
                  r = o[3] * o[3];
                if (d < r) {
                  col = pal[o[4]];
                  break;
                }
                const k = Math.sqrt(1 - r / d);
                x = o[1] + dx * k;
                y = o[2] + dy * k;
              } else if (o[0] === 1) {
                const m = Math.cos(o[1]),
                  v = Math.sin(o[1]),
                  s2 = o[2],
                  k = -v * x + m * y + o[5];
                let z;
                if (o[6]) {
                  const e = ((k % (2 * s2)) + 2 * s2) % (2 * s2);
                  z = Math.exp(-Math.min(e, 2 * s2 - e) / o[4]) - Math.exp(-Math.abs(e - s2) / o[4]);
                } else {
                  const e = ((k % s2) + s2) % s2;
                  z = Math.exp(-Math.min(e, s2 - e) / o[4]);
                }
                x -= m * o[3] * z;
                y -= v * o[3] * z;
              } else if (o[0] === 2) {
                const m = Math.cos(o[1]),
                  v = Math.sin(o[1]),
                  z = o[3] * Math.sin((-v * x + m * y) * o[2] + o[4]);
                x -= m * z;
                y -= v * z;
              } else if (o[0] === 4) y -= o[3] * Math.exp(-Math.abs(x - o[1]) / o[4]);
            }
            im.data[q] = col[0];
            im.data[q + 1] = col[1];
            im.data[q + 2] = col[2];
            im.data[q + 3] = 255;
          }
        g.putImageData(im, 0, 0);
      },
    };
  };

  const Q = () => Math.min(devicePixelRatio || 1, 2);
  /* The part of the sheet you can see. On a tall screen it is the same sheet turned on its side. */
  const view = (w, h) => (w / h > 1 ? [0, 0, 100, (100 * h) / w] : [0, 0, ((56.25 * w) / h) * 1.6, 56.25 * 1.6]);
  function paint(fine) {
    if (!live || !lab) return;
    const q = fine ? Q() : Math.min(1.25, Q()),
      w = innerWidth,
      h = innerHeight;
    screen.pour(Math.round(w * q), Math.round(h * q), sheet(now.amount, now.land), view(w, h), 'sheet', fine ? 2 : 1);
  }
  function frame(t) {
    raf = 0;
    if (!live || !goal) return;
    const k = Math.min(1, (t - t0) / goal.time),
      e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    now = { amount: from.amount + (goal.amount - from.amount) * e, land: from.land + (goal.land - from.land) * (goal.land === from.land ? 1 : k) };
    if (k < 1) {
      if (!root.classList.contains('is-overview')) paint(false);
      raf = requestAnimationFrame(frame);
    } else {
      goal = null;
      paint(true);
    }
  }
  const amountAt = n => (slides.length > 1 ? (n / (slides.length - 1)) * PULLS.length : 0);
  function go(n, still) {
    const amount = amountAt(n);
    if (still || reduced.matches) {
      cancelAnimationFrame(raf);
      raf = 0;
      goal = null;
      now = { amount, land: 1 };
      paint(true);
      return;
    }
    if (now.amount === amount && now.land === 1 && !goal) return;
    from = { ...now };
    goal = { amount, land: 1, time: now.land < 1 && n === 0 ? 3200 : 1500 };
    if (n) from.land = 1;
    t0 = performance.now();
    if (!raf) raf = requestAnimationFrame(frame);
  }
  const onSize = () => paint(true);

  /* A cutting from any recipe, as a picture of its own. */
  const cutting = (w, h, ops, win, inks) => {
    const c = document.createElement('canvas'),
      print = root.classList.contains('is-print'),
      q = print ? 2 : Math.min(Q(), 1.5);
    lab.pour(Math.max(2, Math.round(w * q)), Math.max(2, Math.round(h * q)), ops, win, inks, print ? 1 : 2);
    c.width = lab.c.width;
    c.height = lab.c.height;
    c.getContext('2d').drawImage(lab.c, 0, 0);
    return c;
  };
  const put = (o, x, y, w, h, ops, win, { inks, cls = '', back = true } = {}) => {
    const c = cutting(w, h, ops, win, inks);
    c.className = 'art-node cut ' + cls;
    c.style.cssText = `left:${f(x)}px;top:${f(y)}px;width:${f(w)}px;height:${f(h)}px`;
    o.slide[back ? 'prepend' : 'append'](c);
    return c;
  };

  FP.themes.marble = {
    mount() {
      live = true;
      const c = document.createElement('canvas');
      c.className = 'bath';
      screen = tank(c) || basin();
      screen.c.className = 'bath';
      document.body.prepend(screen.c);
      lab = tank(document.createElement('canvas')) || basin();
      now = { amount: 0, land: reduced.matches ? 1 : 0 };
      addEventListener('resize', onSize);
      document.querySelectorAll('.agenda').forEach(list => {
        const li = [...list.children],
          mins = li.map(q => parseFloat(q.querySelector('.agenda__note')?.textContent) || 0),
          timed = mins.every(Boolean);
        li.forEach((q, i) => q.style.setProperty('--mins', timed ? mins[i] : 1));
      });
    },
    unmount() {
      live = false;
      cancelAnimationFrame(raf);
      raf = 0;
      goal = null;
      removeEventListener('resize', onSize);
      screen.c.remove();
      for (const t of [screen, lab]) t.g?.getExtension('WEBGL_lose_context')?.loseContext();
      screen = lab = null;
      slides.forEach(s => {
        ['--still', '--hide', '--split-x', '--split-y'].forEach(p => s.style.removeProperty(p));
        s.querySelectorAll('.stat__value').forEach(n => {
          n.style.backgroundImage = '';
        });
      });
    },
    tidy(slide) {
      slide.querySelectorAll('.agenda > li').forEach(book => {
        book.style.padding = '';
      });
    },
    enter(o) {
      go(o.n);
    },
    still(n, w = innerWidth, h = innerHeight, size = 420) {
      if (!/hero|divider|statement|quote|code|content|table|image/.test(slides[n].className)) return;
      const c = document.createElement('canvas');
      lab.pour(size, Math.round((h * size) / w), sheet(amountAt(n)), view(w, h), 'sheet', 2);
      c.width = lab.c.width;
      c.height = lab.c.height;
      c.getContext('2d').drawImage(lab.c, 0, 0);
      slides[n].style.setProperty('--still', `url(${c.toDataURL('image/jpeg', 0.85)})`);
    },
    draw(o) {
      const { u, W, H, type, n } = o,
        art = o.layer('art'),
        part = Math.max(1, o.part),
        hide = LEATHER[(part - 1) % LEATHER.length];
      o.slide.style.setProperty('--hide', hide);
      if (type === 'code' || type === 'image') {
        const h = o.box('.slide__head'),
          m = o.box('.code, .media');
        if (h && m) {
          o.slide.style.setProperty('--split-y', f((h.b + m.y) / 2) + 'px');
          o.slide.style.setProperty('--split-x', f(m.x < h.x ? (m.r + h.x) / 2 : (h.r + m.x) / 2) + 'px');
        }
      }
      if (o.slide.classList.contains('is-current')) go(n, reduced.matches || root.classList.contains('is-print') || now.land === 1);
      o.slide.style.removeProperty('--still');
      if (root.classList.contains('is-print')) this.still(n, W, H, 1600);

      const label = sel => {
        // a paper label with a ruled edge around the words
        const words = o.$$(sel),
          t = words.map(q => o.box(q)),
          wide = words.flatMap(q => o.lines(q));
        if (!t.length) return;
        const x = Math.min(...t.map(b => b.x)),
          y = Math.min(...t.map(b => b.y)),
          r = Math.max(...wide.map(b => b.x + b.w)),
          b = Math.max(...t.map(q => q.b)),
          px = u * 3.4,
          py = u * 2.8;
        svg('rect', { x: f(x - px), y: f(y - py), width: f(r - x + px * 2), height: f(b - y + py * 2), class: 'slip' }, art);
        svg(
          'rect',
          {
            x: f(x - px + u * 0.8),
            y: f(y - py + u * 0.8),
            width: f(r - x + px * 2 - u * 1.6),
            height: f(b - y + py * 2 - u * 1.6),
            class: 'rule',
            'stroke-width': f(u * 0.14),
          },
          art,
        );
      };
      if (type === 'image' && o.slide.matches('.is-full')) {
        label('.slide__kicker, .slide__title, .slide__lede');
        return;
      }
      if (type === 'hero' || type === 'divider') {
        // a book in half binding: leather back and corners, marbled sides, a paper label
        const s = u * (o.tall ? 6 : 10.5),
          c = u * (o.tall ? 8 : 11);
        svg('rect', { x: 0, y: 0, width: f(s), height: f(H), class: 'hide' }, art);
        svg('path', { d: `M${f(W)} 0V${f(c)}L${f(W - c)} 0ZM${f(W)} ${f(H)}V${f(H - c)}L${f(W - c)} ${f(H)}Z`, class: 'hide' }, art);
        for (const y of [0.14, 0.38, 0.62, 0.86]) svg('rect', { x: 0, y: f(H * y - u * 0.55), width: f(s), height: f(u * 1.1), class: 'band' }, art);
        svg('path', { d: `M${f(s)} 0V${f(H)}`, class: 'joint', 'stroke-width': f(u * 0.3) }, art);
        if (type === 'divider') {
          const q = s * 0.72,
            y = H * 0.26;
          svg('rect', { x: f((s - q) / 2), y: f(y - q / 2), width: f(q), height: f(q), class: 'slip' }, art);
          svg(
            'text',
            {
              x: f(s / 2),
              y: f(y + q * 0.29),
              'text-anchor': 'middle',
              'font-size': f(q * 0.92),
              class: 'volume',
              text: o.slide.dataset.index || part,
            },
            art,
          );
        }
        label('.slide__display, .slide__lede, .slide__kicker, .slide__meta span');
      }
      if (type === 'statement' || type === 'quote')
        o.$$('.statement, .quote p, .quote__by').forEach(q => {
          const small = q.matches('.quote__by');
          o.lines(q).forEach(b => {
            const m = u * (small ? 0.9 : 1.7),
              j = (o.rnd() - 0.5) * u * 0.9;
            svg(
              'rect',
              {
                x: f(b.x - m - Math.abs(j)),
                y: f(b.y + b.h * (small ? -0.12 : 0.035)),
                width: f(b.w + m * 2 + Math.abs(j) * 1.6),
                height: f(b.h * (small ? 1.24 : 0.93)),
                class: 'slip',
                transform: `rotate(${f((o.rnd() - 0.5) * 0.5)} ${f(b.x)} ${f(b.y)})`,
              },
              art,
            );
          });
        });
      if (type === 'agenda') {
        // a pile of books, each as thick as its part of the talk is long
        const li = o.$$('.agenda > li');
        const lie = (b, i) => {
          const z = o.tall ? 0.3 : 1,
            x = b.x + [0, 3.4, 1.2, 4, 0.6][i % 5] * u * z;
          return [x, b.w - [1, 6, 0, 8, 3][i % 5] * u * z - (x - b.x)];
        };
        li.forEach((q, i) => {
          const b = o.box(q),
            [x, w] = lie(b, i);
          q.style.paddingLeft = f(x - b.x + u * (o.tall ? 3.8 : 15)) + 'px';
          q.style.paddingRight = f(b.r - x - w + u * (o.tall ? 3.8 : 5.3)) + 'px';
        });
        li.forEach((q, i) => {
          const b = o.box(q),
            [x, w] = lie(b, i),
            g = svg('g', {}, art);
          svg(
            'rect',
            { x: f(x), y: f(b.y + u * 0.12), width: f(w), height: f(b.h - u * 0.24), rx: f(u * 0.7), fill: LEATHER[i % LEATHER.length] },
            g,
          );
          for (const k of o.tall ? [1.7, w / u - 1.7] : [4.2, 11.4, w / u - 11.4, w / u - 4.2])
            svg('rect', { x: f(x + k * u - u * 0.5), y: f(b.y + u * 0.12), width: f(u), height: f(b.h - u * 0.24), class: 'band' }, g);
          if (!o.tall)
            svg(
              'text',
              {
                x: f(x + u * 7.8),
                y: f(b.cy + Math.min(u * 1.3, b.h * 0.19)),
                'text-anchor': 'middle',
                'font-size': f(Math.min(u * 3.8, b.h * 0.56)),
                class: 'stamp',
                text: i + 1,
              },
              g,
            );
        });
      }
      if (type === 'content')
        o.$$('.slide__body .list > li').forEach((li, i) => {
          const b = o.lines(li)[0],
            r = u * 2.1,
            x = o.box(li).x,
            y = b.y + b.h / 2,
            c = put(o, x, y - r, r * 2, r * 2, sheet(1 + i * 0.8), [6 + i * 17, 6 + i * 7, 15, 15]);
          c.style.borderRadius = '50%';
          if (li.parentNode.tagName === 'OL') {
            const over = o.layer('over');
            svg('circle', { cx: f(x + r), cy: f(y), r: f(r * 0.66), class: 'slip' }, over);
            svg('text', { x: f(x + r), y: f(y + u * 0.74), 'text-anchor': 'middle', 'font-size': f(u * 2.1), class: 'pearl', text: i + 1 }, over);
          }
        });
      if (type === 'split')
        o.$$('.split__side').forEach((s, i) => {
          const b = o.box(s),
            h = parseFloat(getComputedStyle(s).paddingTop) - u * 1.8;
          put(o, b.x, b.y, b.w, h, i ? sheet(5) : sheet(0), [i ? 6 : 40, i ? 6 : 14, 56, (56 * h) / b.w]);
        });
      if (type === 'diagram') {
        const q = o.$$('.flow__node'),
          y = o.box('.flow').y;
        q.forEach((s, i) => {
          const b = o.box(s),
            k = q.length > 1 ? (i / (q.length - 1)) * 5 : 0;
          if (o.tall) put(o, b.x, b.y, u * 9, b.h - u * 0.8, sheet(k), [8 + i * 6, 6 + i * 6, 22, (22 * (b.h - u * 0.8)) / (u * 9)]);
          else {
            const x0 = i ? b.x - u * 0.35 : 0,
              x1 = i === q.length - 1 ? W : b.r - u * 0.35;
            put(o, x0, y, x1 - x0 - (i < q.length - 1 ? u * 0.5 : 0), u * 20, sheet(k), [8 + i * 6, 6, (40 * (x1 - x0)) / (u * 20), 40]);
          }
        });
      }
      if (type === 'cards')
        o.$$('.card').forEach((s, i) => {
          const b = o.box(s),
            text = s.querySelector('.card__title').textContent,
            k = [2.6, 4, 5][i % 3],
            sc = 1,
            sp = u * (o.tall ? 3 : 3.4),
            h2 = LEATHER[i % LEATHER.length],
            w2 = b.w / u,
            hh = b.h / u,
            c = put(
              o,
              b.x,
              b.y,
              b.w,
              b.h,
              [
                ...drops(text, w2 * 2, hh * 2, sc),
                ...pulled(
                  i % 3 === 1
                    ? [
                        PULLS[0],
                        PULLS[1],
                        PULLS[2],
                        ...[0, 1, 2, 3].map(m => curl(m % 2 ? w2 * 1.5 : w2 * 0.5, hh * (0.35 + m * 0.42), 11, m % 2 ? -2.6 : 2.6)),
                      ]
                    : PULLS,
                  i % 3 === 1 ? 7 : k,
                ),
              ],
              [0, 0, w2 * 2, hh * 2],
            );
          c.classList.add('board');
          svg('rect', { x: f(b.x), y: f(b.y), width: f(sp), height: f(b.h), fill: h2 }, art);
          const t = u * 5.4;
          svg('path', { d: `M${f(b.r)} ${f(b.y)}v${f(t)}l${f(-t)} ${f(-t)}ZM${f(b.r)} ${f(b.b)}v${f(-t)}l${f(-t)} ${f(t)}Z`, fill: h2 }, art);
          const a = [...s.children].map(q => o.box(q)),
            m = u * (o.$$('.card').length > 3 && !o.tall ? 1.3 : 1.7),
            lx = a[0].x - m,
            ly = a[0].y - m,
            lb = Math.max(...a.map(q => q.b)) + m;
          svg('rect', { x: f(lx), y: f(ly), width: f(a[0].w + m * 2), height: f(lb - ly), class: 'slip' }, art);
        });
      if (type === 'timeline') {
        const it = o.$$('.timeline__item').map(q => o.box(q));
        if (!o.tall) {
          const y = it[0].y - u * 1.4,
            h = u * 15.4,
            sc = (100 / (W / u)) * 1;
          const pulls = it.map(b => [4, ((b.x + u * 1.4) / u) * sc, 0, 13.5, 0.95, 0, 0, 0]);
          put(o, 0, y, W, h, [...sheet(0), ...pulls], [0, 20, 100 * sc, (h / u) * sc]);
          it.forEach(b =>
            svg(
              'path',
              {
                d: `M${f(b.x + u * 1.4)} ${f(y - u * 1.6)}V${f(y + h - u * 0.8)}`,
                stroke: '#14202b',
                'stroke-width': f(u * 0.3),
                'stroke-linecap': 'round',
              },
              (o.pin ||= o.layer('over')),
            ),
          );
        }
      }
      if (type === 'stats') {
        const v = o.$$('.stat__value');
        v.forEach((s, i) => {
          const b = o.box(s),
            c = cutting(b.w, b.h, sheet(2.2 + i * 0.9), [10 + i * 14, 6 + i * 4, (b.w / u) * 1.35, (b.h / u) * 1.35], 'deep'),
            print = root.classList.contains('is-print'),
            pic = c.toDataURL('image/jpeg', 0.9);
          if (!print) {
            s.style.backgroundImage = `url(${pic})`;
            return;
          }
          s.style.backgroundImage = 'none'; // on paper, clipping a picture to text leaves hairlines, so the figure is drawn filled with it
          const t = s.firstChild,
            r = document.createRange(),
            m = document.createElement('i'),
            id = 'fig' + n + '-' + i;
          r.selectNodeContents(t);
          m.style.cssText = 'display:inline-block;width:0;height:0';
          s.prepend(m);
          const base = o.box(m).b;
          m.remove();
          svg(
            'image',
            { href: pic, width: f(b.w), height: f(b.h), preserveAspectRatio: 'none' },
            svg('pattern', { id, patternUnits: 'userSpaceOnUse', x: f(b.x), y: f(b.y), width: f(b.w), height: f(b.h) }, svg('defs', {}, art)),
          );
          svg(
            'text',
            {
              x: f(r.getBoundingClientRect().left - o.slide.getBoundingClientRect().left),
              y: f(base),
              class: 'fig',
              'font-size': getComputedStyle(s).fontSize,
              fill: `url(#${id})`,
              text: t.textContent.trim(),
            },
            art,
          );
        });
      }
      if (!['hero', 'divider', 'statement', 'quote'].includes(type)) {
        // the leaves still to be turned
        const left = o.total - 1 - n,
          step = Math.min(o.ub * 0.34, (o.ub * 5) / o.total);
        let d = '';
        for (let i = 0; i <= left; i++) d += `M${f(W - step * (i + 0.5))} 0V${f(H)}`;
        svg('rect', { x: f(W - step * (left + 1)), y: 0, width: f(step * (left + 1)), height: f(H), fill: '#fff' }, art);
        svg('path', { d, class: 'leaves', 'stroke-width': f(Math.max(0.7, step * 0.22)) }, art);
      }
    },
  };
})();
