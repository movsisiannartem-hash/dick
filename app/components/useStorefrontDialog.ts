"use client";

import { useEffect, useRef } from "react";
import type { MouseEvent, PointerEvent, SyntheticEvent } from "react";
import { lockPage } from "./storefrontScroll";

export function useStorefrontDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const afterClose = useRef<(() => void) | null>(null);
  const cleanup = useRef<(() => void) | null>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const trigger = useRef<HTMLElement | null>(null);
  const pressedOutside = useRef(false);

  useEffect(() => () => {
    window.clearTimeout(closeTimer.current);
    cleanup.current?.();
  }, []);

  function open(source: HTMLElement, focus?: HTMLElement | null, fitKeyboard = false) {
    const dialog = ref.current;
    if (!dialog || dialog.open) return false;
    const unlock = lockPage();
    if (!unlock) return false;
    trigger.current = source;
    const viewport = fitKeyboard ? window.visualViewport : null;
    let frame = 0;
    const measure = () => {
      if (!viewport || viewport.scale !== 1) return;
      dialog.style.setProperty("--dialog-height", `${viewport.height}px`);
      dialog.style.setProperty("--dialog-top", `${viewport.offsetTop}px`);
    };
    const resize = () => {
      if (frame || !dialog.hasAttribute("data-visible")) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (dialog.hasAttribute("data-visible")) measure();
      });
    };
    measure();
    viewport?.addEventListener("resize", resize);
    viewport?.addEventListener("scroll", resize);
    cleanup.current = () => {
      cancelAnimationFrame(frame);
      unlock();
      viewport?.removeEventListener("resize", resize);
      viewport?.removeEventListener("scroll", resize);
      dialog.style.removeProperty("--dialog-height");
      dialog.style.removeProperty("--dialog-top");
    };

    dialog.showModal();
    // Focus synchronously inside the tap, so Safari can present the software keyboard.
    focus?.focus({ preventScroll: true });
    dialog.firstElementChild?.getBoundingClientRect();
    dialog.dataset.visible = "";
    return true;
  }

  function close(after?: () => void, instant = false) {
    const dialog = ref.current;
    if (!dialog?.open || closeTimer.current !== undefined) return;
    delete dialog.dataset.visible;
    if (dialog.contains(document.activeElement) && document.activeElement instanceof HTMLInputElement) {
      document.activeElement.blur();
    }
    const finish = () => {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = undefined;
      // Keep the underlying page locked until the native dialog leaves the top layer.
      dialog.close();
      cleanup.current?.();
      cleanup.current = null;
      afterClose.current?.();
      if (after) after();
      else trigger.current?.focus({ preventScroll: true });
      trigger.current = null;
    };
    const surface = dialog.firstElementChild;
    const animation = surface?.getAnimations().find(({ playState }) => playState === "running");
    if (instant || !animation) {
      finish();
    } else {
      const timer = window.setTimeout(finish, 450);
      closeTimer.current = timer;
      const finishCurrentClose = () => {
        if (closeTimer.current === timer) finish();
      };
      void animation.finished.then(finishCurrentClose, finishCurrentClose);
    }
  }

  return {
    ref, open, close, afterClose,
    onCancel(event: SyntheticEvent<HTMLDialogElement>) {
      event.preventDefault();
      close();
    },
    onPointerDown(event: PointerEvent<HTMLDialogElement>) {
      pressedOutside.current = event.target === event.currentTarget;
    },
    onBackdropClick(event: MouseEvent<HTMLDialogElement>) {
      if (pressedOutside.current && event.target === event.currentTarget) close();
      pressedOutside.current = false;
    },
  };
}

export type StorefrontDialog = ReturnType<typeof useStorefrontDialog>;
