/* ════════════════════════════════════════════════════════════
   Lex Human Integral — Landing scripts
   - Hero entry choreography (CSS-driven; we toggle .play)
   - Hero watermark parallax (rAF + scroll)
   - Nav scrolled state + mobile toggle
   - Scroll-reveal IntersectionObserver (run-once, staggered)
   - Why-section "INTEGRAL" texture parallax (0.2x)
   - CTA entry choreography + texture parallax (0.3x)
   - Footer fade-in
   All disabled or simplified under prefers-reduced-motion.
   ════════════════════════════════════════════════════════════ */

(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.matchMedia('(max-width: 768px)').matches;
  if (reduceMotion) document.documentElement.classList.add('reduced-motion');

  /* ── Hero entry — fire .play on body next paint ── */
  requestAnimationFrame(() => {
    requestAnimationFrame(() => document.body.classList.add('play'));
  });

  /* ── Nav scrolled state + mobile menu ── */
  const nav = document.getElementById('nav');
  const navLinks = document.getElementById('navLinks');
  const navToggle = document.getElementById('navToggle');

  function updateNav(){
    if (!nav) return;
    if (window.scrollY > 80) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }
  if (navToggle && navLinks){
    navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }

  /* ── Scroll reveal — run-once, stagger via data-stagger ── */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const stagger = parseInt(e.target.getAttribute('data-stagger') || '0', 10);
      e.target.style.transitionDelay = reduceMotion ? '0ms' : (stagger * 80) + 'ms';
      e.target.classList.add('in');
      revealObserver.unobserve(e.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  /* ── CTA / Footer entry observers ── */
  const cta = document.getElementById('contacto');
  const footer = document.getElementById('footer');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add(e.target === cta ? 'played' : 'in');
      sectionObserver.unobserve(e.target);
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -60px 0px' });
  if (cta) sectionObserver.observe(cta);
  if (footer) sectionObserver.observe(footer);

  /* ── Parallax: hero watermark, why texture, cta texture ──
        All run on a single rAF tick on scroll/resize.
        Disabled on mobile and reduced motion. */
  const heroWm = document.getElementById('heroWatermark');
  const hero = document.getElementById('hero');
  const whyTx = document.getElementById('whyTexture');
  const why = document.getElementById('por-que');
  const ctaTx = document.getElementById('ctaTexture');

  let entryDone = false;
  setTimeout(() => { entryDone = true; }, 2050);

  let ticking = false;
  function onScroll(){
    if (!ticking){ requestAnimationFrame(update); ticking = true; }
  }
  function update(){
    ticking = false;
    updateNav();
    if (reduceMotion || isMobile()) return;

    const y = window.scrollY || window.pageYOffset;

    // Hero watermark — 0.4x velocity + opacity fade 0.12 → 0 across 80% of hero
    if (heroWm && hero && entryDone){
      const heroH = hero.offsetHeight;
      const progress = Math.min(Math.max(y / heroH, 0), 1);
      const ty = -y * 0.4;
      const op = 0.12 * (1 - Math.min(progress / 0.8, 1));
      heroWm.style.transform = `translate(-50%, calc(-44% + ${ty}px))`;
      heroWm.style.opacity = op.toFixed(3);
    }

    // Why texture — 0.2x velocity, transforms only when in section
    if (whyTx && why){
      const rect = why.getBoundingClientRect();
      const ty = -rect.top * 0.2;
      whyTx.style.transform = `translate(0, calc(-50% + ${ty}px))`;
    }

    // CTA texture — rotated 90°, 0.3x velocity (Y axis after rotation)
    if (ctaTx && cta){
      const rect = cta.getBoundingClientRect();
      const ty = -rect.top * 0.3;
      ctaTx.style.transform = `rotate(-90deg) translateY(calc(-50% + ${ty}px))`;
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();
