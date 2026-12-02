import { useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";
import { initialProductIndex, products } from "../data/products";
import type { Product } from "../data/products";
import { CarouselControls } from "./CarouselControls";
import { HeroBrandLogo } from "./HeroBrandLogo";
import { ProductSlide, type SlidePosition } from "./ProductSlide";

function wrap(index: number) {
  return (index + products.length) % products.length;
}

function positionFor(offset: number): SlidePosition {
  if (offset === 0) return "active";
  if (offset === -1) return "previous";
  if (offset === 1) return "next";
  return offset < 0 ? "offstage-left" : "offstage-right";
}

export function ProductCarousel({ onSelect }: { onSelect: (product: Product) => void }) {
  const [activeIndex, setActiveIndex] = useState(initialProductIndex);
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);
  const suppressClick = useRef(false);

  function step(offset: -1 | 1) {
    setActiveIndex((index) => wrap(index + offset));
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      if ((event.target as HTMLElement).closest(".product-slide")) {
        event.currentTarget.focus({ preventScroll: true });
      }
      step(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    suppressClick.current = false;
    if (!event.isPrimary || event.pointerType === "mouse") return;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function endSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (!start || start.id !== event.pointerId) return;
    gesture.current = null;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < 34 || Math.abs(dx) <= Math.abs(dy) * 1.25) return;

    suppressClick.current = true;
    step(dx < 0 ? 1 : -1);
  }

  function guardClick(event: MouseEvent<HTMLDivElement>) {
    if (event.detail === 0 || !suppressClick.current) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClick.current = false;
  }

  return (
    <section className="carousel" aria-label="Футболки коллекции" aria-roledescription="карусель" tabIndex={-1} onKeyDown={onKeyDown}>
      <div
        className="carousel-stage"
        onPointerDown={startSwipe}
        onPointerUp={endSwipe}
        onPointerCancel={(event) => {
          if (gesture.current?.id === event.pointerId) gesture.current = null;
        }}
        onClickCapture={guardClick}
      >
        <HeroBrandLogo />
        {products.map((product, index) => {
          const offset = wrap(index - activeIndex + 4) - 4;
          const position = positionFor(offset);
          return (
            <ProductSlide
              key={product.id}
              product={product}
              position={position}
              preload={Math.abs(offset) === 2}
              onActivate={() => {
                if (position === "active") onSelect(product);
                if (position === "previous") step(-1);
                if (position === "next") step(1);
              }}
            />
          );
        })}
      </div>
      <CarouselControls onStep={step} />
      <p className="visually-hidden" aria-live="polite" aria-atomic="true">
        {products[activeIndex].title} · {activeIndex + 1} из {products.length}
      </p>
    </section>
  );
}
