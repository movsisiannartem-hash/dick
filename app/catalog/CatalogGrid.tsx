/* eslint-disable @next/next/no-img-element -- the static export uses shared, pre-sized WebP files. */
"use client";

import { useEffect, useRef, useState } from "react";
import type { Product } from "../data/products";

const sizes = [
  "(max-width: 639px) min(460px, calc(100vw - 2 * clamp(20px, 5.75vw, 28px)))",
  "(max-width: 1099px) min(clamp(320px, calc(864px - 49.5vw), 380px), calc((100vw - 2 * clamp(40px, 4vw, 64px) - clamp(24px, 2.5vw, 40px)) / 2))",
  "calc((min(100vw, 1536px) - 2 * clamp(40px, 4vw, 64px) - 2 * clamp(24px, 2.5vw, 40px)) / 3)",
].join(", ");

const priceFormat = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});

export function CatalogGrid({ products }: { products: readonly Product[] }) {
  const grid = useRef<HTMLUListElement>(null);
  const firstBack = useRef<HTMLImageElement>(null);
  const [visibleImages, setVisibleImages] = useState<ReadonlySet<string>>(() => new Set());
  const [frontReady, setFrontReady] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const frontImage = products[0]?.frontImage;

  useEffect(() => {
    const photos = grid.current?.querySelectorAll<HTMLElement>("[data-catalog-image]");
    if (!photos?.length) return;
    if (!("IntersectionObserver" in window)) {
      setVisibleImages(new Set(products.map(({ id }) => id)));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      const visible: string[] = [];
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        const id = (target as HTMLElement).dataset.catalogImage;
        if (id) visible.push(id);
        observer.unobserve(target);
      }
      if (visible.length) setVisibleImages((previous) => new Set([...previous, ...visible]));
    }, { rootMargin: "96px 0px" });
    photos.forEach((photo) => observer.observe(photo));
    return () => observer.disconnect();
  }, [products]);

  useEffect(() => {
    const back = firstBack.current;
    if (!frontImage || !back) return;
    const source = frontImage;

    const pointer = matchMedia("(hover: hover) and (pointer: fine)");
    const front = new Image();
    front.fetchPriority = "low";
    let disposed = false;

    async function prepareFront() {
      if (!pointer.matches) {
        setHoveredId(null);
        return;
      }
      if (!back?.complete) return;
      front.src ||= source;
      try {
        await front.decode();
      } catch {
        return;
      }
      if (!disposed) setFrontReady(true);
    }

    back.addEventListener("load", prepareFront);
    back.addEventListener("error", prepareFront);
    pointer.addEventListener("change", prepareFront);
    void prepareFront();

    return () => {
      disposed = true;
      back.removeEventListener("load", prepareFront);
      back.removeEventListener("error", prepareFront);
      pointer.removeEventListener("change", prepareFront);
    };
  }, [frontImage]);

  return (
    <ul ref={grid} className="catalog-grid" role="list">
      {products.map((product, index) => {
        const shouldLoad = index === 0 || visibleImages.has(product.id);
        const image = (
          <img
            ref={index === 0 ? firstBack : undefined}
            className="catalog-back"
            src={product.image}
            srcSet={`${product.smallImage} 640w, ${product.mediumImage} 960w, ${product.image} 1280w, ${product.largeImage} 1920w`}
            sizes={sizes}
            width={1280}
            height={1379}
            fetchPriority={index === 0 ? "high" : undefined}
            decoding="async"
            alt={`Футболка ${product.title}, вид сзади, принт с ${product.player}`}
            draggable={false}
          />
        );
        return (
          <li key={product.id} className="catalog-card">
            <article
              onPointerEnter={(event) => {
                const back = event.currentTarget.querySelector<HTMLImageElement>(".catalog-back");
                if (event.pointerType === "mouse" && back?.complete && back.naturalWidth) setHoveredId(product.id);
              }}
              onPointerLeave={() => setHoveredId((id) => id === product.id ? null : id)}
            >
              <div className="catalog-photos" data-catalog-image={index === 0 ? undefined : product.id}
                data-front={frontReady && hoveredId === product.id}>
                {shouldLoad ? image : <noscript>{image}</noscript>}
                {shouldLoad && frontReady && (
                  <img
                    className="catalog-front"
                    src={product.frontImage}
                    width={960}
                    height={1034}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                  />
                )}
              </div>
              <div className="catalog-details">
                <h2 lang="en">{product.title}</h2>
                <p className="catalog-player">{product.player}</p>
                <p className="catalog-price">{priceFormat.format(product.price)}</p>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
