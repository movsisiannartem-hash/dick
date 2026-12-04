"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useLayoutEffect, useRef } from "react";
import type { ComponentProps, ReactNode } from "react";

const ProductSelection = createContext<{ current: string | null } | null>(null);
const PageMotion = createContext<(href: string) => boolean>(() => false);
const selectionKey = "ego-selected-product";

export function StorefrontSession({ children }: { children: ReactNode }) {
  const product = useRef<string | null>(null);
  const finishRoute = useRef<(() => void) | null>(null);
  const pending = useRef(false);
  const pathname = usePathname();
  const router = useRouter();

  useLayoutEffect(() => {
    if (pathname.replace(/\/$/, "") === "/catalog" && product.current === null) {
      try {
        product.current = sessionStorage.getItem(selectionKey);
      } catch {
        // The current navigation can still retain selection in memory.
      }
    }
    finishRoute.current?.();
  }, [pathname]);

  function navigate(href: string) {
    if (!document.startViewTransition || pending.current || pathname.replace(/\/$/, "") === href.replace(/\/$/, "")
      || matchMedia("(prefers-reduced-motion: reduce)").matches) return false;

    pending.current = true;
    const transition = document.startViewTransition(() => new Promise<void>((complete) => {
      // Navigation starts immediately. Release the snapshot if a route stalls.
      const timeout = setTimeout(finish, 650);
      function finish() {
        clearTimeout(timeout);
        finishRoute.current = null;
        pending.current = false;
        complete();
      }
      finishRoute.current = finish;
      router.push(href);
    }));
    void transition.ready.catch(() => {});
    return true;
  }

  return (
    <ProductSelection.Provider value={product}>
      <PageMotion.Provider value={navigate}>{children}</PageMotion.Provider>
    </ProductSelection.Provider>
  );
}

export function useProductSelection() {
  return useContext(ProductSelection);
}

export function saveProductSelection(id: string) {
  try {
    sessionStorage.setItem(selectionKey, id);
  } catch {
    // Some browsers block session storage in restricted contexts.
  }
}

type StorefrontLinkProps = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & {
  href: string;
  beforeNavigation?: () => void;
};

export function StorefrontLink({ href, beforeNavigation, ...props }: StorefrontLinkProps) {
  const navigate = useContext(PageMotion);
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        beforeNavigation?.();
        if (navigate(href)) event.preventDefault();
      }}
    />
  );
}
