"use client";

import { useEffect, useRef, useState } from "react";

const navigation = [
  ["PACKAGES", "packages"],
  ["BLOG", "blog/"],
  ["WORK", "work"],
  ["ABOUT", "about"],
  ["COGNEXA", "cognexa"],
];
export const whatsapp =
  "https://wa.me/27662412155?text=Hi%20Position%20Xero%2C%20I%27d%20like%20a%20website%20for%20my%20business.";

export function Brand() {
  return (
    <span className="brand">
      <svg viewBox="0 0 28 28" aria-hidden="true">
        <path d="M2 3h7l5 8 5-8h7l-9 11 10 11h-8l-5-8-6 8H1l10-11z" fill="currentColor" />
      </svg>
      <span>POSITION XERO</span>
    </span>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    nav.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
      if (event.key === "Tab") {
        const links = nav.current?.querySelectorAll<HTMLAnchorElement>("a");
        if (!links?.length) return;
        const first = links[0],
          last = links[links.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          button.current?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          button.current?.focus();
        } else if (document.activeElement === button.current) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    };
    window.addEventListener("keydown", keydown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", keydown);
    };
  }, [open]);
  return (
    <header className="site-header">
      <a href="/experience" aria-label="Position Xero home">
        <Brand />
      </a>
      <nav
        id="primary-navigation"
        ref={nav}
        className={open ? "navigation is-open" : "navigation"}
        aria-label="Primary"
      >
        {navigation.map(([label, path]) => (
          <a
            key={path}
            href={`https://www.positionxero.com/${path}`}
            onClick={() => setOpen(false)}
          >
            {label}
          </a>
        ))}
        <a className="mobile-contact" href={whatsapp}>
          WhatsApp us ↗
        </a>
      </nav>
      <a className="pill header-contact" href={whatsapp}>
        WhatsApp us
      </a>
      <button
        ref={button}
        type="button"
        className="menu-toggle"
        aria-expanded={open}
        aria-controls="primary-navigation"
        aria-label={open ? "Close navigation" : "Open navigation"}
        onClick={() => setOpen(!open)}
      >
        <span />
        <span />
      </button>
    </header>
  );
}
