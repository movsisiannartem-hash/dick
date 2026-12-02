import { ListIcon, MagnifyingGlassIcon, ToteSimpleIcon, UserIcon } from "@phosphor-icons/react";
import type { StorefrontAction } from "./storefrontIntent";

const navigation = [
  { title: "Каталог", action: "catalog" },
  { title: "Коллекции", action: "collections" },
  { title: "О бренде", action: "about" },
] as const;

export function Header({ onAction }: { onAction: StorefrontAction }) {
  return (
    <header className="header">
      <nav className="header-nav" aria-label="Основная навигация">
        {navigation.map(({ title, action }) => (
          <button key={action} type="button" onClick={() => onAction({ action })}>{title}</button>
        ))}
      </nav>
      <button className="icon-button mobile-menu" type="button" aria-label="Меню" onClick={() => onAction({ action: "menu" })}>
        <ListIcon weight="light" aria-hidden="true" />
      </button>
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
