/* eslint-disable @next/next/no-img-element -- transparent responsive assets are pre-generated. */
import type { Product } from "../data/products";

export type SlidePosition = "offstage-left" | "previous" | "active" | "next" | "offstage-right";

export function ProductSlide({
  product, position, offset, onActivate,
}: {
  product: Product;
  position: SlidePosition;
  offset: number;
  onActivate: () => void;
}) {
  const active = position === "active";
  const visible = position === "previous" || active || position === "next";
  const loadImage = Math.abs(offset) <= 2;

  return (
    <button
      className="product-slide"
      type="button"
      data-position={position}
      data-offset={offset}
      data-product={product.slug}
      aria-label={active ? `Открыть футболку ${product.title}` : `Показать футболку ${product.title}`}
      aria-current={active ? "true" : undefined}
      aria-hidden={visible ? undefined : true}
      inert={!visible}
      onClick={onActivate}
    >
      <img
        srcSet={`${product.smallImage} 640w, ${product.image} 1280w, ${product.largeImage} 1920w`}
        // Use the central size in every position so an incoming shirt keeps its decoded source.
        sizes="(max-width: 800px) min(88vw, 458px), min(34vw, 60svh)"
        src={product.image}
        loading={loadImage ? "eager" : "lazy"}
        width={1280}
        height={1379}
        alt=""
        draggable={false}
        fetchPriority={active ? "high" : visible ? "auto" : "low"}
      />
    </button>
  );
}
