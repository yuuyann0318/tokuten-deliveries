(() => {
  const root = document.documentElement;
  root.classList.add('is-ready');

  const revealItems = [...document.querySelectorAll('.reveal')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealItems.forEach((item) => observer.observe(item));
  }

  const dialog = document.querySelector('#zoom-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const dialogImage = dialog.querySelector('img');
  const dialogCaption = dialog.querySelector('.zoom-caption');
  const closeButton = dialog.querySelector('[data-zoom-close]');
  let returnTarget = null;

  document.querySelectorAll('[data-zoom-open]').forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      returnTarget = trigger;
      const preview = trigger.querySelector('img');
      dialogImage.src = trigger.href;
      dialogImage.alt = preview?.alt || '資料の拡大画像';
      dialogCaption.textContent = trigger.dataset.zoomCaption || dialogImage.alt;
      dialog.showModal();
      closeButton.focus();
    });
  });

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    dialogImage.removeAttribute('src');
    if (returnTarget?.isConnected) returnTarget.focus({ preventScroll: true });
  });
})();
