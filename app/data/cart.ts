"use client";

import { useSyncExternalStore } from "react";
import { products, shirtSizes } from "./products";
import type { Product, ShirtSize } from "./products";

export type CartLine = {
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
const empty: readonly CartLine[] = [];
let cached: CartLine[] = [];
let cachedStorage: string | null | undefined;

function readCart(): readonly CartLine[] {
  if (inMemory) return inMemory;
  try {
    const raw = localStorage.getItem(key);
    if (raw === cachedStorage) return cached;
    cachedStorage = raw;
    const saved: unknown = JSON.parse(raw ?? "[]");
    cached = Array.isArray(saved) ? saved.flatMap((line) => {
      const product = products.find(({ id }) => id === line?.id);
      if (!product || !shirtSizes.includes(line.size)
        || !Number.isSafeInteger(line.quantity) || line.quantity < 1) return [];
      return [{
        id: product.id,
        title: product.title,
        player: product.player,
        size: line.size as ShirtSize,
        quantity: line.quantity as number,
        price: product.price,
        image: product.smallImage,
      }];
    }) : [];
    return cached;
  } catch {
    cached = [];
    return empty;
  }
}

function writeCart(next: CartLine[]) {
  try {
    localStorage.setItem(key, JSON.stringify(next));
    inMemory = undefined;
  } catch {
    inMemory = next;
  }
  window.dispatchEvent(new Event(eventName));
}

export function changeCartLine(id: string, size: ShirtSize, change: -1 | 1 | "remove") {
  const lines = readCart();
  const line = lines.find((candidate) => candidate.id === id && candidate.size === size);
  if (!line) return;
  if (change === "remove") {
    writeCart(lines.filter((candidate) => candidate !== line));
  } else {
    const quantity = Math.max(1, line.quantity + change);
    if (quantity !== line.quantity) {
      writeCart(lines.map((candidate) => candidate === line ? { ...line, quantity } : candidate));
    }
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
  writeCart(next);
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

export function useCartLines() {
  return useSyncExternalStore(subscribe, readCart, () => empty);
}
