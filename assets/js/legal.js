/* ==========================================================================
   Star Gaming Tech — legal pages
   Scroll-tracked table of contents: the last section whose top has passed
   the reading line (30% down the viewport) gets aria-current="location".
   Plain anchor links work without JS.
   ========================================================================== */
(() => {
  'use strict';

  const toc = document.querySelector('[data-toc]');
  if (!toc) return;

  const links = [...toc.querySelectorAll('a[href^="#"]')];
  const sections = links.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
  let current = -1;
  let queued = false;

  const update = () => {
    queued = false;
    const line = window.innerHeight * 0.3;
    let i = 0;
    sections.forEach((s, k) => { if (s && s.getBoundingClientRect().top <= line) i = k; });
    // At the very bottom, the last section is the one being read.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      const lastVisible = sections.findLastIndex((s) => s && s.getBoundingClientRect().top < window.innerHeight);
      if (lastVisible > i) i = lastVisible;
    }
    if (i === current) return;
    current = i;
    links.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
  };

  const onScroll = () => {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();
