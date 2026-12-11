"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { navLinks, portfolioIdentity } from "@/data/skills";
import { SPRING_SNAPPY } from "@/lib/motion";

export default function Navbar() {
  const shouldReduce = useReducedMotion();
  const [activeHref, setActiveHref] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const sections = navLinks
      .map((item) => ({
        href: item.href,
        el: document.getElementById(item.href.slice(1)),
      }))
      .filter(
        (entry): entry is { href: string; el: HTMLElement } =>
          entry.el !== null
      );

    if (sections.length === 0) return;

    const updateActive = () => {
      const scrollY = window.scrollY;
      const viewportHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      if (scrollY < 160) {
        setActiveHref(null);
        return;
      }

      if (scrollY + viewportHeight >= docHeight - 40) {
        setActiveHref("#kontak");
        return;
      }

      const probe = scrollY + viewportHeight * 0.36;
      let current: string | null = null;
      for (const section of sections) {
        if (section.el.offsetTop <= probe) {
          current = section.href;
        }
      }
      setActiveHref(current);
    };

    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-canvas">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 sm:px-6 sm:py-2 lg:px-8">
        <Link
          href="#home"
          onClick={() => setMenuOpen(false)}
          className="flex min-h-[44px] items-center font-mono text-[13px] font-medium tracking-tight text-ink transition-colors hover:text-terracotta sm:text-sm"
        >
          {portfolioIdentity.monogram}
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-2 sm:flex"
        >
          {navLinks.map((item) => {
            const isActive = activeHref === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "location" : undefined}
                className={`relative flex min-h-[44px] items-center px-3 font-mono text-[11px] uppercase tracking-wide transition-colors ${
                  isActive ? "text-ink" : "text-slate hover:text-ink"
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="activeNavIndicator"
                    transition={shouldReduce ? { duration: 0 } : SPRING_SNAPPY}
                    className="absolute bottom-1.5 left-3 right-3 h-[2px] bg-terracotta"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <div
            aria-label="Tersedia untuk proyek Web dan Android"
            className="inline-flex min-h-[36px] items-center gap-1.5 text-[11px] font-medium text-slate sm:min-h-[44px] sm:gap-2 sm:text-xs"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-terracotta opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-terracotta" />
            </span>
            <span>Tersedia</span>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            className="inline-flex min-h-[36px] items-center border border-ink/20 px-3 font-mono text-[11px] uppercase tracking-wider text-ink transition-colors hover:border-ink sm:hidden"
          >
            {menuOpen ? "Tutup" : "Menu"}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-nav-drawer"
            aria-label="Menu navigasi mobile"
            initial={{ opacity: 0, y: shouldReduce ? 0 : -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: shouldReduce ? 0 : -6 }}
            transition={shouldReduce ? { duration: 0 } : SPRING_SNAPPY}
            className="border-t border-hairline bg-canvas px-4 py-2 sm:hidden"
          >
            <div className="flex flex-col divide-y divide-hairline">
              {navLinks.map((item) => {
                const isActive = activeHref === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={isActive ? "location" : undefined}
                    className={`flex min-h-[44px] items-center justify-between font-mono text-xs uppercase tracking-wider transition-colors ${
                      isActive ? "font-semibold text-ink" : "text-slate"
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden
                        className="h-1.5 w-1.5 rounded-full bg-terracotta"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
