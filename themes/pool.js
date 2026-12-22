/* Deep End. The whole talk is one swimming pool seen from above: it starts in the shallow end at 0.9 m and
   finishes in the deep end at 3.8 m. The water is computed, not a picture: one set of waves bends the tiles
   and focuses the light, the way it happens in a real pool. */
(() => {
  const { svg, f, deck, slides, root, reduced } = FP;
  const N = 12;
  const STOPS = [
    [0, 0xc3f0ea],
    [0.18, 0xa5e6e6],
    [0.37, 0x86d8e2],
    [0.375, 0x0d6f9f],
    [0.6, 0x0a578b],
    [0.8, 0x084377],
    [1, 0x062f5e],
  ];
  const water = t => {
    let i = 1;
    while (i < STOPS.length - 1 && t > STOPS[i][0]) i++;
    const [a, ca] = STOPS[i - 1],
      [b, cb] = STOPS[i],
      k = Math.max(0, Math.min(1, (t - a) / (b - a || 1)));
    return [16, 8, 0].map(s => (((ca >> s) & 255) * (1 - k) + ((cb >> s) & 255) * k) / 255);
  };
  const css = c => `rgb(${c.map(v => Math.round(v * 255)).join(' ')})`;
  const isDeep = t => t > 0.372;

  /* ---------- The water ---------- */
  const VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `#version 300 es
precision highp float;
uniform vec2 res; uniform float time, P, scroll, stir, cut, strength, zoom; uniform vec3 c0, c1; uniform vec4 wv[${N}]; uniform sampler2D decal; uniform float left;
out vec4 o;
float h(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
void waves(vec2 p, float t, out vec2 g, out vec3 H){ g = vec2(0.); H = vec3(0.);
  for (int i = 0; i < ${N}; i++) { vec4 w = wv[i]; float ph = dot(w.xy, p) + w.z * t, s = sin(ph), c = cos(ph), k2 = dot(w.xy, w.xy); g += w.w * c * w.xy / k2; H -= w.w * s * vec3(w.x * w.x, w.x * w.y, w.y * w.y) / k2; } }
float light(vec2 p, float t, float D){ vec2 g; vec3 H; waves(p, t, g, H); float d = (1. + D * H.x) * (1. + D * H.z) - D * D * H.y * H.y; return 1. / (abs(d) + .16); }
void main(){
  vec2 px = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) / zoom, w = vec2(px.x, px.y + scroll);
  vec2 g; vec3 H; waves(w, time, g, H);
  vec2 q = w + g * (.055 + .62 * stir);
  vec2 cell = floor((q - vec2(left, 0.)) / P), in_ = fract((q - vec2(left, 0.)) / P);
  float edge = min(min(in_.x, 1. - in_.x), min(in_.y, 1. - in_.y)) * P;
  float grout = 1. - smoothstep(.35, 1.25, edge);
  vec3 base = mix(c0, c1, smoothstep(cut - 6., cut + 6., px.y));
  float lum = dot(base, vec3(.3, .6, .1));
  vec4 d = texture(decal, (q - vec2(0., scroll)) * zoom / res);
  vec3 col = base * (1. - d.a) + d.rgb;
  lum = dot(col, vec3(.3, .6, .1));
  float solid = smoothstep(.96, 1., d.a);
  col *= 1. + (h(cell) - .5) * (.075 + .10 * (1. - lum)) * (1. - solid);
  col = mix(col, col * (lum > .5 ? .90 : 1.22), grout * .8 * (1. - solid));
  float a = light(w, time, 1.02), b = light(w * 1.31 + 400., time * 1.13 + 7., .86);
  float ca = pow(clamp(min(a, b * 1.5) * .46, 0., 2.2), 1.55);
  float dark = dot(col, vec3(.3, .6, .1));
  ca = min(ca, 2.1);
  col += (ca - .30) * strength * mix(vec3(.10, .16, .17), vec3(.145, .145, .11), dark) * (1. - .62 * solid);
  o = vec4(col, 1.);
}`;
  let gl,
    canvas,
    prog,
    U,
    tex,
    decal,
    pen,
    raf = 0,
    stir = 0,
    last = 0,
    clock = 0,
    P = 12,
    ub = 14,
    Q = 1,
    dirty = true,
    words = [],
    live = false;

  function setup() {
    canvas = document.createElement('canvas');
    canvas.className = 'water';
    document.body.prepend(canvas);
    gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) {
      canvas.remove();
      canvas = null;
      return false;
    }
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      return s;
    };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    U = name => gl.getUniformLocation(prog, name);
    tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    decal = document.createElement('canvas');
    pen = decal.getContext('2d');
    return true;
  }
  function size(q) {
    const print = root.classList.contains('is-print');
    ub = print ? 16 : FP.tall() ? Math.min(innerWidth * 0.0235, innerHeight * 0.013) : Math.min(innerWidth / 100, (innerHeight * 1.7778) / 100);
    P = Math.max(6, Math.round(ub * 0.86));
    root.style.setProperty('--m', P + 'px');
    if (print) return;
    if (!gl) return;
    Q = typeof q === 'number' ? q : Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = decal.width = Math.round(innerWidth * Q);
    canvas.height = decal.height = Math.round(innerHeight * Q);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const rnd = FP.rng(4),
      w = [];
    for (let i = 0; i < N; i++) {
      const L = ub * (7.5 + 17 * Math.pow(rnd(), 1.6)),
        a = rnd() * Math.PI * 2,
        k = (Math.PI * 2) / L;
      w.push(Math.cos(a) * k, Math.sin(a) * k, (0.55 + 0.5 * rnd()) * Math.sqrt((ub * 9) / L) * (rnd() < 0.5 ? -1 : 1), 0.3 + 0.16 * rnd());
    }
    // slopes are stored so that "strength 1" focuses the light on the floor
    gl.uniform4fv(U('wv'), new Float32Array(w));
    gl.uniform1f(U('P'), P);
    gl.uniform1f(U('zoom'), Q);
    gl.uniform2f(U('res'), canvas.width, canvas.height);
    gl.uniform1f(U('left'), edgeWidth());
    dirty = true;
  }
  const edgeWidth = () => Math.round((FP.tall() ? 5 : 8.4) * ub);

  /* Headings are part of the floor: they are laid in the tiles and move with the water. */
  function collect() {
    words = [];
    const st = deck.scrollTop;
    for (const s of slides) {
      const deep = isDeep(slides.indexOf(s) / (slides.length - 1));
      for (const node of s.querySelectorAll('[data-wet]')) {
        const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) {
          const text = walk.currentNode,
            cs = getComputedStyle(text.parentElement),
            fs = parseFloat(cs.fontSize);
          for (const m of text.data.matchAll(/\S+/g)) {
            const r = document.createRange();
            r.setStart(text, m.index);
            r.setEnd(text, m.index + m[0].length);
            const b = r.getClientRects()[0];
            if (!b) continue;
            const mod = fs * 0.07,
              y0 = b.top + st + fs * 0.94,
              x0 = b.left,
              L = edgeWidth();
            words.push({
              s: m[0].toUpperCase(),
              x: L + Math.round((x0 - L) / mod) * mod - mod / 2,
              y: Math.round(y0 / mod) * mod,
              fs,
              c: cs.getPropertyValue('--tile').trim() || (deep ? '#ffffff' : '#07284a'),
            });
          }
        }
      }
    }
    dirty = true;
  }
  function paintFloor(st) {
    const W = innerWidth,
      H = innerHeight;
    pen.setTransform(Q, 0, 0, Q, 0, 0);
    pen.clearRect(0, 0, W, H);
    for (const s of slides) {
      const top = s.offsetTop - st;
      if (top > H || top + s.offsetHeight < 0) continue;
      const t = slides.indexOf(s) / (slides.length - 1),
        split = s.querySelector('.split__side--win');
      if (split) {
        const r = split.getBoundingClientRect();
        pen.fillStyle = 'rgba(8,76,128,.93)';
        if (FP.tall()) pen.fillRect(edgeWidth(), r.top - ub * 1.6, W, H);
        else pen.fillRect(snapX(edgeWidth() + (W - edgeWidth()) / 2), top, W, s.offsetHeight);
      }
      pen.fillStyle = isDeep(t) ? 'rgba(4,24,56,.62)' : 'rgba(7,40,74,.80)'; // the lane line
      if (!FP.tall()) pen.fillRect(snapX(W - P * 6), top, P * 3, s.offsetHeight + 1);
    }
    pen.textBaseline = 'alphabetic';
    for (const w of words) {
      const y = w.y - st;
      if (y < -w.fs || y > H + w.fs) continue;
      pen.font = `400 ${w.fs}px "Lido Tile"`;
      pen.fillStyle = w.c;
      pen.fillText(w.s, w.x, y);
      const mod = w.fs * 0.07,
        wide = pen.measureText(w.s).width;
      pen.beginPath(); // the joints between the tiles
      for (let x = w.x + mod / 2; x < w.x + wide; x += mod) {
        pen.moveTo(x, y + mod * 2);
        pen.lineTo(x, y - mod * 10.2);
      }
      for (let k = -2; k <= 10; k++) {
        pen.moveTo(w.x, y - k * mod);
        pen.lineTo(w.x + wide, y - k * mod);
      }
      pen.globalCompositeOperation = 'destination-out';
      pen.strokeStyle = `rgba(0,0,0,${Math.min(0.55, Math.max(0.22, mod / 21))})`;
      pen.lineWidth = Math.max(1 / Q, mod * 0.1);
      pen.stroke();
      pen.globalCompositeOperation = 'source-over';
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, decal);
  }
  const snapX = x => edgeWidth() + Math.round((x - edgeWidth()) / P) * P;
  let seen = -1,
    slow = 0.016,
    laps = 0;
  function frame(now) {
    raf = 0;
    if (!gl || !live) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    slow = slow * 0.95 + dt * 0.05;
    if (slow > 0.034 && Q > 0.6 && ++laps > 40) {
      Q *= 0.72;
      laps = 0;
      slow = 0.016;
      size(Q);
    } // a slow graphics chip gets fewer pixels, not fewer frames
    if (!root.classList.contains('is-overview') && !document.hidden) {
      const st = deck.scrollTop,
        H = innerHeight,
        i = Math.min(slides.length - 1, Math.floor(st / H + 0.0005)),
        t = k => Math.min(1, k / (slides.length - 1));
      if (dirty || st !== seen) {
        paintFloor(st);
        seen = st;
        dirty = false;
      }
      stir *= Math.exp(-dt * 2.6);
      clock += dt * (0.62 + stir * 2.2);
      const busy = /hero|divider|quote|statement/.test(slides[Math.round(st / H)]?.className || '');
      gl.uniform1f(U('time'), clock);
      gl.uniform1f(U('scroll'), st);
      gl.uniform1f(U('stir'), stir);
      gl.uniform1f(U('strength'), busy ? 1 : 0.62);
      gl.uniform1f(U('cut'), slides[Math.min(i + 1, slides.length - 1)].offsetTop - st + (i + 1 >= slides.length ? H * 2 : 0));
      gl.uniform3fv(U('c0'), water(t(i)));
      gl.uniform3fv(U('c1'), water(t(i + 1)));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (!reduced.matches) raf = requestAnimationFrame(frame);
  }
  const kick = () => {
    if (!raf && live) raf = requestAnimationFrame(frame);
  };
  const onScroll = () => {
    dirty = true;
    kick();
  };

  /* ---------- Things that float ---------- */
  function rope(o, x0, x1, y, colours, k = 1, wave = null) {
    const g = svg('g', { class: 'rope', style: `--late:${f(o.rnd() * 0.5)}s` }, o.over),
      u = o.u * k,
      w = u * 1.5,
      n = Math.floor((x1 - x0) / w),
      h = u * 1.15;
    const at = wave || (x => y + Math.sin(x / (o.u * 11) + o.n) * o.u * 0.28);
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const x = x0 + (i + 0.5) * w;
      pts.push([x, at(x)]);
    }
    svg(
      'path',
      { d: FP.curve(pts.map(p => [p[0] + o.u * 1.1 * k, p[1] + o.u * 2.1 * k])), class: 'rope__shade', 'stroke-width': f(h * 0.95) },
      o.under,
    );
    svg('path', { d: FP.curve(pts), stroke: '#e9edf0', 'stroke-width': f(u * 0.2), fill: 'none' }, g);
    pts.forEach((p, i) => {
      const a = (Math.atan2(at(p[0] + 1) - at(p[0] - 1), 2) * 180) / Math.PI,
        c = colours[Math.floor(i / 4) % colours.length];
      svg(
        'rect',
        {
          x: f(p[0] - w * 0.44),
          y: f(p[1] - h / 2),
          width: f(w * 0.88),
          height: f(h),
          rx: f(h * 0.3),
          fill: c,
          transform: `rotate(${f(a)} ${f(p[0])} ${f(p[1])})`,
        },
        g,
      );
      svg(
        'rect',
        {
          x: f(p[0] - w * 0.36),
          y: f(p[1] - h * 0.36),
          width: f(w * 0.72),
          height: f(h * 0.2),
          rx: f(h * 0.1),
          fill: '#fff',
          opacity: 0.5,
          transform: `rotate(${f(a)} ${f(p[0])} ${f(p[1])})`,
        },
        g,
      );
    });
    return pts;
  }
  const RED = ['#e63327', '#fff'],
    BLUE = ['#1d5fb8', '#fff'],
    YEL = ['#ffc71f', '#fff'];
  /* The depth in the language of the deck: 1.4 meters, 1,4 meter, 1,4 mètre. */
  const depthMark = metres => {
    const say = lang =>
      new Intl.NumberFormat(lang, {
        style: 'unit',
        unit: 'meter',
        unitDisplay: 'long',
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).formatToParts(metres);
    let parts;
    try {
      parts = say(FP.root.lang || 'en');
    } catch {
      parts = say('en');
    }
    const pick = types =>
      parts
        .filter(p => types.includes(p.type))
        .map(p => p.value)
        .join('');
    return [pick(['integer', 'decimal', 'fraction']), pick(['unit']) || 'm'];
  };
  function side(o) {
    // the edge of the pool, with the depth
    const g = o.layer('art edge'),
      u = o.ub,
      w = edgeWidth(),
      H = o.H,
      k = o.tall ? 0.62 : 1;
    svg('rect', { width: f(w), height: f(H), fill: '#f1f3ef' }, g);
    let d = '';
    for (let y = 0; y < H; y += u * 1.02 * k) d += `M0 ${f(y)}H${f(w * 0.62)}`;
    for (let x = u * 1.02 * k; x < w * 0.62; x += u * 1.02 * k) d += `M${f(x)} 0V${f(H)}`;
    svg('path', { d, stroke: '#cfd5d2', 'stroke-width': 1 }, g);
    svg('rect', { x: f(w * 0.62), width: f(w * 0.24), height: f(H), fill: '#49606c' }, g);
    d = '';
    for (let y = u * 0.35; y < H; y += u * 0.78 * k) d += `M${f(w * 0.635)} ${f(y)}H${f(w * 0.845)}`;
    svg('path', { d, stroke: '#f6f8f5', 'stroke-width': f(u * 0.46 * k) }, g);
    svg('rect', { x: f(w * 0.86), width: f(w * 0.14), height: f(H), fill: '#fff' }, g);
    svg(
      'path',
      { d: `M${f(w * 0.93)} 0V${f(H)}`, stroke: '#0b4f86', 'stroke-width': f(w * 0.055), 'stroke-dasharray': `${f(u * 0.8 * k)} ${f(u * 0.1)}` },
      g,
    );
    const s = w * 0.54,
      x = w * 0.04,
      y = H * 0.5 - s * 0.62,
      [depth, metres] = depthMark(0.9 + 2.9 * o.t);
    svg('rect', { x: f(x), y: f(y), width: f(s), height: f(s * 1.24), fill: '#fff', stroke: '#0b2f55', 'stroke-width': f(u * 0.16 * k) }, g);
    svg('text', { x: f(x + s / 2), y: f(y + s * 0.62), 'text-anchor': 'middle', 'font-size': f(s * 0.56), text: depth, class: 'edge__no' }, g);
    svg('text', { x: f(x + s / 2), y: f(y + s * 1.03), 'text-anchor': 'middle', 'font-size': f(s * 0.27), text: metres, class: 'edge__m' }, g);
  }
  function swimmer(o, y) {
    // somebody swims over while you talk
    const id = 'lane' + o.n,
      L = edgeWidth();
    svg('rect', { x: L, width: f(o.W - L), height: f(o.H) }, svg('clipPath', { id }, o.over));
    const g = svg('g', { class: 'swimmer', style: `--y:${f(y)}px;--w:${f(o.W)}px` }, svg('g', { 'clip-path': `url(#${id})` }, o.over)),
      u = o.u,
      k = f(u / 12);
    const body =
      'M-12 -17C-34 -27 -62 -22 -96 -15C-120 -11 -132 -15 -160 -12C-196 -9 -226 -9 -252 -6L-252 -1L-160 0L-252 1L-252 6C-226 9 -196 9 -160 12C-132 15 -120 11 -96 15C-62 22 -34 27 -12 17Z';
    const arms = [
      'M-34 -24C-22 -44 6 -50 34 -44C56 -40 74 -33 88 -27C92 -25 90 -18 86 -19C66 -24 46 -30 28 -32C6 -34 -10 -26 -18 -14Z',
      'M-34 24C-50 44 -76 50 -100 44C-116 40 -130 33 -142 28C-146 26 -144 19 -140 20C-122 24 -106 30 -92 32C-74 34 -62 26 -56 14Z',
    ];
    const shade = svg('g', { transform: `translate(${f(u * 3.4)} ${f(u * 5.4)}) scale(${k})`, class: 'swimmer__shade' }, g),
      s = svg('g', { transform: `scale(${k})` }, g);
    svg('path', { d: body }, shade);
    svg('circle', { cx: 6, cy: 0, r: 17 }, shade);
    arms.forEach((d, i) => svg('path', { d, class: 'arm' + (i ? ' arm--b' : '') }, shade));
    for (let i = 0; i < 4; i++)
      svg(
        'path',
        {
          d: `M14 -14Q${-90 - i * 40} ${-34 - i * 9} ${-250 - i * 50} ${-44 - i * 13}M14 14Q${-90 - i * 40} ${34 + i * 9} ${-250 - i * 50} ${44 + i * 13}`,
          class: 'wake',
          opacity: 0.8 - i * 0.18,
          'stroke-width': 4 - i * 0.6,
        },
        s,
      );
    const foam = FP.rng(7);
    for (let i = 0; i < 26; i++)
      svg(
        'circle',
        { cx: f(-250 - 120 * foam()), cy: f((foam() - 0.5) * 42), r: f(2 + foam() * 8), fill: '#fff', opacity: f(0.5 + foam() * 0.5) },
        s,
      );
    svg('path', { d: body, class: 'suit' }, s);
    svg('path', { d: 'M-18 0H-152', class: 'suit__line' }, s);
    arms.forEach((d, i) => svg('path', { d, class: 'suit arm' + (i ? ' arm--b' : '') }, s));
    svg('circle', { cx: 6, cy: 0, r: 17, class: 'cap' }, s);
    svg('path', { d: 'M-7 -5Q5 -14 18 -7', class: 'wake', 'stroke-width': 2.6, opacity: 0.8 }, s);
  }
  const wet = '.slide:not(.is-full) > :is(.slide__display, .statement), .slide:not(.is-full) .slide__title, .quote p, .stat__value';

  FP.themes.pool = {
    mount() {
      slides.forEach((s, i) => {
        const t = i / (slides.length - 1);
        s.dataset.deep = isDeep(t);
        s.style.setProperty('--water', css(water(t)));
      });
      deck.querySelectorAll(wet).forEach(n => {
        n.dataset.wet = '';
      });
      live = true;
      root.classList.toggle('is-wet', setup());
      size();
      addEventListener('resize', size);
      document.addEventListener('deck:fit', size);
      deck.addEventListener('scroll', onScroll, { passive: true });
    },
    unmount() {
      live = false;
      cancelAnimationFrame(raf);
      raf = 0;
      root.classList.remove('is-wet');
      removeEventListener('resize', size);
      document.removeEventListener('deck:fit', size);
      deck.removeEventListener('scroll', onScroll);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      canvas?.remove();
      gl = canvas = null;
      seen = -1;
      slides.forEach(s => {
        delete s.dataset.deep;
        s.querySelectorAll('[data-wet]').forEach(n => delete n.dataset.wet);
      });
    },
    enter() {
      if (!reduced.matches) stir = 1;
      kick();
    },
    draw(o) {
      side(o);
      o.under = o.layer('art');
      o.over = o.layer('art');
      const { u, W, H } = o,
        L = edgeWidth(),
        end = o.tall ? W : W;
      if (o.type === 'hero') {
        const b = o.box('.slide__lede') || o.box('.slide__meta'),
          y = b ? b.y - u * (o.tall ? 2.6 : 4.2) : o.box('.slide__display').b + u * 6;
        if (!o.clash(L, y - u, end - L, u * 2)) rope(o, L, end, y, o.n ? YEL : RED, 1.25);
      }
      if (o.type === 'divider') {
        const top = o
            .$$('.slide__lede, .slide__kicker')
            .flatMap(q => o.lines(q))
            .reduce((m, b) => Math.max(m, b.y + b.h), o.tall ? 0 : u * 4),
          title = o.box('.slide__display'),
          y = o.tall ? H * 0.82 : (top + title.y) / 2;
        if (o.tall ? !o.clash(0, y - u * 7, W, u * 14) : title.y - top > u * 11) swimmer(o, y);
      }
      if (o.type === 'agenda')
        o.$$('.agenda > li').forEach((li, i, all) => {
          const b = o.box(li);
          rope(o, L, end, b.y, [RED, BLUE, YEL, RED][i % 4]);
          if (i === all.length - 1) rope(o, L, end, b.b, [BLUE, YEL, RED, BLUE][i % 4]);
        });
      if (o.type === 'content')
        o.$$('.slide__body .list > li').forEach((li, i) => {
          const b = o.box(li),
            cx = b.x + u * 1.6,
            cy = b.y + u * 2.15,
            r = u * 1.4;
          svg('ellipse', { cx: f(cx + u * 1.2), cy: f(cy + u * 2), rx: f(r), ry: f(r * 0.9), class: 'shade' }, o.under);
          const g = svg('g', { class: 'bob', style: `--late:${f(i * 0.12)}s` }, o.over);
          svg('circle', { cx: f(cx), cy: f(cy), r: f(r), fill: '#fff' }, g);
          if (li.parentNode.tagName === 'OL') {
            svg('circle', { cx: f(cx), cy: f(cy), r: f(r * 0.93), fill: 'none', stroke: '#ffc71f', 'stroke-width': f(r * 0.2) }, g);
            svg('text', { x: f(cx), y: f(cy + r * 0.5), 'text-anchor': 'middle', 'font-size': f(r * 1.3), text: i + 1, class: 'float__no' }, g);
            return;
          }
          svg(
            'path',
            { d: `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 0 1 ${f(2 * r)} 0z`, fill: ['#e63327', '#1d5fb8', '#ffc71f', '#e63327'][i % 4] },
            g,
          );
          svg('circle', { cx: f(cx), cy: f(cy), r: f(r * 0.3), fill: '#12385c' }, g);
        });
      if (o.type === 'split') {
        const x = snapX(L + (W - L) / 2),
          last = o.box(o.$$('.split__side')[1]);
        if (o.tall) rope(o, L, W, last.y - u * 3.2, RED);
        else {
          const g = svg('g', { transform: `translate(${f(x)} 0) rotate(90)` }, o.over),
            keep = o.over,
            ku = o.under;
          o.over = g;
          o.under = svg('g', { transform: `translate(${f(x)} 0) rotate(90)` }, ku);
          rope(o, 0, H, 0, RED, 1.1);
          o.over = keep;
          o.under = ku;
        }
      }
      if (o.type === 'stats' && !o.tall)
        o.$$('.stat')
          .slice(1)
          .forEach((s, i) => {
            const b = o.box(s),
              g = svg('g', { transform: `translate(${f(b.x - u * 2.4)} 0) rotate(90)` }, o.over),
              keep = o.over,
              ku = o.under;
            o.under = svg('g', { transform: `translate(${f(b.x - u * 2.4)} 0) rotate(90)` }, ku);
            o.over = g;
            rope(o, o.box('.slide__head').b + u * 2.4, H, 0, [BLUE, YEL, RED][i % 3], 0.8);
            o.over = keep;
            o.under = ku;
          });
      if (o.type === 'diagram') {
        const p = o.$$('.flow__node').map((n, i) => {
            const b = o.box(n);
            return o.tall ? [b.x + u * 3.6, b.y + u * 3.6] : [b.x + u * 4, i % 2 ? b.y + u * 4 : b.b - u * 4];
          }),
          r = u * 3.9;
        if (!o.tall) {
          const at = x => {
            const s = p[1][0] - p[0][0] || W;
            return (p[0][1] + p[1][1]) / 2 - (Math.cos(((x - p[0][0]) / s) * Math.PI) * (p[1][1] - p[0][1])) / 2;
          };
          rope(o, L, W, 0, RED, 0.95, at);
        }
        p.forEach((c, i) => {
          svg('ellipse', { cx: f(c[0] + u * 1.6), cy: f(c[1] + u * 3), rx: f(r), ry: f(r * 0.94), class: 'shade' }, o.under);
          const g = svg('g', { class: 'bob', style: `--late:${f(i * 0.12)}s` }, o.over);
          svg('circle', { cx: f(c[0]), cy: f(c[1]), r: f(r), fill: '#ffc71f' }, g);
          svg('circle', { cx: f(c[0]), cy: f(c[1]), r: f(r * 0.74), fill: '#fff' }, g);
          svg('text', { x: f(c[0]), y: f(c[1] + u * 1.55), 'text-anchor': 'middle', class: 'buoy', 'font-size': f(u * 4.4), text: i + 1 }, g);
        });
      }
      if (o.type === 'timeline') {
        const it = o.$$('.timeline__item').map(n => o.box(n));
        if (!o.tall) {
          const y0 = it[0].y,
            y1 = y0 + u * 14;
          rope(o, L, W, y0, BLUE);
          rope(o, L, W, y1, BLUE);
          const now = o.$$('.timeline__item').findIndex(n => n.matches('.is-now')),
            n = now < 0 ? it.length - 1 : now,
            x = it[n].x + u * 13.4,
            y = (y0 + y1) / 2 + u * 2.6;
          cap(o, x, y);
        }
      }
      if (o.type === 'quote') {
        const b = o.box('.quote__by'),
          y = b ? b.y - u * 3.4 : o.box('.quote').b + u * 5;
        if (y < H - u * 2) rope(o, L, end, y, YEL, 1.25);
      }
      if (o.n && o.n === o.total - 1 && !o.tall && /hero|divider|statement|quote/.test(o.type) && !o.clash(W - u * 24, H - u * 18, u * 16, u * 18))
        ladder(o);
      if (gl) {
        clearTimeout(this.wait);
        this.wait = setTimeout(() => {
          root.classList.add('is-still');
          collect();
          root.classList.remove('is-still');
          kick();
        }, 30);
      }
    },
  };
  function cap(o, x, y) {
    // you are here: one red swimming cap and its wake
    const u = o.u,
      g = svg('g', { class: 'bob' }, o.over);
    for (let i = 1; i < 5; i++)
      svg(
        'path',
        {
          d: `M${f(x + u)} ${f(y)}Q${f(x - u * 4 * i)} ${f(y - u * 0.55 * i)} ${f(x - u * 9 * i)} ${f(y - u * 0.5 * i)}M${f(x + u)} ${f(y)}Q${f(x - u * 4 * i)} ${f(y + u * 0.55 * i)} ${f(x - u * 9 * i)} ${f(y + u * 0.5 * i)}`,
          class: 'wake',
          opacity: 0.75 - i * 0.15,
          'stroke-width': f(u * 0.3),
        },
        o.under,
      );
    svg('circle', { cx: f(x), cy: f(y), r: f(u * 1.9), fill: '#e63327' }, g);
    svg(
      'path',
      {
        d: `M${f(x - u * 1.5)} ${f(y - u * 0.5)}Q${f(x)} ${f(y - u * 1.9)} ${f(x + u * 1.3)} ${f(y - u * 0.9)}`,
        stroke: '#fff',
        'stroke-width': f(u * 0.28),
        fill: 'none',
        opacity: 0.7,
        'stroke-linecap': 'round',
      },
      g,
    );
  }
  function ladder(o) {
    // the way out
    const u = o.u,
      W = o.W,
      x = W - u * 25,
      g = svg('g', { class: 'ladder' }, o.over),
      y = o.H - u * 17;
    svg(
      'path',
      {
        d: `M${f(x + u * 3)} ${f(o.H)}V${f(y + u * 2)}M${f(x + u * 12)} ${f(o.H)}V${f(y + u * 2)}M${f(x + u * 3)} ${f(y + u * 5)}h${f(u * 9)}M${f(x + u * 3)} ${f(y + u * 10)}h${f(u * 9)}M${f(x + u * 3)} ${f(y + u * 15)}h${f(u * 9)}`,
        class: 'ladder__shade',
        'stroke-width': f(u * 1.1),
        transform: `translate(${f(u * 1.4)} ${f(u * 2.4)})`,
      },
      o.under,
    );
    svg(
      'path',
      {
        d: `M${f(x + u * 3)} ${f(y + u * 5)}h${f(u * 9)}M${f(x + u * 3)} ${f(y + u * 10)}h${f(u * 9)}M${f(x + u * 3)} ${f(y + u * 15)}h${f(u * 9)}`,
        stroke: '#dfe7ec',
        'stroke-width': f(u * 1.5),
      },
      g,
    );
    for (const k of [3, 12]) {
      svg('path', { d: `M${f(x + u * k)} ${f(o.H + u)}V${f(y)}`, stroke: '#9fb2bf', 'stroke-width': f(u * 1.2), 'stroke-linecap': 'round' }, g);
      svg(
        'path',
        { d: `M${f(x + u * k - u * 0.22)} ${f(o.H + u)}V${f(y)}`, stroke: '#fff', 'stroke-width': f(u * 0.32), 'stroke-linecap': 'round' },
        g,
      );
    }
  }
})();
