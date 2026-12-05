"use client";

import { MagnifyingGlassIcon, ToteSimpleIcon, UserIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { useCartQuantity } from "../data/cart";
import { storefrontHome } from "../data/products";
import { HeroBrandLogo } from "./HeroBrandLogo";
import { CartPanel, SearchPanel } from "./ShopPanels";
import { StorefrontNavigation } from "./StorefrontNavigation";
import { dispatchStorefrontIntent } from "./storefrontIntent";
import type { StorefrontAction } from "./storefrontIntent";
import { isSameTabClick, scrollToCatalogAfterMenu, scrollToSectionAfterMenu, scrollToTop } from "./storefrontScroll";
import type { StorefrontSection } from "./storefrontScroll";
import { useStorefrontDialog } from "./useStorefrontDialog";

function revealSettings(width: number) {
  if (width >= 1100) return { hold: 370, depth: .03 };
  return { hold: 252, depth: .025 };
}

function smoothstep(fraction: number) {
  return fraction * fraction * (3 - 2 * fraction);
}

type HeaderSection = "hero" | StorefrontSection;

const sectionHash = (section: StorefrontSection) => `#${section}`;
const homeSection = (section: StorefrontSection) => `${storefrontHome}${sectionHash(section)}`;
const visitSection = (section: StorefrontSection) => window.location.assign(homeSection(section));
const visitCatalog = () => visitSection("catalog");

export function Header({ composition, productPage = false, onAction = dispatchStorefrontIntent }: {
  composition?: RefObject<HTMLDivElement | null>;
  productPage?: boolean;
  onAction?: StorefrontAction;
}) {
  const header = useRef<HTMLElement>(null);
  const [section, setSection] = useState<HeaderSection | null>(null);
  const quantity = useCartQuantity();
  const search = useStorefrontDialog();
  const cart = useStorefrontDialog();
  const searchInput = useRef<HTMLInputElement>(null);
  const showWordmark = productPage || (section !== null && section !== "hero");

  useEffect(() => {
    const bar = header.current;
    const hero = composition?.current;
    const footer = hero?.querySelector<HTMLElement>(".hero-footer");
    const stage = hero?.closest(".hero-stage");
    const catalog = document.getElementById("catalog");
    const about = document.getElementById("about");
    const contacts = document.getElementById("contacts");
    if (!bar || !catalog || !about || !contacts || !hero || !footer || !stage) return;

    const white = !bar.closest('[data-catalog-theme="black"]');
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const nativeOverlap = matchMedia("(max-width: 800px), (hover: none) and (pointer: coarse)");
    let settings = revealSettings(window.innerWidth);
    let viewportHeight = window.innerHeight;
    let catalogTop = 0;
    let aboutStart = Infinity;
    let contactsStart = Infinity;
    let headerHeight = 0;
    let heroTop = 0;
    let heroHeight = 0;
    let stageTop = 0;
    let sectionEnd = 0;
    let stickyInset = 0;
    let footerBottomInSection = 0;

    let visible = false;
    let atAbout = false;
    let atContacts = false;
    let currentSection: HeaderSection | null = null;
    let frame = 0;
    let transform = "";
    let opacity = "";
    const reachesContacts = (y: number) => y >= contactsStart - (atContacts ? 6 : 1);
    const reachesAbout = (y: number) => y >= aboutStart - (atAbout ? 6 : 1);
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (document.body.hasAttribute("data-nav-locked")) return;

        const y = window.scrollY;
        const edge = catalogTop - y;
        const distance = edge - headerHeight;
        let nextTransform = "";
        let nextOpacity = "";
        if (white && !reducedMotion.matches && y > 0 && distance > 1 && (nativeOverlap.matches || edge < viewportHeight)) {
          let footerBottom: number;
          if (nativeOverlap.matches) {
            // Match the native sticky position. The shirt never receives a scroll-driven transform.
            const sectionTop = Math.min(Math.max(stageTop - y, stickyInset), sectionEnd - y);
            footerBottom = sectionTop + footerBottomInSection;
          } else {
            const travel = Math.min(y, viewportHeight - edge);
            const span = travel + distance;
            const progress = smoothstep(travel / span);
            const offset = Math.min(settings.hold, span * .48) * progress;
            const scale = 1 - settings.depth * progress;
            nextTransform = `translateY(${offset}px) scale(${scale})`;
            footerBottom = heroTop - y + offset + heroHeight * (1 + scale) / 2;
          }
          const clearance = edge - footerBottom;
          if (clearance < 48) nextOpacity = String(smoothstep(Math.max(0, (clearance - 5) / 43)));
        }
        if (nextTransform !== transform) {
          transform = nextTransform;
          hero.style.transform = transform;
        }
        if (nextOpacity !== opacity) {
          opacity = nextOpacity;
          footer.style.opacity = opacity;
        }

        visible = distance <= (white ? (visible ? 6 : 1) : (visible ? 26 : 2));
        atAbout = reachesAbout(y);
        atContacts = reachesContacts(y);
        const nextSection = atContacts ? "contacts" : atAbout ? "about" : visible ? "catalog" : "hero";
        if (nextSection !== currentSection) {
          currentSection = nextSection;
          setSection(nextSection);
        }
      });
    };

    const measure = () => {
      if (document.body.hasAttribute("data-nav-locked")) return;
      settings = revealSettings(window.innerWidth);
      viewportHeight = window.innerHeight;
      catalogTop = catalog.getBoundingClientRect().top + window.scrollY;
      headerHeight = bar.offsetHeight;
      aboutStart = about.getBoundingClientRect().top + window.scrollY - headerHeight;
      // When the footer fits in less than a viewport, use its last reachable alignment.
      contactsStart = Math.min(contacts.getBoundingClientRect().top + window.scrollY - headerHeight,
        document.documentElement.scrollHeight - viewportHeight);
      // The desktop scale belongs to the composition; use its untransformed position.
      const section = hero.parentElement!;
      const bounds = stage.getBoundingClientRect();
      const sectionStyle = getComputedStyle(section);
      const paddingTop = parseFloat(sectionStyle.paddingTop);
      stageTop = bounds.top + window.scrollY;
      heroTop = stageTop + paddingTop;
      heroHeight = hero.offsetHeight;
      stickyInset = parseFloat(sectionStyle.top);
      sectionEnd = bounds.bottom + window.scrollY - section.getBoundingClientRect().height - parseFloat(sectionStyle.marginBottom);
      footerBottomInSection = paddingTop + heroHeight;
      schedule();
    };

    const sizes = new ResizeObserver(measure);
    sizes.observe(stage);
    sizes.observe(bar);
    sizes.observe(hero);
    sizes.observe(catalog);
    sizes.observe(about);
    sizes.observe(contacts);
    measure();
    const onScroll = () => {
      const y = window.scrollY;
      if (!visible || y <= catalogTop - headerHeight || reachesAbout(y) !== atAbout ||
        reachesContacts(y) !== atContacts) schedule();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    window.addEventListener("pageshow", measure);
    reducedMotion.addEventListener("change", measure);
    nativeOverlap.addEventListener("change", measure);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      hero.style.removeProperty("transform");
      footer.style.removeProperty("opacity");
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      window.removeEventListener("pageshow", measure);
      reducedMotion.removeEventListener("change", measure);
      nativeOverlap.removeEventListener("change", measure);
    };
  }, [composition]);

  return (
    <header ref={header} className="header" data-catalog-visible={section === "catalog"} data-about-visible={section === "about"}
      data-section-ready={productPage || section !== null}>
      <StorefrontNavigation onAction={onAction} sectionHref={productPage ? homeSection : sectionHash}
        onSection={productPage ? visitSection : scrollToSectionAfterMenu} />
      <a className="header-home" href={productPage ? storefrontHome : "#top"} inert={!showWordmark} data-visible={showWordmark}
        aria-label="EGO — в начало страницы" onClick={(event) => {
          if (productPage || !isSameTabClick(event)) return;
          event.preventDefault();
          scrollToTop();
        }}>
        <HeroBrandLogo className="header-wordmark" />
      </a>
      <div className="header-tools">
        <button className="icon-button" type="button" aria-label="Поиск" aria-haspopup="dialog" aria-controls="storefront-search"
          onClick={(event) => search.open(event.currentTarget, searchInput.current, true)}>
          <MagnifyingGlassIcon weight="light" aria-hidden="true" />
        </button>
        <button className="icon-button account" type="button" aria-label="Личный кабинет" onClick={() => onAction({ action: "account" })}>
          <UserIcon weight="light" aria-hidden="true" />
        </button>
        <button className="icon-button cart" type="button" aria-label={`Корзина. Количество товаров: ${quantity}`}
          aria-haspopup="dialog" aria-controls="storefront-cart" onClick={(event) => cart.open(event.currentTarget)}>
          <ToteSimpleIcon weight="light" aria-hidden="true" />
          <span aria-hidden="true">({quantity})</span>
        </button>
      </div>
      <SearchPanel dialog={search} input={searchInput} />
      <CartPanel dialog={cart} catalogHref={productPage ? homeSection("catalog") : "#catalog"}
        onCatalog={productPage ? visitCatalog : scrollToCatalogAfterMenu} />
    </header>
  );
}
