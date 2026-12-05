"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { CatalogGrid } from "../catalog/CatalogGrid";
import { productHref, products } from "../data/products";
import "../catalog/catalog.css";
import { AboutEgo } from "./AboutEgo";
import { CollectionCTA } from "./CollectionCTA";
import { Header } from "./Header";
import { ProductCarousel } from "./ProductCarousel";
import { SignatureFooter } from "./SignatureFooter";
import { heroIntroScript } from "./heroIntro";
import { storefrontViewportScript } from "./storefrontViewport";
import { dispatchStorefrontIntent } from "./storefrontIntent";
import { readStorefrontEntry, rememberStorefrontEntry } from "./storefrontHistory";

const catalogThemeScript = `
if (new URLSearchParams(location.search).get("catalog") === "black") {
  document.currentScript.parentElement.dataset.catalogTheme = "black";
}
`;

export function Hero() {
  const composition = useRef<HTMLDivElement>(null);
  const [carouselReady, setCarouselReady] = useState(false);
  const markCarouselReady = useCallback(() => setCarouselReady(true), []);

  useLayoutEffect(() => {
    const saved = readStorefrontEntry();
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (saved && navigation?.type === "back_forward") {
      window.scrollTo({ top: saved.y, behavior: "instant" });
    }
  }, []);

  return (
    <div className="signature" id="top" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: catalogThemeScript + storefrontViewportScript + heroIntroScript }} />
      <Header composition={composition} onAction={dispatchStorefrontIntent} />
      <main>
        <div className="hero-boundary">
          <div className="hero-stage">
            <section className="hero" aria-labelledby="signature-title">
              <div ref={composition} className="hero-composition">
                <ProductCarousel onSelect={({ slug }) => {
                  rememberStorefrontEntry();
                  window.location.assign(productHref(slug));
                }} onReady={markCarouselReady} />
                <div className="hero-footer">
                  <h1 id="signature-title" lang="en" tabIndex={-1}>Counter-Strike Collection</h1>
                  <CollectionCTA />
                </div>
              </div>
            </section>
          </div>
        </div>
        <section id="catalog" className="catalog" aria-label="Каталог" tabIndex={-1}>
          <CatalogGrid products={products} carouselReady={carouselReady} />
        </section>
        <AboutEgo />
      </main>
      <SignatureFooter />
    </div>
  );
}
