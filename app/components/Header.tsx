"use client";

import { MagnifyingGlassIcon, ToteSimpleIcon, UserIcon } from "@phosphor-icons/react";
import { HeroBrandLogo } from "./HeroBrandLogo";
import { StorefrontLink } from "./StorefrontSession";
import { StorefrontNavigation } from "./StorefrontNavigation";
import { dispatchStorefrontIntent } from "./storefrontIntent";
import type { StorefrontAction } from "./storefrontIntent";

export function Header({ onAction = dispatchStorefrontIntent, showHomeLink = false }: { onAction?: StorefrontAction; showHomeLink?: boolean }) {
  return (
    <header className={showHomeLink ? "header header--with-logo" : "header"}>
      <StorefrontNavigation onAction={onAction} catalogOnly={showHomeLink} />
      {showHomeLink && (
        <StorefrontLink className="header-home" href="/" aria-label="EGO — главная">
          <HeroBrandLogo className="header-wordmark" />
        </StorefrontLink>
      )}
      <div className="header-tools">
        <button className="icon-button" type="button" disabled={showHomeLink} aria-label="Поиск" onClick={() => onAction({ action: "search" })}>
          <MagnifyingGlassIcon weight="light" aria-hidden="true" />
        </button>
        <button className="icon-button account" type="button" disabled={showHomeLink} aria-label="Личный кабинет" onClick={() => onAction({ action: "account" })}>
          <UserIcon weight="light" aria-hidden="true" />
        </button>
        <button className="icon-button cart" type="button" disabled={showHomeLink} aria-label="Корзина, 0 товаров" onClick={() => onAction({ action: "cart" })}>
          <ToteSimpleIcon weight="light" aria-hidden="true" />
          <span aria-hidden="true">(0)</span>
        </button>
      </div>
    </header>
  );
}
