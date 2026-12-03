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

// Desktop edge shirts stop traveling as soon as they clear the clip.
const edgeTravel = .62;

function frame(scene: Scene, { from, to }: MovingSlide, progress: number) {
  const position = scene.mobile ? progress
    : to.layer === 0 ? Math.min(1, progress / edgeTravel)
    : from.layer === 0 ? Math.max(0, 1 - (1 - progress) / edgeTravel)
    : progress;
  const mix = (start: number, end: number) => start + (end - start) * position;
  return { transform: `translate3d(${mix(from.x, to.x)}px, ${mix(from.y, to.y)}px, 0) scale(${mix(from.scale, to.scale)})` };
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
    const { slide } = item;
    slide.style.transform = frame(scene, item, progress).transform;
    const layer = String(layerAt(scene, item, progress));
    if (slide.style.zIndex !== layer) slide.style.zIndex = layer;
    if ((item.from.layer === 0 || item.to.layer === 0) && !slide.style.opacity) slide.style.opacity = "1";
  }
}

export function clearScrub(scene: Scene) {
  for (const { slide } of scene.slides) {
    slide.style.removeProperty("transform");
    slide.style.removeProperty("opacity");
    slide.style.removeProperty("z-index");
  }
}

export function readProgress(scene: Scene) {
  const { slide, from, to } = scene.slides.find(({ from }) => from.layer === 2)!;
  const { m41 } = new DOMMatrixReadOnly(getComputedStyle(slide).transform);
  return Math.max(0, Math.min(1, (m41 - from.x) / (to.x - from.x)));
}

export function play(scene: Scene, start: number, end: number, duration: number) {
  const timing: KeyframeAnimationOptions = {
    duration,
    fill: "both",
    easing: "cubic-bezier(.32, .12, .38, 1)",
  };
  const time = document.timeline.currentTime;
  const animations: Animation[] = [];
  for (const item of scene.slides) {
    const { slide, from, to } = item;
    const edge = from.layer === 0 || to.layer === 0;
    const initialLayer = scene.mobile ? layerAt(scene, item, (start + end) / 2)
      : edge ? 0 : layerAt(scene, item, start);
    slide.style.zIndex = String(initialLayer);
    if (edge) slide.style.opacity = "1";
    const frames: Keyframe[] = [{ ...frame(scene, item, start), offset: 0 }];
    const clipPoint = from.layer === 0 ? 1 - edgeTravel : edgeTravel;
    const clipOffset = (clipPoint - start) / (end - start);
    if (!scene.mobile && edge && clipOffset > 0 && clipOffset < 1) {
      frames.push({ ...frame(scene, item, clipPoint), offset: clipOffset });
    }
    frames.push({ ...frame(scene, item, end), offset: 1 });
    const transform = slide.animate(frames, timing);
    animations.push(transform);

    if (scene.mobile || edge) continue;
    const later = layerAt(scene, item, end);
    const switchOffset = (.5 - start) / (end - start);
    if (switchOffset > 0 && switchOffset < 1) {
      animations.push(slide.animate([
        { zIndex: initialLayer, offset: 0, easing: "step-end" },
        { zIndex: later, offset: switchOffset },
        { zIndex: later, offset: 1 },
      ], timing));
    } else if (switchOffset === 0) {
      slide.style.zIndex = String(later);
    }
  }
  if (time !== null) {
    for (const animation of animations) animation.startTime = time;
  }
  return animations;
}
