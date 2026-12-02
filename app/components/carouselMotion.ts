export type Direction = -1 | 1;

type Pose = { x: number; y: number; scale: number; opacity: number; layer: number };
type Slot = { slide: HTMLButtonElement; pose: Pose };
type MovingSlide = { slide: HTMLButtonElement; from: Pose; to: Pose; fade?: number };
export type Scene = { slides: MovingSlide[]; travel: number; mobile: boolean };

export function readScenes(stage: HTMLDivElement) {
  const mobile = window.matchMedia("(max-width: 800px)").matches;
  const logo = stage.querySelector<HTMLImageElement>(".hero-logo")!.getBoundingClientRect();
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
        opacity: Number(style.opacity),
        layer: Number(style.zIndex),
      },
    };
  });

  const width = slots[2].slide.offsetWidth;
  const centerX = slots[2].pose.x;
  function fadeWindow(from: Pose, to: Pose) {
    if (mobile || from.opacity === to.opacity) return undefined;
    const outside = Math.max(Math.abs(from.x - centerX), Math.abs(to.x - centerX));
    const inside = Math.min(Math.abs(from.x - centerX), Math.abs(to.x - centerX));
    // At the wordmark's height, the shoulder cutout extends at most 37%
    // of the scaled image width from its center. Fade only past that edge.
    const clearOfLogo = logo.width / 2 + width * from.scale * .37 + 1;
    return Math.max(.85, Math.min(1, (clearOfLogo - inside) / (outside - inside)));
  }

  function scene(direction: Direction): Scene {
    const first = direction === 1 ? 1 : 0;
    return {
      slides: slots.slice(first, first + 4).map(({ slide, pose }, index) => {
        const to = slots[first + index - direction].pose;
        return { slide, from: pose, to, fade: fadeWindow(pose, to) };
      }),
      travel: Math.abs(slots[2 + direction].pose.x - centerX),
      mobile,
    };
  }

  return { [-1]: scene(-1), [1]: scene(1) };
}

function frame({ from, to, fade }: MovingSlide, progress: number) {
  const mix = (start: number, end: number) => start + (end - start) * progress;
  const edgeProgress = from.opacity === 0 ? 1 - progress : progress;
  // Mobile's two outside slots are fully outside the existing stage clip.
  const opacity = fade === undefined || edgeProgress < fade ? 1
    : edgeProgress >= 1 ? 0
    : (1 - edgeProgress) / (1 - fade);
  return {
    transform: `translate3d(${mix(from.x, to.x)}px, ${mix(from.y, to.y)}px, 0) scale(${mix(from.scale, to.scale)})`,
    opacity,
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
    const { transform, opacity } = frame(item, progress);
    Object.assign(item.slide.style, { transform, opacity: String(opacity), zIndex: String(layerAt(scene, item, progress)) });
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
    const { slide, from, to, fade } = item;
    const knee = fade === undefined ? undefined : from.opacity === 0 ? 1 - fade : fade;
    const offset = knee === undefined ? -1 : (knee - start) / (end - start);
    const frames: Keyframe[] = [{ ...frame(item, start), offset: 0 }];
    if (knee !== undefined && offset > 0 && offset < 1) frames.push({ ...frame(item, knee), offset });
    frames.push({ ...frame(item, end), offset: 1 });
    const stable = layerAt(scene, item, (start + end) / 2);
    if (scene.mobile) slide.style.zIndex = String(stable);
    const transform = slide.animate(frames, timing);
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
