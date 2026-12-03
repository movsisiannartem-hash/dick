// This inline script runs before the first screen is painted, independently of hydration.
export const heroIntroScript = `
(() => {
  const hero = document.currentScript?.parentElement;
  if (!hero) return;

  try {
    const key = "ego-signature-intro";
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "seen");
  } catch {
    return;
  }

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (motion.matches || navigator.connection?.saveData) return;

  const listeners = new AbortController();
  const options = { capture: true, passive: true, signal: listeners.signal };
  const timeout = setTimeout(finish, 1200);
  function finish() {
    delete hero.dataset.heroIntro;
    clearTimeout(timeout);
    listeners.abort();
  }

  for (const event of ["pointerdown", "keydown", "focusin", "click", "wheel"]) {
    document.addEventListener(event, finish, options);
  }
  const width = innerWidth;
  window.addEventListener("resize", () => {
    if (innerWidth !== width) finish();
  }, options);
  window.addEventListener("pagehide", finish, options);
  motion.addEventListener("change", finish, options);
  hero.addEventListener("animationend", (event) => {
    if (event.target.matches(".collection-cta")) finish();
  }, options);
  hero.dataset.heroIntro = "";
})();
`;
