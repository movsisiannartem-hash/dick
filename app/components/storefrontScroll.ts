import type { MouseEvent } from "react";

export function isSameTabClick(event: MouseEvent<HTMLAnchorElement>) {
  return !event.defaultPrevented && event.button === 0
    && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function scrollBehavior(): ScrollBehavior {
  return matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
}

export function scrollToCatalog() {
  const section = document.getElementById("catalog");
  if (!section) return;

  if (location.hash !== "#catalog") history.pushState(history.state, "", "#catalog");
  section.focus({ preventScroll: true });
  const headerHeight = document.querySelector<HTMLElement>(".header")?.offsetHeight ?? 0;
  window.scrollTo({
    top: window.scrollY + section.getBoundingClientRect().top - headerHeight,
    behavior: scrollBehavior(),
  });
}

export function scrollToTop() {
  if (location.hash) history.pushState(history.state, "", location.pathname + location.search);
  document.getElementById("signature-title")?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: scrollBehavior() });
}
