"use client";

import { useCallback, useRef, useState } from "react";
import { CatalogGrid } from "../catalog/CatalogGrid";
import { products } from "../data/products";
import "../catalog/catalog.css";
import { CollectionCTA } from "./CollectionCTA";
import { Header } from "./Header";
import { ProductCarousel } from "./ProductCarousel";
import { heroIntroScript } from "./heroIntro";
import { dispatchStorefrontIntent } from "./storefrontIntent";

const catalogThemeScript = `
if (new URLSearchParams(location.search).get("catalog") === "black") {
  document.currentScript.parentElement.dataset.catalogTheme = "black";
}
`;

export function Hero() {
  const composition = useRef<HTMLDivElement>(null);
  const [carouselReady, setCarouselReady] = useState(false);
  const markCarouselReady = useCallback(() => setCarouselReady(true), []);

  return (
    <div className="signature" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: catalogThemeScript + heroIntroScript }} />
      <Header composition={composition} onAction={dispatchStorefrontIntent} />
      <main>
        <section className="hero" aria-labelledby="signature-title">
          <div ref={composition} className="hero-composition">
            <ProductCarousel
              onSelect={({ id, slug }) => dispatchStorefrontIntent({ action: "product", id, slug })}
              onReady={markCarouselReady}
            />
            <div className="hero-footer">
              <h1 id="signature-title" lang="en" tabIndex={-1}>Counter-Strike Collection</h1>
              <CollectionCTA />
            </div>
          </div>
        </section>
        <section id="catalog" className="catalog" aria-label="Каталог" tabIndex={-1}>
          <CatalogGrid products={products} carouselReady={carouselReady} />
        </section>
      </main>
    </div>
  );
}
