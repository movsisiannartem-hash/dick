export type StorefrontIntent =
  | { action: "product"; id: string; slug: string }
  | { action: "catalog" | "collections" | "about" | "search" | "account" | "cart" | "menu" | "current-collection" };

export type StorefrontAction = (intent: StorefrontIntent) => void;

// Integration point for storefront sections once their destinations are connected.
export function dispatchStorefrontIntent(intent: StorefrontIntent) {
  window.dispatchEvent(new CustomEvent<StorefrontIntent>("ego:storefront-intent", { detail: intent }));
}
