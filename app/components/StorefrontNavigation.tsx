import { UserIcon } from "@phosphor-icons/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import { HeroBrandLogo } from "./HeroBrandLogo";
import { isSameTabClick, scrollToCatalog } from "./storefrontScroll";
import { primaryNavigation, storefrontRoutes } from "./storefrontIntent";
import type { StorefrontAction, StorefrontIntent } from "./storefrontIntent";

const panelLayout = "(min-width: 960px)";

function NavigationIcon() {
  return (
    <svg className="menu-icon" width="44" height="44" viewBox="0 0 44 44" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <g className="menu-icon-upper">
        <line x1="8.75" x2="35.25" y1="17.5" y2="17.5" vectorEffect="non-scaling-stroke" />
      </g>
      <g className="menu-icon-lower">
        <line x1="8.75" x2="27.25" y1="26.5" y2="26.5" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}

function lockPage() {
  const { scrollX, scrollY } = window;
  const body = document.body;
  body.style.setProperty("--nav-scroll-y", `${-scrollY}px`);
  body.dataset.navLocked = "";
  return () => {
    delete body.dataset.navLocked;
    body.style.removeProperty("--nav-scroll-y");
    window.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" });
  };
}

type NavigationAction = Exclude<(typeof primaryNavigation)[number]["action"], "catalog"> | "account" | "privacy";

export function StorefrontNavigation({ onAction }: { onAction: StorefrontAction }) {
  const [isOpen, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const unlockPage = useRef<ReturnType<typeof lockPage> | null>(null);
  const scrollAfterClose = useRef(false);
  const pressedOutside = useRef(false);

  const finishClose = useCallback(() => {
    dialog.current?.close();
    unlockPage.current?.();
    unlockPage.current = null;
    if (scrollAfterClose.current) {
      scrollAfterClose.current = false;
      // Let the browser settle the dialog's focus and restored scroll position first.
      requestAnimationFrame(() => requestAnimationFrame(scrollToCatalog));
    } else {
      trigger.current?.focus({ preventScroll: true });
    }
  }, []);

  useLayoutEffect(() => {
    if (isOpen || !dialog.current?.open) return;
    const slide = panel.current?.getAnimations().find(
      (animation) => animation instanceof CSSTransition && animation.transitionProperty === "transform",
    );
    if (!slide) {
      finishClose();
      return;
    }

    let closing = true;
    const finish = () => { if (closing) finishClose(); };
    void slide.finished.then(finish, finish);
    return () => { closing = false; };
  }, [isOpen, finishClose]);

  useEffect(() => () => {
    unlockPage.current?.();
  }, []);

  function openMenu(event: MouseEvent<HTMLButtonElement>) {
    const modal = dialog.current;
    if (!modal) return;
    if (!modal.open) {
      // Safari may mark the dialog's initial focus as keyboard-visible after a tap.
      modal.toggleAttribute("data-pointer-focus", event.detail > 0);
      unlockPage.current = lockPage();
      modal.showModal();
      panel.current?.getBoundingClientRect();
      toggle.current?.focus({ preventScroll: true });
    }
    setOpen(true);
  }

  function closeMenu() {
    toggle.current?.focus({ preventScroll: true });
    setOpen(false);
  }

  function closeForNavigation() {
    scrollAfterClose.current = true;
    closeMenu();
  }

  function navigate(action: NavigationAction) {
    closeMenu();
    const intent: StorefrontIntent = action === "privacy"
      ? { action, route: storefrontRoutes[action] }
      : { action };
    onAction(intent);
  }

  function wrapFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    event.currentTarget.removeAttribute("data-pointer-focus");
    if (!isOpen) {
      event.preventDefault();
      return;
    }
    const first = toggle.current;
    const last = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(".storefront-nav-panel a[href], .storefront-nav-panel button:not(:disabled)")).at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  return (
    <>
      <button ref={trigger} className="icon-button menu-button menu-trigger" type="button" aria-label="Меню"
        aria-haspopup="dialog" aria-controls="ego-navigation" aria-expanded={isOpen} onClick={openMenu}>
        <NavigationIcon />
      </button>
      <dialog ref={dialog} id="ego-navigation" className="storefront-nav" aria-label="Меню EGO"
        data-open={isOpen} onKeyDown={wrapFocus}
        onPointerDown={(event) => {
          event.currentTarget.setAttribute("data-pointer-focus", "");
          pressedOutside.current = event.target === event.currentTarget;
        }}
        onClick={(event) => {
          if (pressedOutside.current && event.target === event.currentTarget && window.matchMedia(panelLayout).matches) {
            closeMenu();
          }
          pressedOutside.current = false;
        }}
        onCancel={(event) => {
          event.preventDefault();
          closeMenu();
        }}>
        <button ref={toggle} className="icon-button menu-button menu-toggle" type="button"
          aria-label={isOpen ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={isOpen} onClick={() => {
            if (!isOpen) scrollAfterClose.current = false;
            setOpen(!isOpen);
          }}>
          <NavigationIcon />
        </button>
        <div ref={panel} className="storefront-nav-panel" inert={!isOpen}>
          <div className="storefront-nav-bar">
            <HeroBrandLogo className="storefront-nav-logo" />
          </div>
          <div className="storefront-nav-body">
            <nav className="storefront-nav-primary" aria-label="Основная навигация">
              {primaryNavigation.map(({ title, action }) => action === "catalog" ? (
                <a key={action} href="#catalog" onClick={(event) => {
                  if (!isSameTabClick(event)) return;
                  event.preventDefault();
                  closeForNavigation();
                }}>
                  {title}
                </a>
              ) : (
                <button key={action} type="button" onClick={() => navigate(action)}>{title}</button>
              ))}
            </nav>
            <nav className="storefront-nav-secondary" aria-label="Дополнительная навигация">
              <button type="button" onClick={() => navigate("account")}>
                <UserIcon size={24} weight="light" aria-hidden="true" />
                Личный кабинет
              </button>
              <button className="storefront-nav-privacy" type="button" onClick={() => navigate("privacy")}>
                Политика конфиденциальности
              </button>
            </nav>
          </div>
        </div>
      </dialog>
    </>
  );
}
