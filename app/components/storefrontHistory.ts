type StorefrontEntry = {
  y: number;
  active: string | undefined;
  seen: string[];
};

export function readStorefrontEntry(): StorefrontEntry | undefined {
  return history.state?.egoStorefront;
}

export function rememberStorefrontEntry() {
  const seen = Array.from(document.querySelectorAll<HTMLElement>(
    '.catalog-card[data-catalog-reveal="shown"] [data-catalog-image], .catalog-card[data-catalog-reveal="running"] [data-catalog-image]',
  )).flatMap(({ dataset }) => dataset.catalogImage ? [dataset.catalogImage] : []);
  history.replaceState({
    ...history.state,
    egoStorefront: {
      y: window.scrollY,
      active: document.querySelector<HTMLElement>('.product-slide[data-position="active"]')?.dataset.product,
      seen,
    },
  }, "");
}
