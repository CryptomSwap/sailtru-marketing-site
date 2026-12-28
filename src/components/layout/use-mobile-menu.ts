"use client";

import { useEffect, useRef, useState } from "react";

/** Both homepage headers can be mounted. Only the open menu owns the scroll lock. */
export function useMobileMenu(desktopWidth: number) {
  const [menuOpen, setMenuOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    document.body.classList.add("nav-open");
    if (menuButton.current?.matches(":focus-visible")) {
      header.current?.querySelector<HTMLElement>("nav a")?.focus({ preventScroll: true });
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setMenuOpen(false);
    };
    const desktop = window.matchMedia(`(min-width: ${desktopWidth}px)`);
    const closeMenu = () => setMenuOpen(false);
    desktop.addEventListener("change", closeMenu);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      desktop.removeEventListener("change", closeMenu);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      window.removeEventListener("keydown", closeOnEscape);
      document.body.classList.remove("nav-open");
    };
  }, [desktopWidth, menuOpen]);

  return { header, menuButton, menuOpen, setMenuOpen };
}
