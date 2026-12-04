"use client";

import { MagnifyingGlassIcon, ToteSimpleIcon, UserIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { HeroBrandLogo } from "./HeroBrandLogo";
import { StorefrontNavigation } from "./StorefrontNavigation";
import { dispatchStorefrontIntent } from "./storefrontIntent";
import type { StorefrontAction } from "./storefrontIntent";
import { isSameTabClick, scrollToTop } from "./storefrontScroll";

export function Header({ onAction = dispatchStorefrontIntent }: { onAction?: StorefrontAction }) {
  const header = useRef<HTMLElement>(null);
  const [showWordmark, setShowWordmark] = useState(false);

  useEffect(() => {
    const bar = header.current;
    const catalog = document.getElementById("catalog");
    if (!bar || !catalog) return;

    let visible = false;
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (document.body.hasAttribute("data-nav-locked")) return;
        const distance = catalog.getBoundingClientRect().top - bar.offsetHeight;
        // Use different thresholds so small scroll reversals don't toggle the logo.
        const nextVisible = distance <= (visible ? 26 : 2);
        if (nextVisible === visible) return;
        visible = nextVisible;
        setShowWordmark(visible);
      });
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <header ref={header} className="header" data-catalog-visible={showWordmark}>
      <StorefrontNavigation onAction={onAction} />
      <a className="header-home" href="#top" inert={!showWordmark} data-visible={showWordmark}
        aria-label="EGO — в начало страницы" onClick={(event) => {
          if (!isSameTabClick(event)) return;
          event.preventDefault();
          scrollToTop();
        }}>
        <HeroBrandLogo className="header-wordmark" />
      </a>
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
