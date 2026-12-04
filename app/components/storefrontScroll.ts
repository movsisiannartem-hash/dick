function scrollBehavior(): ScrollBehavior {
  return matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
}

export function scrollToCatalog() {
  const section = document.getElementById("catalog");
  if (!section) return;

  if (location.hash !== "#catalog") history.pushState(history.state, "", "#catalog");
  section.focus({ preventScroll: true });
  section.scrollIntoView({ block: "start", behavior: scrollBehavior() });
}

export function scrollToTop() {
  if (location.hash) history.pushState(history.state, "", location.pathname + location.search);
  document.getElementById("signature-title")?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: scrollBehavior() });
}
