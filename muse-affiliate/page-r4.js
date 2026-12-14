(() => {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const progressBar = document.querySelector("#page-progress-bar");
  const orbit = document.querySelector("[data-icon-orbit]");
  const reveals = [...document.querySelectorAll(".reveal")];
  const videos = [...document.querySelectorAll("[data-ad-video]")];
  let ticking = false;

  const updateScrollState = () => {
    ticking = false;
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const ratio = Math.max(0, Math.min(1, scrollY / max));
    if (progressBar) progressBar.style.width = `${ratio * 100}%`;
    if (orbit && !reducedMotion.matches) {
      const rect = orbit.getBoundingClientRect();
      const local = Math.max(-1, Math.min(1, (innerHeight / 2 - (rect.top + rect.height / 2)) / innerHeight));
      orbit.style.setProperty("--orbit-shift", `${local * 7}px`);
    }
  };

  const scheduleScrollUpdate = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateScrollState);
  };

  addEventListener("scroll", scheduleScrollUpdate, { passive: true });
  addEventListener("resize", scheduleScrollUpdate, { passive: true });
  updateScrollState();

  if (!reducedMotion.matches && "IntersectionObserver" in window) {
    document.documentElement.classList.add("motion-ready");
    const revealObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -8%", threshold: 0.08 });
    reveals.forEach((element) => revealObserver.observe(element));
  } else {
    reveals.forEach((element) => element.classList.add("is-visible"));
  }

  for (const video of videos) {
    const card = video.closest("[data-video-card]");
    video.addEventListener("play", () => {
      for (const other of videos) if (other !== video && !other.paused) other.pause();
      card?.classList.add("is-playing");
    });
    video.addEventListener("pause", () => card?.classList.remove("is-playing"));
    video.addEventListener("ended", () => card?.classList.remove("is-playing"));
  }

  if ("IntersectionObserver" in window) {
    const videoObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting && !entry.target.paused) entry.target.pause();
      }
    }, { threshold: 0.08 });
    videos.forEach((video) => videoObserver.observe(video));
  }

  addEventListener("pagehide", () => videos.forEach((video) => video.pause()));
})();
