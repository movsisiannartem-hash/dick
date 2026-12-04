"use client";

import { MagnifyingGlassIcon, ToteSimpleIcon, UserIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { HeroBrandLogo } from "./HeroBrandLogo";
import { StorefrontNavigation } from "./StorefrontNavigation";
import { dispatchStorefrontIntent } from "./storefrontIntent";
import type { StorefrontAction } from "./storefrontIntent";
import { isSameTabClick, scrollToTop } from "./storefrontScroll";

function revealSettings(width: number) {
  if (width >= 1100) return { distance: 380, depth: .025, rise: 18 };
  if (width >= 720) return { distance: 250, depth: .02, rise: 14 };
  return { distance: 190, depth: .015, rise: 10 };
}

function heldTravel(travel: number, distance: number) {
  const ramp = distance * .12;
  const entry = Math.min(travel, ramp);
  const exit = Math.max(0, travel - (distance - ramp));
  return travel - entry + (entry * entry - exit * exit) / (2 * ramp);
}

export function Header({ composition, onAction = dispatchStorefrontIntent }: {
  composition: RefObject<HTMLDivElement | null>;
  onAction?: StorefrontAction;
}) {
  const header = useRef<HTMLElement>(null);
  const [showWordmark, setShowWordmark] = useState(false);

  useEffect(() => {
    const bar = header.current;
    const hero = composition.current;
    const catalog = document.getElementById("catalog");
    if (!bar || !catalog || !hero) return;

    const white = !bar.closest('[data-catalog-theme="black"]');
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const touch = matchMedia("(pointer: coarse)");
    let width = window.innerWidth;
    let revealHeight = window.innerHeight;
    let settings = revealSettings(width);

    let visible = false;
    let frame = 0;
    let transform = "";
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (document.body.hasAttribute("data-nav-locked")) return;
        const edge = catalog.getBoundingClientRect().top;
        const distance = edge - bar.offsetHeight;

        let nextTransform = "";
        if (white && !reducedMotion.matches && distance > 1) {
          // Hold the composition as the catalog enters, then let both sections move again.
          const travel = Math.min(settings.distance, Math.max(0, Math.min(window.scrollY, revealHeight - edge)));
          if (travel > 0) {
            const fraction = travel / settings.distance;
            const progress = fraction * fraction * (3 - 2 * fraction);
            const offset = heldTravel(travel, settings.distance) - settings.rise * progress;
            nextTransform = `translateY(${offset}px) scale(${1 - settings.depth * progress})`;
          }
        }
        if (nextTransform !== transform) {
          transform = nextTransform;
          hero.style.transform = transform;
        }

        // A small tolerance avoids toggling at subpixel scroll boundaries.
        const nextVisible = distance <= (white ? (visible ? 6 : 1) : (visible ? 26 : 2));
        if (nextVisible === visible) return;
        visible = nextVisible;
        setShowWordmark(visible);
      });
    };

    const resize = () => {
      // Mobile browser chrome can change height while a gesture is still in progress.
      if (window.innerWidth !== width || !touch.matches) {
        width = window.innerWidth;
        revealHeight = window.innerHeight;
        settings = revealSettings(width);
      }
      schedule();
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    reducedMotion.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      hero.style.removeProperty("transform");
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      reducedMotion.removeEventListener("change", schedule);
    };
  }, [composition]);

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
