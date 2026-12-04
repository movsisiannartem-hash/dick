export type Direction = -1 | 1;

type Pose = { x: number; y: number; scale: number; layer: number };
type Slot = { slide: HTMLButtonElement; pose: Pose };
type MovingSlide = { slide: HTMLButtonElement; from: Pose; to: Pose; edge?: Direction };
export type Scene = {
  slides: MovingSlide[];
  travel: number;
  mobile: boolean;
  shirtWidth: number;
  clipRadius: number;
  feather: number;
};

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
  const shirtWidth = Number.parseFloat(getComputedStyle(slots[2].slide).width);
  const clipRadius = stage.querySelector(".carousel-products")!.getBoundingClientRect().width / 2;
  const logoRadius = stage.querySelector(".hero-logo")!.getBoundingClientRect().width / 2;
  function scene(direction: Direction): Scene {
    const first = direction === 1 ? 1 : 0;
    const opposite = direction === 1 ? -1 : 1;
    return {
      slides: slots.slice(first, first + 4).map(({ slide, pose: from }, index) => {
        const to = slots[first + index - direction].pose;
        const edge = from.layer === 0 ? direction : to.layer === 0 ? opposite : undefined;
        return { slide, from, to, edge: mobile ? undefined : edge };
      }),
      travel: Math.abs(slots[2 + direction].pose.x - centerX),
      mobile,
      shirtWidth,
      clipRadius,
      // Fade only where the white wordmark can no longer sit behind the fabric.
      feather: mobile ? 0 : Math.max(0, Math.min(46, clipRadius - logoRadius - 2)),
    };
  }

  return { [-1]: scene(-1), [1]: scene(1) };
}

// Desktop edge shirts stop traveling as soon as they clear the clip.
const edgeTravel = .62;
const featherRamp = .18;

function frame(scene: Scene, { from, to, edge }: MovingSlide, progress: number) {
  const position = scene.mobile ? progress
    : to.layer === 0 ? Math.min(1, progress / edgeTravel)
    : from.layer === 0 ? Math.max(0, 1 - (1 - progress) / edgeTravel)
    : progress;
  const mix = (start: number, end: number) => start + (end - start) * position;
  const distance = edge ? to.layer === 0 ? position : 1 - position : 0;
  const x = mix(from.x, to.x);
  const scale = mix(from.scale, to.scale) * (1 - .035 * distance);
  const transform = `translate3d(${x}px, ${mix(from.y, to.y)}px, 0) scale(${scale})`;
  if (!edge || !scene.feather) return { transform };

  const center = x + scene.shirtWidth / 2;
  const feather = scene.feather * Math.min(1, distance / featherRamp);
  const clear = scene.shirtWidth / 2 + (scene.clipRadius - edge * center - Math.min(2, distance * 10)) / scale;
  return {
    transform,
    "--edge-solid": `${clear - feather / scale}px`,
    "--edge-clear": `${clear}px`,
  };
}

function markEdge(scene: Scene, { slide, edge }: MovingSlide) {
  if (edge && scene.feather) slide.dataset.exitSide = edge === -1 ? "left" : "right";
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
    const pose = frame(scene, item, progress);
    markEdge(scene, item);
    slide.style.transform = pose.transform;
    if (pose["--edge-solid"]) {
      slide.style.setProperty("--edge-solid", pose["--edge-solid"]);
      slide.style.setProperty("--edge-clear", pose["--edge-clear"]);
    }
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
    delete slide.dataset.exitSide;
    slide.style.removeProperty("--edge-solid");
    slide.style.removeProperty("--edge-clear");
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
    markEdge(scene, item);
    const frames: Keyframe[] = [{ ...frame(scene, item, start), offset: 0 }];
    if (!scene.mobile && edge) {
      const points = [featherRamp, .5, 1]
        .map((point) => from.layer === 0 ? 1 - point * edgeTravel : point * edgeTravel)
        .map((progress) => ({ progress, offset: (progress - start) / (end - start) }))
        .filter(({ offset }) => offset > 0 && offset < 1)
        .sort((a, b) => a.offset - b.offset);
      for (const { progress, offset } of points) frames.push({ ...frame(scene, item, progress), offset });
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
