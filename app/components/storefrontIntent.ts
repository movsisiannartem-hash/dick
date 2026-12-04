export const storefrontRoutes = {
  catalog: "/catalog/",
  privacy: "/privacy",
} as const;

export const primaryNavigation = [
  { title: "Каталог", action: "catalog" },
  { title: "О бренде", action: "about" },
  { title: "Контакты", action: "contacts" },
] as const;

export type StorefrontIntent =
  | { action: "product"; id: string; slug: string }
  | { action: "privacy"; route: typeof storefrontRoutes.privacy }
  | { action: "about" | "search" | "account" | "contacts" | "cart" };

export type StorefrontAction = (intent: StorefrontIntent) => void;

// Integration point for storefront sections once their destinations are connected.
export function dispatchStorefrontIntent(intent: StorefrontIntent) {
  window.dispatchEvent(new CustomEvent<StorefrontIntent>("ego:storefront-intent", { detail: intent }));
}
