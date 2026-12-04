import { ArrowUpRightIcon } from "@phosphor-icons/react";

import { scrollToCatalog } from "./storefrontScroll";

export function CollectionCTA() {
  return (
    <a className="collection-cta" href="#catalog" onClick={(event) => {
      event.preventDefault();
      scrollToCatalog();
    }}>
      Вся коллекция
      <ArrowUpRightIcon weight="light" aria-hidden="true" />
    </a>
  );
}
