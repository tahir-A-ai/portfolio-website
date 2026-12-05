"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { navLinks } from "@/lib/content";

import styles from "./SiteHeader.module.css";

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);

  // Close the mobile menu whenever the route changes.
  if (openedAt !== pathname) {
    setOpenedAt(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`${styles.header} blur-in`} style={{ animationDelay: isHome ? "1.2s" : "0.1s" }}>
      <nav aria-label="Primary" className={styles.nav}>
        <Link href="/" className={styles.brand} aria-label="Tahir Ali, home">
          <span className={styles.mark} aria-hidden="true">
            <span className={`${styles.markInitials} chrome`}>TA</span>
          </span>
          Tahir Ali
        </Link>

        <ul className={styles.links}>
          {navLinks.map((link) => {
            // Page links (not "/#section" anchors) are highlighted on their own pages.
            const active = !link.href.includes("#") && pathname.startsWith(link.href);
            return (
              <li key={link.href}>
                <Link href={link.href} className={active ? styles.active : undefined} aria-current={active ? "page" : undefined}>
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className={styles.actions}>
          <Link href="/#contact" className="btn btn-silver btn-sm">
            Contact
          </Link>
          <button
            type="button"
            className={styles.menuButton}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <span className={styles.burger} data-open={open} aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </nav>

      <div id="mobile-menu" className={styles.mobileMenu} data-open={open} hidden={!open}>
        <ul>
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/#contact" onClick={() => setOpen(false)}>
              Contact
            </Link>
          </li>
        </ul>
      </div>
    </header>
  );
}
