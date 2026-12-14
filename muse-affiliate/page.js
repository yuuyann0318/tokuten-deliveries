const dock = document.querySelector(".dock");
const firstCta = document.querySelector('[data-placement="hero"]');
const finalCta = document.querySelector('[data-placement="closing"]');

function updateDock() {
  const first = firstCta.getBoundingClientRect();
  const last = finalCta.getBoundingClientRect();
  dock.hidden = first.bottom >= 0 || last.top < window.innerHeight;
}

window.addEventListener("scroll", updateDock, { passive: true });
window.addEventListener("resize", updateDock);
window.addEventListener("pageshow", updateDock);
updateDock();
