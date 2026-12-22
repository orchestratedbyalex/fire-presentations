/* Drawing kit shared by the themes that draw. What it offers, and how a theme uses it, is described in drawing/README.md.
   A theme registers FP.themes.<id> = { draw(info), enter(info), mount(), unmount(), still(n) }; only draw() is required.
   draw() runs once per slide after its words have been laid out, so the picture is built around the real words. */
window.FP = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const root = document.documentElement,
    deck = document.querySelector('.deck');
  const slides = [...deck.querySelectorAll(':scope > .slide')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-aspect-ratio: 5/6)');
  const tall = () => narrow.matches && !root.classList.contains('is-print');
  const themes = {};
  let active = null,
    token = 0;

  const hash = text => {
    let h = 2166136261;
    for (const c of String(text)) {
      h ^= c.codePointAt(0);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };
  const rng = seed => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const svg = (tag, attrs, parent) => {
    const node = document.createElementNS(NS, tag);
    for (const k in attrs) {
      if (k === 'text') node.textContent = attrs[k];
      else if (attrs[k] != null) node.setAttribute(k, attrs[k]);
    }
    parent?.append(node);
    return node;
  };
  const div = (cls, parent, text) => {
    const node = document.createElement('div');
    node.className = cls;
    if (text != null) node.textContent = text;
    parent?.append(node);
    return node;
  };
  const f = v => Math.round(v * 100) / 100;
  /* Smooth closed or open curve through points (Catmull-Rom). */
  const curve = (pts, closed) => {
    const n = pts.length,
      at = i => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
    }
    return d + (closed ? 'Z' : '');
  };

  /* Give a copy the line breaks of its original, so a rounding difference can never wrap the two apart. */
  function breakAlike(node, copy) {
    copy.querySelectorAll('br').forEach(br => br.remove());
    const from = document.createTreeWalker(node, NodeFilter.SHOW_TEXT),
      to = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT),
      range = document.createRange(),
      cuts = [];
    let line = null;
    while (from.nextNode() && to.nextNode())
      for (const word of from.currentNode.data.matchAll(/[^\s-]+-*|-+/g)) {
        range.setStart(from.currentNode, word.index);
        range.setEnd(from.currentNode, word.index + 1);
        const { top, height } = range.getBoundingClientRect();
        if (line !== null && top > line + height * 0.4) cuts.push([to.currentNode, word.index]);
        line = top;
      }
    cuts.reverse().forEach(([text, at]) => text.splitText(at).before(document.createElement('br')));
  }

  function info(slide) {
    const n = slides.indexOf(slide),
      r = slide.getBoundingClientRect();
    const type = (slide.className.match(/slide--([\w-]+)/) || [])[1];
    const probe = parseFloat(getComputedStyle(slide).fontSize) / parseFloat(getComputedStyle(slide).getPropertyValue('--body-size'));
    const seed = hash(slide.textContent.trim().slice(0, 80) + n);
    const self = {
      slide,
      n,
      type,
      total: slides.length,
      t: slides.length > 1 ? n / (slides.length - 1) : 1,
      part: +slide.dataset.part || 0,
      W: r.width,
      H: r.height,
      u: probe,
      ub: Math.min(r.width / 100, (r.height * 1.7778) / 100),
      seed,
      rnd: rng(seed),
      tall: r.width / r.height < 5 / 6,
      $: sel => slide.querySelector(sel),
      $$: sel => [...slide.querySelectorAll(sel)],
      box: node => {
        const e = typeof node === 'string' ? slide.querySelector(node) : node;
        if (!e) return null;
        const b = e.getBoundingClientRect();
        const x = b.left - r.left,
          y = b.top - r.top;
        return { x, y, w: b.width, h: b.height, r: x + b.width, b: y + b.height, cx: x + b.width / 2, cy: y + b.height / 2 };
      },
      /* Would this area cover any words? */
      clash: (x, y, w, h, m = 0) =>
        [...slide.querySelectorAll(WORDS)].some(
          node =>
            !node.closest('.art-node, .notes') &&
            self.lines(node).some(b => b.x < x + w + m && b.x + b.w > x - m && b.y < y + h + m && b.y + b.h > y - m),
        ),
      layer: (cls = 'art') =>
        svg('svg', { class: cls, viewBox: `0 0 ${f(r.width)} ${f(r.height)}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' }, slide),
      put: (cls, text) => div('art-node ' + cls, slide, text),
      /* The lines of text inside an element, as boxes. */
      lines: node => {
        const range = document.createRange(),
          text = document.createTreeWalker(node, NodeFilter.SHOW_TEXT),
          out = [];
        while (text.nextNode()) {
          range.selectNodeContents(text.currentNode);
          for (const q of range.getClientRects()) {
            if (q.width < 2) continue;
            const y = q.top - r.top,
              x = q.left - r.left,
              row = out.find(b => Math.abs(b.y + b.h / 2 - y - q.height / 2) < Math.min(b.h, q.height) * 0.6);
            if (row) {
              const x1 = Math.max(row.x + row.w, x + q.width),
                y1 = Math.max(row.y + row.h, y + q.height);
              row.x = Math.min(row.x, x);
              row.y = Math.min(row.y, y);
              row.w = x1 - row.x;
              row.h = y1 - row.y;
            } else out.push({ x, y, w: q.width, h: q.height });
          }
        }
        return out.map(b => ({ ...b, r: b.x + b.w, b: b.y + b.h, cx: b.x + b.w / 2, cy: b.y + b.h / 2 }));
      },
      /* A copy of a heading that sits behind it, for outlines that must not cover the letters. */
      under: (node, cls = 'under') => {
        const b = node.getBoundingClientRect(),
          copy = node.cloneNode(true),
          cs = getComputedStyle(node);
        for (const p of ['fontSize', 'lineHeight', 'letterSpacing', 'textIndent', 'textTransform', 'textAlign', 'fontWeight'])
          if (cs[p]) copy.style[p] = cs[p];
        copy.removeAttribute('data-r');
        copy.classList.add('art-node', ...cls.split(' '));
        copy.setAttribute('aria-hidden', 'true');
        breakAlike(node, copy);
        Object.assign(copy.style, {
          position: 'absolute',
          whiteSpace: 'nowrap',
          left: b.left - r.left + 'px',
          top: b.top - r.top + 'px',
          width: b.width + 'px',
          maxWidth: 'none',
          margin: 0,
          zIndex: -1,
          gridArea: 'auto',
          alignSelf: 'auto',
          justifySelf: 'auto',
        });
        slide.append(copy);
        return copy;
      },
    };
    return self;
  }
  const WORDS = 'h1, h2, h3, p, li, figcaption, td, th, pre';
  const clear = slide => {
    slide.querySelectorAll('.art, .over, .art-node').forEach(node => node.remove());
    active?.tidy?.(slide);
  };

  let queue = [];
  const one = i => {
    root.classList.add('is-still');
    clear(slides[i]);
    try {
      active.draw(info(slides[i]));
    } catch (error) {
      console.error('draw', i + 1, error);
    }
    root.classList.remove('is-still');
  };
  const nearest = to => queue.sort((a, b) => Math.abs(a - to) - Math.abs(b - to));
  function drawAll() {
    if (root.classList.contains('is-overview')) return;
    const mine = ++token;
    queue = active?.draw ? slides.map((_, i) => i) : [];
    if (!queue.length) {
      delete root.dataset.drawing;
      return;
    }
    nearest(
      Math.max(
        0,
        slides.findIndex(s => s.classList.contains('is-current')),
      ),
    );
    root.dataset.drawing = 'busy';
    queue.splice(0, 2).forEach(one);
    if (root.classList.contains('is-print') || FP.eager) {
      queue.splice(0).forEach(one);
      delete root.dataset.drawing;
      return;
    }
    const next = () => {
      if (mine !== token) return;
      if (!queue.length) {
        delete root.dataset.drawing;
        return;
      }
      if (root.classList.contains('is-overview')) {
        setTimeout(next, 200);
        return;
      } // sizes cannot be read while the slides are shrunk
      one(queue.shift());
      setTimeout(next, 12);
    };
    setTimeout(next, 60);
  }
  /* Whoever jumps ahead gets that slide drawn first. */
  function arrive(n) {
    nearest(n);
    if (queue[0] === n && active?.draw && !root.classList.contains('is-overview')) one(queue.shift());
  }
  /* Designs that paint one big picture behind the deck need a small copy per slide for the overview, made when it opens. */
  new MutationObserver(() => {
    if (!active?.still || !root.classList.contains('is-overview') || root.dataset.stills === 'busy') return;
    const mine = active,
      todo = slides.map((_, i) => i).filter(i => !slides[i].style.getPropertyValue('--still'));
    root.dataset.stills = 'busy';
    const next = () => {
      if (active !== mine || !todo.length) {
        delete root.dataset.stills;
        return;
      }
      mine.still(todo.shift());
      setTimeout(next);
    };
    next();
  }).observe(root, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('deck:fit', () => {
    token++;
    slides.forEach(clear);
  });
  document.addEventListener('deck:fitted', drawAll);
  document.addEventListener('deck:slide', event => {
    arrive(event.detail.n);
    if (active?.enter) active.enter(info(event.detail.slide));
  });

  function use(id) {
    if (active) {
      active.unmount?.();
      slides.forEach(clear);
    }
    active = themes[id] || null;
    root.dataset.theme = id;
    root.classList.toggle('is-drawn', !!active);
    /* For layouts that share out their room: --n on every group is how many there are, --nth on each item is which one it is. */
    deck.querySelectorAll('.agenda, .cards, .stats, .flow, .timeline, .list, .table tbody').forEach(group => {
      group.style.setProperty('--n', group.children.length);
      [...group.children].forEach((item, i) => item.style.setProperty('--nth', i + 1));
    });
    /* --len is the square root of the number of characters: divide by it and long and short lines fill about the same room. */
    deck
      .querySelectorAll('.slide__display, .slide__title, .slide__lede, .statement, .quote p')
      .forEach(node => node.style.setProperty('--len', f(Math.sqrt(node.textContent.trim().length))));
    /* --cols: characters in the longest line of code, columns in a table. */
    deck.querySelectorAll('.table').forEach(node => node.style.setProperty('--cols', node.querySelector('tr')?.children.length || 3));
    deck.querySelectorAll('.code').forEach(node =>
      node.style.setProperty(
        '--cols',
        Math.max(
          ...node
            .querySelector('pre')
            .textContent.split('\n')
            .map(line => line.length),
          20,
        ),
      ),
    );
    /* --chars is the length of the longest figure on a slide with numbers. */
    deck
      .querySelectorAll('.stats')
      .forEach(node =>
        node.style.setProperty(
          '--chars',
          Math.max(1, ...[...node.querySelectorAll('.stat__value')].map(value => (value.firstChild?.textContent || '').trim().length)),
        ),
      );
    slides[0].dataset.end = 'first';
    if (slides.length > 1) slides[slides.length - 1].dataset.end = 'last';
    active?.mount?.();
    document.dispatchEvent(new Event('deck:refresh'));
  }
  return { themes, use, svg, div, hash, rng, curve, f, slides, deck, root, reduced, tall, info, eager: false };
})();
