import type { Direction } from "./carouselMotion";

const decoding = new WeakMap<HTMLImageElement, Promise<boolean>>();

function imageAt(stage: HTMLDivElement, offset: number) {
  return stage.querySelector<HTMLImageElement>(`[data-offset="${offset}"] img`)!;
}

function ready(image: HTMLImageElement) {
  return image.complete && image.naturalWidth > 0;
}

function load(image: HTMLImageElement, priority: "auto" | "low") {
  if (image.dataset.src && priority === "auto" && !ready(image)) image.fetchPriority = "auto";
  const pending = decoding.get(image);
  if (pending) return pending;
  if (image.dataset.src && !image.hasAttribute("src")) {
    image.srcset = image.dataset.srcset!;
    image.src = image.dataset.src;
  }
  const request = image.decode().then(() => true, () => {
    if (image.dataset.src && image.complete && !ready(image)) {
      image.removeAttribute("srcset");
      image.removeAttribute("src");
    }
    return ready(image);
  }).finally(() => decoding.delete(image));
  decoding.set(image, request);
  return request;
}

function stepImages(stage: HTMLDivElement, direction: Direction) {
  return [-1, 0, 1, 2 * direction].map((offset) => imageAt(stage, offset));
}

export function stepImagesReady(stage: HTMLDivElement, direction: Direction) {
  return stepImages(stage, direction).every(ready);
}

export async function prepareStepImages(stage: HTMLDivElement, direction: Direction) {
  const images = stepImages(stage, direction);
  await load(images[1], "auto");
  if (!stage.isConnected) return false;
  const results = await Promise.all(images.map((image) => load(image, "auto")));
  return results.every(Boolean);
}

export function warmCarouselImages(stage: HTMLDivElement, onVisibleImagesReady: () => void) {
  const images = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((offset) => imageAt(stage, offset));
  let cancelled = false;
  let timer: ReturnType<typeof setTimeout>;

  function warmLater(offsets: number[]) {
    const [next, ...rest] = offsets;
    if (cancelled || next === undefined) return;
    timer = setTimeout(() => {
      void load(images[next + 4], "low").then(() => warmLater(rest));
    }, 750);
  }

  void (async () => {
    await load(images[4], "auto");
    if (cancelled) return;
    await Promise.all([load(images[3], "auto"), load(images[5], "auto")]);
    if (cancelled) return;
    onVisibleImagesReady();
    await Promise.all([load(images[2], "low"), load(images[6], "low")]);
    warmLater([3, -3, 4, -4]);
  })();

  return () => {
    cancelled = true;
    clearTimeout(timer);
  };
}
