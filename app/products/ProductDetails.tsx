"use client";

import { useRef } from "react";
import type { Product } from "../data/products";
import { ProductGallery } from "./ProductGallery";
import type { GalleryHandle } from "./ProductGallery";
import { ProductInformation, ProductPurchase } from "./ProductPurchase";

export function ProductDetails({ product, preview }: { product: Product; preview: string }) {
  const gallery = useRef<GalleryHandle>(null);
  return (
    <main className="product-layout">
      <div className="product-overview">
        <ProductGallery ref={gallery} product={product} preview={preview} />
        <ProductPurchase product={product} onSizeGuide={(source) => gallery.current?.openSizeChart(source)} />
      </div>
      <ProductInformation product={product} />
    </main>
  );
}
