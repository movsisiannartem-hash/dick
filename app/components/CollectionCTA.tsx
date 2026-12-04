import { ArrowUpRightIcon } from "@phosphor-icons/react";

import { StorefrontLink } from "./StorefrontSession";
import { storefrontRoutes } from "./storefrontIntent";

export function CollectionCTA() {
  return (
    <StorefrontLink className="collection-cta" href={storefrontRoutes.catalog} prefetch={false}>
      Вся коллекция
      <ArrowUpRightIcon weight="light" aria-hidden="true" />
    </StorefrontLink>
  );
}
