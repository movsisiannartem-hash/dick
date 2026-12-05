"use client";

/* The original transparent photos have shared, pre-sized WebP versions. */
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react";
import { useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import type { Product } from "../data/products";

export function ProductGallery({ product, preview }: { product: Product; preview: string }) {
  const photos = [
    {
      src: product.image,
      srcSet: `${product.smallImage} 640w, ${product.mediumImage} 960w, ${product.image} 1280w, ${product.largeImage} 1920w`,
      thumbnail: product.backThumbnail,
      label: "Вид сзади",
    },
    { src: product.frontImage, srcSet: undefined, thumbnail: product.frontThumbnail, label: "Вид спереди" },
    ...(product.additionalPhotos ?? []).map((photo) => ({ ...photo, srcSet: undefined })),
  ];

  const [active, setActive] = useState(0);
  const [backDecoded, setBackDecoded] = useState(false);
  const desired = useRef(0);
  const images = useRef<(HTMLImageElement | null)[]>([]);
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);

  function decodeBack() {
    void images.current[0]?.decode().then(() => setBackDecoded(true), () => {});
  }

  useLayoutEffect(() => {
    if (images.current[0]?.complete) decodeBack();
  }, []);

  function select(index: number) {
    const next = (index + photos.length) % photos.length;
    const image = images.current[next];
    desired.current = next;
    if (!image) return;
    if (image.complete && image.naturalWidth) {
      setActive(next);
      return;
    }
    void image.decode().then(() => {
      if (desired.current === next) setActive(next);
    }, () => {
      if (desired.current === next) desired.current = active;
    });
  }

  function step(direction: -1 | 1) {
    select(desired.current + direction);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.pointerType === "mouse") {
      gesture.current = null;
      return;
    }
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    gesture.current = null;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) >= 38 && Math.abs(dx) > Math.abs(dy) * 1.35) step(dx < 0 ? 1 : -1);
  }

  return (
    <section className="product-gallery" aria-label="Фотографии футболки" aria-roledescription="галерея" onKeyDown={onKeyDown}>
      <div className="product-gallery-stage">
        <div className="product-photos" tabIndex={0} role="group" aria-label="Основное фото. Используйте стрелки для переключения"
          onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { gesture.current = null; }}>
          {!backDecoded && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="product-preview" data-active={active === 0} src={preview}
              width={1280} height={1379} alt="" aria-hidden="true" draggable={false} />
          )}
          {photos.map((photo, index) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={photo.src} ref={(image) => { images.current[index] = image; }}
              className={index === 0 ? "product-photo product-photo-back" : "product-photo"}
              data-active={index === active} aria-hidden={index !== active}
              src={photo.src} srcSet={photo.srcSet} sizes="(max-width: 700px) min(86vw, 460px), min(48vw, 530px)"
              width={1280} height={1379} draggable={false}
              fetchPriority={index === 0 ? "high" : "low"} decoding="async"
              onLoad={index === 0 ? decodeBack : undefined}
              alt={`${product.title}, ${photo.label.toLocaleLowerCase("ru")}`} />
          ))}
        </div>
        <button className="product-gallery-arrow product-gallery-prev" type="button" aria-label="Предыдущая фотография" onClick={() => step(-1)}>
          <ArrowLeftIcon weight="light" size={23} aria-hidden="true" />
        </button>
        <button className="product-gallery-arrow product-gallery-next" type="button" aria-label="Следующая фотография" onClick={() => step(1)}>
          <ArrowRightIcon weight="light" size={23} aria-hidden="true" />
        </button>
      </div>
      <div className="product-thumbnails" role="group" aria-label="Виды футболки">
        {photos.map((photo, index) => (
          <button key={photo.src} type="button" aria-label={photo.label} aria-pressed={index === active} onClick={() => select(index)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.thumbnail} alt="" width={134} height={144} draggable={false} />
          </button>
        ))}
      </div>
      <p className="visually-hidden" aria-live="polite">{photos[active].label} · {active + 1} из {photos.length}</p>
    </section>
  );
}
