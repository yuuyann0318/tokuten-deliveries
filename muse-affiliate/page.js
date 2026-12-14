const dock = document.querySelector(".dock");
const firstCta = document.querySelector('[data-placement="hero"]');
const finalCta = document.querySelector('[data-placement="closing"]');

function updateDock() {
  const first = firstCta.getBoundingClientRect();
  const last = finalCta.getBoundingClientRect();
  dock.hidden = first.bottom > 0 || last.top < window.innerHeight - 100;
}

window.addEventListener("scroll", updateDock, { passive: true });
window.addEventListener("resize", updateDock);
window.addEventListener("pageshow", updateDock);
document.addEventListener("toggle", updateDock, true);
updateDock();

const harmControls = document.querySelector(".harm-controls");
const harmButtons = Array.from(harmControls.querySelectorAll("button"));
const harmExamples = document.querySelectorAll(".harm-example");

function selectHarm(button) {
  for (const item of harmButtons) {
    item.setAttribute("aria-pressed", String(item === button));
  }
  for (const example of harmExamples) {
    example.hidden = example.id !== button.dataset.harm;
  }
}

for (const button of harmButtons) {
  button.setAttribute("aria-controls", button.dataset.harm);
  button.addEventListener("click", () => selectHarm(button));
}
selectHarm(harmButtons[0]);
harmControls.hidden = false;

const copy = document.querySelector(".copy-button");
if (navigator.clipboard) {
  const promptText = document.querySelector("#prompt-copy");
  const copyStatus = document.querySelector(".copy-status");
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(promptText.textContent);
      copyStatus.textContent = "コピーしました";
    } catch {
      copyStatus.textContent = "長押しで指示文を選択してコピーできます";
    }
  });
}
