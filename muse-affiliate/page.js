(() => {
  'use strict';
  document.documentElement.classList.replace('no-js', 'js');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsObserver = typeof window.IntersectionObserver === 'function';
  const reveals = [...document.querySelectorAll('.reveal')];
  if (!supportsObserver || reducedMotion) {
    reveals.forEach((item) => item.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries, instance) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        instance.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8%', threshold: 0.08 });
    reveals.forEach((item) => observer.observe(item));
  }

  const rateCards = [...document.querySelectorAll('.rate-cards [data-rate]')];
  const rateDisplay = document.querySelector('#rate-display');
  const rateLine = document.querySelector('#rate-line');
  const activateRate = (card) => {
    rateCards.forEach((item) => item.classList.toggle('is-active', item === card));
    const raw = card.dataset.rate;
    const amount = raw.replace('最大 ', '');
    if (rateDisplay) rateDisplay.innerHTML = `${raw.startsWith('最大') ? '最大 ' : ''}${amount}<small>円</small>`;
    if (rateLine) {
      const numeric = Number(raw.replace(/\D/g, '')) || 1000;
      rateLine.style.width = `${Math.max(18, Math.min(100, numeric / 7000 * 100))}%`;
    }
  };
  if (rateCards.length) activateRate(rateCards[0]);
  const syncRate = () => {
    const center = window.innerHeight * 0.52;
    const chosen = rateCards.reduce((best, card) => {
      const rect = card.getBoundingClientRect();
      const distance = Math.abs((rect.top + rect.bottom) / 2 - center);
      return !best || distance < best.distance ? { card, distance } : best;
    }, null);
    if (chosen) activateRate(chosen.card);
  };
  if (supportsObserver && rateCards.length) {
    const observer = new IntersectionObserver(syncRate, { rootMargin: '-20% 0px -20%', threshold: [0, .2, .5, .8, 1] });
    rateCards.forEach((card) => observer.observe(card));
  }

  const progress = document.querySelector('#progress-bar');
  const floating = document.querySelector('#floating-cta');
  const hero = document.querySelector('.hero');
  const closing = document.querySelector('.closing');
  const mastCta = document.querySelector('.mast-cta');
  const updateScrollUi = () => {
    const maximum = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = `${maximum > 0 ? Math.min(100, Math.max(0, window.scrollY / maximum * 100)) : 0}%`;
    if (floating && hero && closing) {
      const show = window.scrollY > hero.offsetHeight * .72 && closing.getBoundingClientRect().top > window.innerHeight * .9;
      if (!show && floating.contains(document.activeElement)) mastCta?.focus({ preventScroll: true });
      floating.classList.toggle('is-visible', show);
      floating.toggleAttribute('inert', !show);
      floating.setAttribute('aria-hidden', String(!show));
    }
    if (supportsObserver) syncRate();
  };
  let scheduled = false;
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      updateScrollUi();
      scheduled = false;
    });
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  updateScrollUi();
})();
