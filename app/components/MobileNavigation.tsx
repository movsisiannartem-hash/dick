import { EnvelopeSimpleIcon, ListIcon, UserIcon } from "@phosphor-icons/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import { HeroBrandLogo } from "./HeroBrandLogo";
import { primaryNavigation, storefrontRoutes } from "./storefrontIntent";
import type { StorefrontAction } from "./storefrontIntent";

const mobileWidth = "(max-width: 800px)";

function NavigationIcon() {
  return (
    <svg className="mobile-nav-icon" width="28" height="28" viewBox="0 0 256 256" fill="none"
      stroke="currentColor" strokeWidth="12" strokeLinecap="round" aria-hidden="true">
      <line x1="40" x2="216" y1="64" y2="64" />
      <line x1="40" x2="216" y1="128" y2="128" />
      <line x1="40" x2="216" y1="192" y2="192" />
    </svg>
  );
}

function lockPage() {
  const { scrollX, scrollY } = window;
  const body = document.body;
  body.style.setProperty("--mobile-nav-scroll-y", `${-scrollY}px`);
  body.dataset.mobileNavLocked = "";
  return () => {
    delete body.dataset.mobileNavLocked;
    body.style.removeProperty("--mobile-nav-scroll-y");
    window.scrollTo(scrollX, scrollY);
  };
}

export function MobileNavigation({ onAction }: { onAction: StorefrontAction }) {
  const [isOpen, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const unlockPage = useRef<ReturnType<typeof lockPage> | null>(null);

  const finishClose = useCallback((restoreFocus = true) => {
    dialog.current?.close();
    unlockPage.current?.();
    unlockPage.current = null;
    if (restoreFocus) trigger.current?.focus({ preventScroll: true });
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

  useEffect(() => {
    const mobile = window.matchMedia(mobileWidth);
    function syncViewport() {
      if (!mobile.matches && dialog.current?.open) {
        setOpen(false);
        finishClose(false);
      }
    }
    mobile.addEventListener("change", syncViewport);
    return () => {
      mobile.removeEventListener("change", syncViewport);
      unlockPage.current?.();
      unlockPage.current = null;
    };
  }, [finishClose]);

  function openMenu(event: MouseEvent<HTMLButtonElement>) {
    const modal = dialog.current;
    if (!modal || !window.matchMedia(mobileWidth).matches) return;
    if (!modal.open) {
      // Safari can show focus-visible on the dialog's first button after a tap.
      modal.toggleAttribute("data-pointer-focus", event.detail > 0);
      unlockPage.current = lockPage();
      modal.showModal();
      // Establish the offscreen pose before switching on the transition.
      panel.current?.getBoundingClientRect();
      closeButton.current?.focus({ preventScroll: true });
    }
    setOpen(true);
  }

  function closeMenu() {
    closeButton.current?.focus({ preventScroll: true });
    setOpen(false);
  }

  function navigate(action: (typeof primaryNavigation)[number]["action"] | "account" | "contacts") {
    closeMenu();
    if (action === "catalog" || action === "collections") {
      onAction({ action, route: storefrontRoutes[action] });
    } else {
      onAction({ action });
    }
  }

  function wrapFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    event.currentTarget.removeAttribute("data-pointer-focus");
    if (!isOpen) {
      event.preventDefault();
      return;
    }
    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)");
    const first = closeButton.current;
    const last = buttons[buttons.length - 1];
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
      <button ref={trigger} className="icon-button mobile-menu" type="button" aria-label="Меню"
        aria-haspopup="dialog" aria-controls="ego-mobile-navigation" aria-expanded={isOpen} onClick={openMenu}>
        <ListIcon weight="light" aria-hidden="true" />
      </button>
      <dialog ref={dialog} id="ego-mobile-navigation" className="mobile-nav" aria-label="Меню EGO"
        data-open={isOpen} onKeyDown={wrapFocus}
        onPointerDown={(event) => event.currentTarget.setAttribute("data-pointer-focus", "")}
        onCancel={(event) => {
          event.preventDefault();
          closeMenu();
        }}>
        <button ref={closeButton} className="icon-button mobile-nav-toggle" type="button"
          aria-label={isOpen ? "Закрыть меню" : "Открыть меню"}
          onClick={() => setOpen((open) => !open)}>
          <NavigationIcon />
        </button>
        <div ref={panel} className="mobile-nav-panel" inert={!isOpen}>
          <div className="mobile-nav-bar">
            <HeroBrandLogo className="mobile-nav-logo" />
          </div>
          <div className="mobile-nav-body">
            <nav className="mobile-nav-primary" aria-label="Основная навигация">
              {primaryNavigation.map(({ title, action }) => (
                <button key={action} type="button" onClick={() => navigate(action)}>{title}</button>
              ))}
            </nav>
            <nav className="mobile-nav-secondary" aria-label="Дополнительная навигация">
              <button type="button" onClick={() => navigate("account")}>
                <UserIcon size={24} weight="light" aria-hidden="true" />
                Личный кабинет
              </button>
              <button type="button" onClick={() => navigate("contacts")}>
                <EnvelopeSimpleIcon size={24} weight="light" aria-hidden="true" />
                Контакты
              </button>
            </nav>
          </div>
        </div>
      </dialog>
    </>
  );
}
