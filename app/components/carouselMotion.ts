export type Direction = -1 | 1;

type Pose = { x: number; y: number; scale: number; layer: number };
type Slot = { slide: HTMLButtonElement; pose: Pose };
type MovingSlide = { slide: HTMLButtonElement; from: Pose; to: Pose };
export type Scene = { slides: MovingSlide[]; travel: number; mobile: boolean };

export function readScenes(stage: HTMLDivElement) {
  const mobile = window.matchMedia("(max-width: 800px)").matches;
  const slots = [-2, -1, 0, 1, 2].map((offset): Slot => {
    const slide = stage.querySelector<HTMLButtonElement>(`[data-offset="${offset}"]`)!;
    const style = getComputedStyle(slide);
    const matrix = new DOMMatrixReadOnly(style.transform);
    return {
      slide,
      pose: {
        x: matrix.m41,
        y: matrix.m42,
        scale: matrix.m11,
        layer: Number(style.zIndex),
      },
    };
  });

  const centerX = slots[2].pose.x;
  function scene(direction: Direction): Scene {
    const first = direction === 1 ? 1 : 0;
    return {
      slides: slots.slice(first, first + 4).map(({ slide, pose }, index) => ({
        slide,
        from: pose,
        to: slots[first + index - direction].pose,
      })),
      travel: Math.abs(slots[2 + direction].pose.x - centerX),
      mobile,
    };
  }

  return { [-1]: scene(-1), [1]: scene(1) };
}

function frame({ from, to }: MovingSlide, progress: number) {
  const mix = (start: number, end: number) => start + (end - start) * progress;
  return {
    transform: `translate3d(${mix(from.x, to.x)}px, ${mix(from.y, to.y)}px, 0) scale(${mix(from.scale, to.scale)})`,
    // Both ends of the track are already outside the product viewport.
    opacity: 1,
  };
}

function layerAt(scene: Scene, { from, to }: MovingSlide, progress: number) {
  if (progress === 0) return from.layer;
  if (progress === 1) return to.layer;
  if (from.layer === 0 || to.layer === 0) return 0;
  // Mobile bodies stay separated. Put the arriving shirt in front while
  // the neighbors are still at the sleeve-only edge of the composition.
  return scene.mobile || progress >= .5 ? to.layer : from.layer;
}

export function scrub(scene: Scene, progress: number) {
  for (const item of scene.slides) {
    const { transform } = frame(item, progress);
    Object.assign(item.slide.style, { transform, opacity: "1", zIndex: String(layerAt(scene, item, progress)) });
  }
}

export function clearScrub(scene: Scene, keepLayer = false) {
  for (const { slide } of scene.slides) {
    slide.style.removeProperty("transform");
    slide.style.removeProperty("opacity");
    if (!keepLayer) slide.style.removeProperty("z-index");
  }
}

export function play(scene: Scene, start: number, end: number, duration: number) {
  const timing: KeyframeAnimationOptions = {
    duration,
    fill: "both",
    easing: "cubic-bezier(.22, 1, .36, 1)",
  };
  const time = document.timeline.currentTime;
  const animations: Animation[] = [];
  let movement: Animation | undefined;
  for (const item of scene.slides) {
    const { slide, from, to } = item;
    const stable = layerAt(scene, item, (start + end) / 2);
    if (scene.mobile) slide.style.zIndex = String(stable);
    const transform = slide.animate([frame(item, start), frame(item, end)], timing);
    movement ??= transform;
    animations.push(transform);

    if (scene.mobile) continue;
    const earlier = layerAt(scene, item, start);
    const later = layerAt(scene, item, end);
    const switchOffset = (.5 - start) / (end - start);
    const layers: Keyframe[] = from.layer > 0 && to.layer > 0 &&
      earlier !== later && switchOffset > 0 && switchOffset < 1
      ? [
          { zIndex: earlier, offset: 0, easing: "step-end" },
          { zIndex: later, offset: switchOffset },
          { zIndex: later, offset: 1 },
        ]
      : [{ zIndex: stable, offset: 0 }, { zIndex: stable, offset: 1 }];
    animations.push(slide.animate(layers, timing));
  }
  if (time !== null) {
    for (const animation of animations) animation.startTime = time;
  }
  return {
    animations,
    progress: () => start + (end - start) * (movement?.effect?.getComputedTiming().progress ?? 0),
  };
}
