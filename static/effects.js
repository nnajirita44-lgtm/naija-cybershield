/* Visual effects: slow cyber rain behind the page, and a gentle fade-in as sections scroll into view.
   Plain JavaScript, no library. Both effects switch themselves off if the visitor's device asks for less motion. */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Slow digital rain ---------- */
  const canvas = document.getElementById('rain');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const CHARS = '01010101₦#@!?$%+=';   // mostly 0 and 1, with a few symbols
    const SIZE = 18;                      // letter size in pixels
    const color = getComputedStyle(document.documentElement).getPropertyValue('--cyan').trim() || '#6ce7f2';
    let w = 0, h = 0, drops = [], last = 0, running = false;

    const randomChar = () => CHARS[Math.floor(Math.random() * CHARS.length)];

    // One "drop" is one falling column of letters.
    function makeDrop(x, startAnywhere) {
      const d = {
        x: x,
        y: startAnywhere ? Math.random() * h : -Math.random() * 300,
        speed: 14 + Math.random() * 18,                 // pixels per second: very slow
        length: 8 + Math.floor(Math.random() * 10)      // how many letters in the trail
      };
      d.cell = Math.floor(d.y / SIZE);
      d.letters = startAnywhere ? Array.from({ length: d.length }, randomChar) : [];
      return d;
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);   // sharp on phones, but not too heavy
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = SIZE + 'px monospace';
      ctx.textAlign = 'center';
      const count = Math.floor(w / (w < 600 ? 50 : 40));      // fewer columns on phones
      drops = Array.from({ length: count }, (_, i) => makeDrop((i + 0.5) * (w / count), true));
      draw();
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;
      for (const d of drops) {
        for (let k = 0; k < d.letters.length; k++) {
          // the front letter is brightest, the tail fades away
          ctx.globalAlpha = (k === 0 ? 0.34 : 0.16) * (1 - k / d.length) * (w < 600 ? 0.7 : 1);   // softer on small screens so text stays easy to read
          ctx.fillText(d.letters[k], d.x, (d.cell - k) * SIZE);
        }
      }
      ctx.globalAlpha = 1;
    }

    function step(now) {
      if (!running) return;
      requestAnimationFrame(step);
      if (now - last < 40) return;                 // about 25 frames a second is plenty
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        d.y += d.speed * dt;
        const cell = Math.floor(d.y / SIZE);
        if (cell !== d.cell) {                     // moved down one row: add a new letter at the front
          d.cell = cell;
          d.letters.unshift(randomChar());
          if (d.letters.length > d.length) d.letters.pop();
        }
        if ((d.cell - d.length) * SIZE > h) drops[i] = makeDrop(d.x, false);   // fell off the bottom: restart at the top
      }
      draw();
    }

    function start() { if (running || reduce) return; running = true; last = performance.now(); requestAnimationFrame(step); }
    function stop() { running = false; }

    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));   // rest when the tab is hidden
    let lastWidth = window.innerWidth;
    window.addEventListener('resize', () => { if (window.innerWidth !== lastWidth) { lastWidth = window.innerWidth; resize(); } });
    resize();
    start();
  }

  /* ---------- 2. Gentle fade-in when sections scroll into view ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);
        // after the fade finishes, remove the helper classes so normal hover effects work
        setTimeout(() => { e.target.classList.remove('rv', 'in'); e.target.style.transitionDelay = ''; }, 1100);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.section-heading, .tool-panel, .feature-card, .guide-card, .quote-band, .family .tool-panel, .founder-photo, .founder-text, .method-card, .founder-close, .book-card, .bank-panel, .contact-card')
      .forEach((el, i) => { el.classList.add('rv'); el.style.transitionDelay = (i % 3) * 90 + 'ms'; io.observe(el); });
  }

  /* ---------- 3. Founder photo: show a placeholder until founder.jpg exists ---------- */
  const fp = document.querySelector('.founder-photo img');
  if (fp) {
    const usePlaceholder = () => { if (!fp.src.endsWith('founder-placeholder.svg')) fp.src = 'static/images/founder-placeholder.svg'; };
    fp.addEventListener('error', usePlaceholder);
    if (fp.complete && fp.naturalWidth === 0) usePlaceholder();
  }
})();
