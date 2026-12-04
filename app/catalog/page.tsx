import type { Metadata } from "next";
import { Header } from "../components/Header";
import { products } from "../data/products";
import { CatalogGrid } from "./CatalogGrid";
import "./catalog.css";

export const metadata: Metadata = {
  title: "Каталог — EGO",
  description: "Девять футболок из коллекции EGO Counter-Strike.",
  alternates: { canonical: "https://movsisiannartem-hash.github.io/dick/catalog/" },
};

export default function CatalogPage() {
  const count = products.length;
  const category = new Intl.PluralRules("ru").select(count);
  const noun = category === "one" ? "модель" : category === "few" ? "модели" : "моделей";

  return (
    <>
      <Header showHomeLink />
      <main className="catalog">
        <div className="catalog-heading">
          <h1>Каталог</h1>
          <p>{count} {noun}</p>
        </div>
        <CatalogGrid products={products} />
      </main>
    </>
  );
}
