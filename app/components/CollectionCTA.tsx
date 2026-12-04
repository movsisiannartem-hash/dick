import { ArrowDownIcon } from "@phosphor-icons/react";

import { scrollToCatalog } from "./storefrontScroll";

export function CollectionCTA() {
  return (
    <a className="collection-cta" href="#catalog" onClick={(event) => {
      event.preventDefault();
      scrollToCatalog();
    }}>
      Вся коллекция
      <ArrowDownIcon weight="light" aria-hidden="true" />
    </a>
  );
}
