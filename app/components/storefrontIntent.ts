export const storefrontRoutes = {
  catalog: "/catalog",
  collections: "/collections",
  privacy: "/privacy",
} as const;

export const primaryNavigation = [
  { title: "Каталог", action: "catalog" },
  { title: "Коллекции", action: "collections" },
  { title: "О бренде", action: "about" },
] as const;

export type StorefrontIntent =
  | { action: "product"; id: string; slug: string }
  | { action: "catalog" | "collections" | "privacy"; route?: (typeof storefrontRoutes)[keyof typeof storefrontRoutes] }
  | { action: "about" | "search" | "account" | "contacts" | "cart" | "current-collection" };

export type StorefrontAction = (intent: StorefrontIntent) => void;

// Integration point for storefront sections once their destinations are connected.
export function dispatchStorefrontIntent(intent: StorefrontIntent) {
  window.dispatchEvent(new CustomEvent<StorefrontIntent>("ego:storefront-intent", { detail: intent }));
}
