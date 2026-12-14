(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const supportsObserver = typeof window.IntersectionObserver === 'function';
  const tabs = [...document.querySelectorAll('[role="tab"][data-harm]')];
  const panels = [...document.querySelectorAll('[role="tabpanel"][data-harm-panel]')];

  function showHarm(key, focusTab = false) {
    const update = () => {
      tabs.forEach((tab) => {
        const selected = tab.dataset.harm === key;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (selected && focusTab) tab.focus();
      });
      panels.forEach((panel) => { panel.hidden = panel.dataset.harmPanel !== key; });
    };
    if (!reducedMotion.matches && document.startViewTransition) {
      document.startViewTransition(update);
    } else {
      update();
    }
  }

  if (tabs.length && panels.length) {
    showHarm(tabs.find((tab) => tab.getAttribute('aria-selected') === 'true')?.dataset.harm || tabs[0].dataset.harm);
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => showHarm(tab.dataset.harm));
      tab.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        let next = index;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = tabs.length - 1;
        showHarm(tabs[next].dataset.harm, true);
      });
    });
  }

  document.querySelectorAll('.copy-button').forEach((button) => {
    button.addEventListener('click', async () => {
      const body = button.closest('.prompt-body');
      const text = body?.querySelector('[data-prompt-text]')?.textContent.trim();
      const status = body?.querySelector('.copy-status');
      if (!text || !status) return;
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = 'コピーしました';
      } catch {
        status.textContent = 'コピーできませんでした。文章を選択してコピーしてください。';
      }
    });
  });

  const rateSteps = [...document.querySelectorAll('[data-rate]')];
  const rateTotal = document.querySelector('#rate-total');
  const rateCaption = document.querySelector('#rate-caption');
  const rateMeter = document.querySelector('#rate-meter-fill');
  const activateRate = (step) => {
    rateSteps.forEach((item) => item.classList.toggle('is-active', item === step));
    if (rateTotal) rateTotal.textContent = step.dataset.total;
    if (rateCaption) rateCaption.textContent = `1件 ${Number(step.dataset.rate).toLocaleString('ja-JP')}円 × 10件`;
    if (rateMeter) rateMeter.style.width = `${Math.max(2, (Number(step.dataset.rate) / 7000) * 100)}%`;
  };
  if (rateSteps.length) {
    activateRate(rateSteps[0]);
    if (supportsObserver) {
      const rateObserver = new IntersectionObserver(() => {
      const viewportCenter = window.innerHeight / 2;
      const current = rateSteps.reduce((closest, step) => {
        const rect = step.getBoundingClientRect();
        const distance = Math.abs((rect.top + rect.bottom) / 2 - viewportCenter);
        return !closest || distance < closest.distance ? { step, distance } : closest;
      }, null);
      if (current) activateRate(current.step);
      }, { rootMargin: '-35% 0px -35% 0px', threshold: [0, .25, .5, .75, 1] });
      rateSteps.forEach((step) => rateObserver.observe(step));
    } else {
      rateSteps.forEach((step) => step.classList.add('is-active'));
    }
  }

  const museTriggers = [...document.querySelectorAll('[data-muse-trigger]')];
  const museStages = [...document.querySelectorAll('[data-muse-stage]')];
  const activateMuse = (value) => {
    museStages.forEach((stage) => stage.classList.toggle('is-active', Number(stage.dataset.museStage) <= Number(value)));
  };
  if (museTriggers.length) {
    activateMuse(1);
    if (supportsObserver) {
      const museObserver = new IntersectionObserver(() => {
        const viewportCenter = window.innerHeight / 2;
        const current = museTriggers.reduce((closest, trigger) => {
          const rect = trigger.getBoundingClientRect();
          const distance = Math.abs((rect.top + rect.bottom) / 2 - viewportCenter);
          return !closest || distance < closest.distance ? { trigger, distance } : closest;
        }, null);
        if (current) activateMuse(current.trigger.dataset.museTrigger);
      }, { rootMargin: '-38% 0px -38% 0px', threshold: [0, .25, .5, .75, 1] });
      museTriggers.forEach((trigger) => museObserver.observe(trigger));
    } else {
      activateMuse(3);
    }
  }

  const syncStoryScenes = () => {
    const viewportCenter = window.innerHeight / 2;
    if (rateSteps.length) {
      const currentRate = rateSteps.reduce((closest, step) => {
        const rect = step.getBoundingClientRect();
        const distance = Math.abs((rect.top + rect.bottom) / 2 - viewportCenter);
        return !closest || distance < closest.distance ? { step, distance } : closest;
      }, null);
      if (currentRate) activateRate(currentRate.step);
    }
    if (museTriggers.length) {
      const currentMuse = museTriggers.reduce((closest, trigger) => {
        const rect = trigger.getBoundingClientRect();
        const distance = Math.abs((rect.top + rect.bottom) / 2 - viewportCenter);
        return !closest || distance < closest.distance ? { trigger, distance } : closest;
      }, null);
      if (currentMuse) activateMuse(currentMuse.trigger.dataset.museTrigger);
    }
  };
  if (supportsObserver) {
    let sceneSyncTimer;
    window.addEventListener('scroll', () => {
      clearTimeout(sceneSyncTimer);
      sceneSyncTimer = setTimeout(syncStoryScenes, 90);
    }, { passive: true });
    window.addEventListener('scrollend', syncStoryScenes, { passive: true });
    syncStoryScenes();
  }

  const progress = document.querySelector('#read-progress-bar');
  const floating = document.querySelector('#floating-cta');
  const chapterText = document.querySelector('#floating-chapter');
  const hero = document.querySelector('.hero');
  const final = document.querySelector('.final-section');
  const updateScrollUi = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = `${max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0}%`;
    if (floating && hero && final) {
      const afterHero = window.scrollY > hero.offsetHeight * .7;
      const atFinal = final.getBoundingClientRect().top < window.innerHeight * .78;
      const shouldShow = afterHero && !atFinal;
      if (!shouldShow && floating.contains(document.activeElement)) {
        document.querySelector('.header-cta')?.focus({ preventScroll: true });
      }
      floating.classList.toggle('is-visible', shouldShow);
      floating.toggleAttribute('inert', !shouldShow);
      floating.setAttribute('aria-hidden', String(!shouldShow));
    }
  };
  let scrollScheduled = false;
  window.addEventListener('scroll', () => {
    if (scrollScheduled) return;
    scrollScheduled = true;
    requestAnimationFrame(() => { updateScrollUi(); scrollScheduled = false; });
  }, { passive: true });
  window.addEventListener('resize', updateScrollUi, { passive: true });
  updateScrollUi();

  const chapterLabels = { 実績: '実績', 単価: '単価', HARM: '悩み', MUSE: 'AI', 選択: '条件', LINE: '案件' };
  if (supportsObserver) {
    const chapterObserver = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
        if (chapterText) chapterText.textContent = chapterLabels[entry.target.dataset.chapter] || entry.target.dataset.chapter;
      });
    }, { rootMargin: '-28% 0px -58% 0px', threshold: 0 });
    document.querySelectorAll('[data-chapter]').forEach((section) => chapterObserver.observe(section));
  }
})();
