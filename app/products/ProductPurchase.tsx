"use client";

import { ArrowUpRightIcon, CheckIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { addToCart } from "../data/cart";
import { priceFormat } from "../data/products";
import type { Product, ShirtSize } from "../data/products";

export function ProductPurchase({ product, onSizeGuide }: { product: Product; onSizeGuide: (source: HTMLElement) => void }) {
  const [size, setSize] = useState<ShirtSize | null>(null);
  const [missingSize, setMissingSize] = useState(false);
  const [added, setAdded] = useState(false);
  const confirmationTimer = useRef<number | undefined>(undefined);
  const firstSize = useRef<HTMLInputElement>(null);
  useEffect(() => () => window.clearTimeout(confirmationTimer.current), []);

  return (
    <section className="product-purchase" aria-labelledby="product-title">
      <h1 id="product-title" lang="en">{product.title}</h1>
      <p className="product-player">{product.player}</p>
      <p className="product-price">{priceFormat.format(product.price)}</p>

      <form className="product-order" onSubmit={(event) => {
        event.preventDefault();
        if (!size) {
          setMissingSize(true);
          firstSize.current?.focus({ preventScroll: true });
          return;
        }
        addToCart(product, size);
        window.clearTimeout(confirmationTimer.current);
        setAdded(true);
        confirmationTimer.current = window.setTimeout(() => setAdded(false), 1300);
      }}>
        <div className="product-size-header">
          <span id="product-size-label">Размер</span>
          <button className="size-guide-link" type="button" aria-haspopup="dialog" aria-controls="product-lightbox"
            onClick={(event) => onSizeGuide(event.currentTarget)}>Размерная сетка</button>
        </div>
        <div className="product-sizes" role="radiogroup" aria-labelledby="product-size-label"
          aria-invalid={missingSize || undefined} aria-describedby={missingSize ? "product-size-error" : undefined}>
          {product.sizes.map((option, index) => (
            <label key={option}>
              <input ref={index === 0 ? firstSize : undefined} type="radio" name="size" value={option} checked={size === option} onChange={() => {
                setSize(option);
                setMissingSize(false);
                window.clearTimeout(confirmationTimer.current);
                setAdded(false);
              }} />
              <span>{option}</span>
            </label>
          ))}
        </div>
        {missingSize && <p className="product-size-error" id="product-size-error" role="alert">Выберите размер</p>}
        <button className="product-buy" type="submit">
          {added ? "Добавлено" : "В корзину"}
          {added
            ? <CheckIcon size={22} weight="light" aria-hidden="true" />
            : <ArrowUpRightIcon size={22} weight="light" aria-hidden="true" />}
        </button>
        <div className="visually-hidden" role="status" aria-atomic="true">
          {added && "Добавлено в корзину"}
        </div>
      </form>
    </section>
  );
}

export function ProductInformation({ product }: { product: Product }) {
  const information = [
    { title: "Описание", text: product.description ?? `Футболка EGO с принтом ${product.player} на спине и логотипом EGO спереди.` },
    { title: "Состав и уход", text: product.care },
    { title: "Доставка и возврат", text: product.delivery },
  ];

  return (
    <div className="product-information">
      {information.map(({ title, text }) => (
        <details key={title}>
          <summary>{title}<span className="product-information-icon" aria-hidden="true" /></summary>
          <p>{text ?? "Информация уточняется."}</p>
        </details>
      ))}
    </div>
  );
}
