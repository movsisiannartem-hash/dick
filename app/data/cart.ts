"use client";

import { useSyncExternalStore } from "react";
import { products, shirtSizes } from "./products";
import type { Product, ShirtSize } from "./products";

type CartLine = {
  id: string;
  title: string;
  player: string;
  size: ShirtSize;
  quantity: number;
  price: number;
  image: string;
};

const key = "ego:cart";
const eventName = "ego:cart-change";
let inMemory: CartLine[] | undefined;

function readCart(): CartLine[] {
  if (inMemory) return inMemory;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter((line): line is CartLine => line
      && products.some(({ id }) => id === line.id)
      && shirtSizes.includes(line.size)
      && Number.isSafeInteger(line.quantity) && line.quantity > 0);
  } catch {
    return [];
  }
}

export function addToCart(product: Product, size: ShirtSize) {
  const lines = readCart();
  const existing = lines.find((line) => line.id === product.id && line.size === size);
  const updated = {
    id: product.id,
    title: product.title,
    player: product.player,
    size,
    quantity: (existing?.quantity ?? 0) + 1,
    price: product.price,
    image: product.smallImage,
  };

  const next = existing ? lines.map((line) => line === existing ? updated : line) : [...lines, updated];
  try {
    localStorage.setItem(key, JSON.stringify(next));
    inMemory = undefined;
  } catch {
    inMemory = next;
  }
  window.dispatchEvent(new Event(eventName));
}

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) onChange();
  }

  window.addEventListener(eventName, onChange);
  window.addEventListener("storage", onStorage);
  window.addEventListener("pageshow", onChange);
  return () => {
    window.removeEventListener(eventName, onChange);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pageshow", onChange);
  };
}

function quantity() {
  return readCart().reduce((total, { quantity }) => total + quantity, 0);
}

const serverQuantity = () => 0;

export function useCartQuantity() {
  return useSyncExternalStore(subscribe, quantity, serverQuantity);
}
