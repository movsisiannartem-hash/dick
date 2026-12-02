/* eslint-disable @next/next/no-img-element -- transparent responsive assets are pre-generated. */
import type { Product } from "../data/products";

export type SlidePosition = "offstage-left" | "previous" | "active" | "next" | "offstage-right";

export function ProductSlide({
  product, position, preload, onActivate,
}: {
  product: Product;
  position: SlidePosition;
  preload: boolean;
  onActivate: () => void;
}) {
  const active = position === "active";
  const visible = position === "previous" || active || position === "next";
  const loadImage = visible || preload;

  return (
    <button
      className="product-slide"
      type="button"
      data-position={position}
      data-product={product.slug}
      aria-label={active ? `Открыть футболку ${product.title}` : `Показать футболку ${product.title}`}
      aria-current={active ? "true" : undefined}
      aria-hidden={visible ? undefined : true}
      inert={!visible}
      onClick={onActivate}
    >
      <img
        srcSet={loadImage ? `${product.smallImage} 640w, ${product.image} 1280w, ${product.largeImage} 1920w` : undefined}
        // Use the central size in every position so an incoming shirt keeps its decoded source.
        sizes="(max-width: 800px) min(88vw, 458px), min(34vw, 60svh)"
        src={loadImage ? product.image : undefined}
        width={1280}
        height={1379}
        alt=""
        draggable={false}
        fetchPriority={active ? "high" : visible ? "auto" : "low"}
      />
    </button>
  );
}
