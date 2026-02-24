"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCartStore } from "@/store/cart-store";
import clsx from "clsx";

const navLinks = [
  { href: "/", label: "Products" },
  { href: "/editor", label: "Editor" },
  { href: "/cart", label: "Cart" },
  { href: "/checkout", label: "Checkout" },
  { href: "/admin", label: "Admin" },
];

export const SiteHeader = () => {
  const pathname = usePathname();
  const itemCount = useCartStore((state) => state.items.reduce((sum, item) => sum + item.quantity, 0));

  return (
    <header className="sticky top-0 z-40 bg-transparent">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="pill-surface flex w-full flex-wrap items-center justify-between gap-3 px-5 py-3 sm:flex-nowrap">
          <div>
            <Link href="/" className="text-lg font-semibold text-slate-900">
              photobooth
            </Link>
            <p className="text-[11px] text-slate-500">Share your photos</p>
          </div>
          <nav className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={clsx(
                "rounded-full px-4 py-2 transition",
                pathname === link.href
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900",
              )}
            >
              {link.label}
            </Link>
          ))}
            <Link
              href="/events/wedding-studio"
              className="ml-2 inline-flex items-center gap-2 rounded-full border border-[var(--border-soft)] bg-white px-3 py-1 text-[11px] font-semibold text-slate-700"
            >
              Event
            </Link>
            <Link
              href="/cart"
              className="ml-2 inline-flex items-center gap-2 rounded-full border border-[var(--border-soft)] bg-white px-3 py-1 text-[11px] font-semibold text-slate-700"
            >
              Cart
              <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-600">
                {itemCount}
              </span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
};
