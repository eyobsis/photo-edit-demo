"use client";

import { productCategories } from "@/app/products/data";
import { templates } from "@/app/templates/data";
import { stickerOptions } from "@/app/templates/stickers";

export default function AdminPage() {
  return (
    <main className="page-gradient min-h-screen px-4 pb-16 pt-6">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <header className="surface-card p-6">
          <p className="section-label">Section 7</p>
          <h1 className="section-title">Admin controls (demo)</h1>
          <p className="section-subtitle">Config-first dashboard to manage products, templates, and promos.</p>
        </header>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="surface-card p-5">
            <p className="text-sm font-semibold text-slate-900">Categories & Products</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {productCategories.map((category) => (
                <li key={category.id}>
                  {category.name} · {category.products.reduce((sum, p) => sum + p.variations.length, 0)} variations
                </li>
              ))}
            </ul>
            <button type="button" className="btn-outline mt-4">Edit catalog</button>
          </div>

          <div className="surface-card p-5">
            <p className="text-sm font-semibold text-slate-900">Templates</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {templates.map((template) => (
                <li key={template.id}>
                  {template.name} · Slot {template.slot.width}×{template.slot.height}
                </li>
              ))}
            </ul>
            <button type="button" className="btn-outline mt-4">Upload template</button>
          </div>

          <div className="surface-card p-5">
            <p className="text-sm font-semibold text-slate-900">Stickers & Fonts</p>
            <p className="mt-3 text-sm text-slate-600">{stickerOptions.length} sticker assets loaded.</p>
            <button type="button" className="btn-outline mt-4">Manage assets</button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="surface-card p-5">
            <p className="text-sm font-semibold text-slate-900">Shipping & Promo Rules</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-3 text-xs text-slate-500">
                District pricing list (editable)
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-3 text-xs text-slate-500">
                Promo codes with expiration
              </div>
            </div>
            <button type="button" className="btn-outline mt-4">Update pricing</button>
          </div>

          <div className="surface-card p-5">
            <p className="text-sm font-semibold text-slate-900">Event Pages</p>
            <p className="mt-2 text-sm text-slate-600">Create isolated URLs with curated product sets.</p>
            <button type="button" className="btn-outline mt-4">Create event</button>
          </div>
        </div>
      </div>
    </main>
  );
}
