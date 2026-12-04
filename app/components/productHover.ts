const hoverMode = process.env.NEXT_PUBLIC_EGO_PRODUCT_MOTION === "inertial" ? "inertial" : "scale";

export function attachProductHover(stage: HTMLDivElement, canHover: () => boolean) {
  const pointer = matchMedia("(min-width: 801px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  let slide: HTMLButtonElement | null = null;
  let visual: HTMLElement | null = null;
  let frame = 0;
  let previousTime = 0;
  let target = 0;
  let amount = 0;
  let tilt = 0;
  let hovering = false;

  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    target = amount = tilt = 0;
    hovering = false;
    visual?.style.removeProperty("transform");
    if (slide) {
      delete slide.dataset.hoverMode;
      delete slide.dataset.productHover;
    }
    slide = visual = null;
  }

  function tick(time: number) {
    if (!visual) return;
    if (!canHover()) {
      reset();
      return;
    }
    const blend = 1 - Math.exp(-Math.min(32, time - (previousTime || time - 16)) / (hovering ? 100 : 125));
    previousTime = time;
    const goal = hovering ? 1 : 0;
    amount += (goal - amount) * blend;
    tilt += (target - tilt) * blend;
    if (Math.abs(goal - amount) < .008 && Math.abs(target - tilt) < .008) {
      frame = previousTime = 0;
      if (!hovering) {
        reset();
        return;
      }
      amount = goal;
      tilt = target;
    } else {
      frame = requestAnimationFrame(tick);
    }
    visual.style.transform = `perspective(1250px) translateX(${2.5 * tilt}px) rotateY(${2.5 * tilt}deg) scale(${1 + .015 * amount})`;
  }

  function leave() {
    if (!hovering || !slide) return;
    hovering = false;
    target = 0;
    delete slide.dataset.productHover;
    if (hoverMode === "inertial" && !frame) frame = requestAnimationFrame(tick);
  }

  function move(event: PointerEvent) {
    if (event.pointerType !== "mouse" || !pointer.matches || event.buttons || !canHover()) return;

    const active = (event.target as Element).closest<HTMLButtonElement>('.product-slide[data-position="active"]');
    if (!active) {
      leave();
      return;
    }
    if (active !== slide) {
      reset();
      slide = active;
      visual = active.querySelector(".product-visual");
      slide.dataset.hoverMode = hoverMode;
    }
    hovering = true;
    active.dataset.productHover = "";
    if (hoverMode === "scale") return;

    // The button represents the static hit shape. Its image never receives pointer events.
    const box = active.getBoundingClientRect();
    target = Math.max(-1, Math.min(1, (event.clientX - box.left) / box.width * 2 - 1));
    if (!frame) frame = requestAnimationFrame(tick);
  }

  stage.addEventListener("pointermove", move, { passive: true });
  stage.addEventListener("pointerleave", leave);
  pointer.addEventListener("change", reset);
  window.addEventListener("blur", reset);

  return {
    reset,
    dispose() {
      reset();
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", leave);
      pointer.removeEventListener("change", reset);
      window.removeEventListener("blur", reset);
    },
  };
}
