import { ArrowUpRightIcon } from "@phosphor-icons/react";

export function CollectionCTA({ onClick }: { onClick: () => void }) {
  return (
    <button className="collection-cta" type="button" onClick={onClick}>
      Вся коллекция
      <ArrowUpRightIcon weight="light" aria-hidden="true" />
    </button>
  );
}
