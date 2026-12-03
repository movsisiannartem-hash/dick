import { MagnifyingGlassIcon, ToteSimpleIcon, UserIcon } from "@phosphor-icons/react";
import { MobileNavigation } from "./MobileNavigation";
import { primaryNavigation } from "./storefrontIntent";
import type { StorefrontAction } from "./storefrontIntent";

export function Header({ onAction }: { onAction: StorefrontAction }) {
  return (
    <header className="header">
      <nav className="header-nav" aria-label="Основная навигация">
        {primaryNavigation.map(({ title, action }) => (
          <button key={action} type="button" onClick={() => onAction({ action })}>{title}</button>
        ))}
      </nav>
      <MobileNavigation onAction={onAction} />
      <div className="header-tools">
        <button className="icon-button" type="button" aria-label="Поиск" onClick={() => onAction({ action: "search" })}>
          <MagnifyingGlassIcon weight="light" aria-hidden="true" />
        </button>
        <button className="icon-button account" type="button" aria-label="Личный кабинет" onClick={() => onAction({ action: "account" })}>
          <UserIcon weight="light" aria-hidden="true" />
        </button>
        <button className="icon-button cart" type="button" aria-label="Корзина, 0 товаров" onClick={() => onAction({ action: "cart" })}>
          <ToteSimpleIcon weight="light" aria-hidden="true" />
          <span aria-hidden="true">(0)</span>
        </button>
      </div>
    </header>
  );
}
