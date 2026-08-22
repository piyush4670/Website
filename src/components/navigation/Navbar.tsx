"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/models", label: "Models" },
  { href: "/technology", label: "Technology" },
  { href: "/performance", label: "Performance" },
  { href: "/configure", label: "Configure" },
  { href: "/about", label: "About" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { user, loading } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile drawer on navigation.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        scrolled || open ? "glass shadow-card" : "bg-transparent",
      )}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className="text-display text-lg font-semibold tracking-[0.35em] text-steel-100"
          data-cursor="pointer"
        >
          APEX
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                data-cursor="pointer"
                className={cn(
                  "text-xs font-medium uppercase tracking-[0.2em] transition-colors hover:text-steel-100",
                  pathname.startsWith(link.href) ? "text-accent-400" : "text-steel-300",
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right side */}
        <div className="hidden items-center gap-4 lg:flex">
          {loading ? (
            <div className="skeleton h-8 w-20 rounded-full" />
          ) : user ? (
            <Link
              href={user.role === "ADMIN" ? "/admin" : "/account"}
              data-cursor="pointer"
              className="text-xs font-medium uppercase tracking-[0.2em] text-steel-300 transition-colors hover:text-steel-100"
            >
              {user.role === "ADMIN" ? "Admin" : user.name.split(" ")[0]}
            </Link>
          ) : (
            <Link
              href="/login"
              data-cursor="pointer"
              className="text-xs font-medium uppercase tracking-[0.2em] text-steel-300 transition-colors hover:text-steel-100"
            >
              Sign in
            </Link>
          )}
          <Link
            href="/configure"
            data-cursor="pointer"
            className="rounded-full bg-steel-100 px-5 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-carbon-950 transition-all hover:bg-white hover:shadow-glow"
          >
            Configure
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className="flex size-11 flex-col items-center justify-center gap-1.5 lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          <span
            className={cn(
              "h-0.5 w-6 bg-steel-100 transition-transform duration-300",
              open && "translate-y-2 rotate-45",
            )}
          />
          <span
            className={cn("h-0.5 w-6 bg-steel-100 transition-opacity duration-300", open && "opacity-0")}
          />
          <span
            className={cn(
              "h-0.5 w-6 bg-steel-100 transition-transform duration-300",
              open && "-translate-y-2 -rotate-45",
            )}
          />
        </button>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden lg:hidden"
          >
            <ul className="space-y-1 px-4 pb-6 pt-2">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "block rounded-lg px-4 py-3 text-sm font-medium uppercase tracking-[0.18em] transition-colors",
                      pathname.startsWith(link.href)
                        ? "bg-carbon-800 text-accent-400"
                        : "text-steel-300 hover:bg-carbon-800 hover:text-steel-100",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li className="pt-2">
                <Link
                  href={user ? (user.role === "ADMIN" ? "/admin" : "/account") : "/login"}
                  className="block rounded-lg bg-steel-100 px-4 py-3 text-center text-sm font-semibold uppercase tracking-[0.18em] text-carbon-950"
                >
                  {user ? (user.role === "ADMIN" ? "Admin Dashboard" : "My Garage") : "Sign in"}
                </Link>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
