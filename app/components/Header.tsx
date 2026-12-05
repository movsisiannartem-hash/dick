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
  if (width >= 1100) return { hold: 370, depth: .03 };
  if (width >= 720) return { hold: 252, depth: .025 };
  return { hold: 220, depth: .02 };
}

function smoothstep(fraction: number) {
  return fraction * fraction * (3 - 2 * fraction);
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
    const footer = hero?.querySelector<HTMLElement>(".hero-footer");
    const catalog = document.getElementById("catalog");
    if (!bar || !catalog || !hero || !footer) return;

    const white = !bar.closest('[data-catalog-theme="black"]');
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const viewport = window.visualViewport;
    let settings = revealSettings(window.innerWidth);

    let visible = false;
    let frame = 0;
    let transform = "";
    let opacity = "";
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (document.body.hasAttribute("data-nav-locked")) return;
        const edge = catalog.getBoundingClientRect().top;
        const distance = edge - bar.offsetHeight;

        let nextTransform = "";
        let nextOpacity = "";
        if (white && !reducedMotion.matches && distance > 1) {
          // Use the entire visible sweep so the composition never parks mid-transition.
          const travel = Math.max(0, Math.min(window.scrollY, window.innerHeight - edge));
          if (travel > 0) {
            const span = travel + distance;
            const progress = smoothstep(travel / span);
            const offset = Math.min(settings.hold, span * .48) * progress;
            const scale = 1 - settings.depth * progress;
            nextTransform = `translateY(${offset}px) scale(${scale})`;

            // The footer is the last row of the composition. Project its bottom
            // using this frame's transform so the fade has no one-frame lag.
            const footerBottom = hero.offsetTop - window.scrollY + offset + hero.offsetHeight * (1 + scale) / 2;
            const clearance = edge - footerBottom;
            if (clearance < 48) nextOpacity = String(smoothstep(Math.max(0, (clearance - 5) / 43)));
          }
        }
        if (nextTransform !== transform) {
          transform = nextTransform;
          hero.style.transform = transform;
        }
        if (nextOpacity !== opacity) {
          opacity = nextOpacity;
          footer.style.opacity = opacity;
        }

        // A small tolerance avoids toggling at subpixel scroll boundaries.
        const nextVisible = distance <= (white ? (visible ? 6 : 1) : (visible ? 26 : 2));
        if (nextVisible === visible) return;
        visible = nextVisible;
        setShowWordmark(visible);
      });
    };

    const resize = () => {
      settings = revealSettings(window.innerWidth);
      schedule();
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    viewport?.addEventListener("resize", schedule);
    reducedMotion.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      hero.style.removeProperty("transform");
      footer.style.removeProperty("opacity");
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      viewport?.removeEventListener("resize", schedule);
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
