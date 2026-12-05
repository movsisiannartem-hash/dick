/* eslint-disable @next/next/no-img-element -- shared static thumbnails. */
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react";
import type { ProductPhoto } from "./productPhotos";

export function GalleryArrows({ step }: { step: (direction: -1 | 1) => void }) {
  return (
    <>
      <button className="product-gallery-arrow product-gallery-prev" type="button" aria-label="Предыдущая фотография" onClick={() => step(-1)}>
        <ArrowLeftIcon weight="light" size={23} aria-hidden="true" />
      </button>
      <button className="product-gallery-arrow product-gallery-next" type="button" aria-label="Следующая фотография" onClick={() => step(1)}>
        <ArrowRightIcon weight="light" size={23} aria-hidden="true" />
      </button>
    </>
  );
}

export function GalleryThumbnails({ photos, active, select }: {
  photos: readonly ProductPhoto[];
  active: number;
  select: (index: number) => void;
}) {
  return (
    <div className="product-thumbnails" role="group" aria-label="Изображения товара">
      {photos.map((photo, index) => (
        <button key={photo.src} type="button" aria-label={photo.label} aria-pressed={index === active} onClick={() => select(index)}>
          <img src={photo.thumbnail} alt="" width={134} height={144} draggable={false} />
        </button>
      ))}
    </div>
  );
}
