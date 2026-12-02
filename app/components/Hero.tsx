"use client";

import { CollectionCTA } from "./CollectionCTA";
import { Header } from "./Header";
import { ProductCarousel } from "./ProductCarousel";
import { dispatchStorefrontIntent } from "./storefrontIntent";

export function Hero() {
  return (
    <div className="signature">
      <Header onAction={dispatchStorefrontIntent} />
      <main className="hero">
        <ProductCarousel onSelect={({ id, slug }) => dispatchStorefrontIntent({ action: "product", id, slug })} />
        <div className="hero-footer">
          <h1 lang="en">Counter-Strike Collection</h1>
          <CollectionCTA onClick={() => dispatchStorefrontIntent({ action: "current-collection" })} />
        </div>
      </main>
    </div>
  );
}
