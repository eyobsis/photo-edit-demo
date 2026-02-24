"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getEventCategories, getEventPage } from "@/app/products/events";
import { ProductVariation } from "@/app/products/data";
import { useCartStore } from "@/store/cart-store";

export default function EventPage() {
  const params = useParams<{ eventId: string }>();
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);
  const event = getEventPage(params?.eventId);
  const categories = useMemo(() => getEventCategories(params?.eventId), [params?.eventId]);
  const [openCategories, setOpenCategories] = useState<string[]>([categories[0]?.id ?? ""]);
  const [activeVariation, setActiveVariation] = useState<ProductVariation | null>(null);
  const [activeProductName, setActiveProductName] = useState<string>("");

  const toggleCategory = (id: string) => {
    setOpenCategories((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSelectVariation = (variation: ProductVariation, productName: string) => {
    setActiveVariation(variation);
    setActiveProductName(productName);
  };

  const handleProceed = () => {
    if (!activeVariation) return;
    if (activeVariation.isAccessory) {
      addItem({
        productId: activeProductName,
        productName: activeProductName,
        variationId: activeVariation.id,
        variationName: `${activeVariation.name} · ${activeVariation.sizeLabel}`,
        templateId: null,
        previewUrl: null,
        price: activeVariation.price,
        quantity: 1,
        isAccessory: true,
      });
      router.push("/cart");
      return;
    }
    router.push(`/editor?variation=${activeVariation.id}`);
  };

  if (!event) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-10">
        <div className="mx-auto w-full max-w-4xl">
          <div className="surface-card p-8 text-center">
            <p className="section-label">Event not found</p>
            <h1 className="section-title">This event page is not configured.</h1>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page-gradient min-h-screen px-4 pb-16 pt-6 text-slate-900">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <section className="surface-card p-8">
          <p className="section-label">Event Storefront</p>
          <h1 className="section-title">{event.name}</h1>
          <p className="section-subtitle">{event.description}</p>
        </section>

        <section className="space-y-6">
          <div className="flex flex-col gap-2">
            <p className="section-label">Curated products</p>
            <h2 className="section-title">Event-only catalog</h2>
            <p className="section-subtitle">Only templates and sizes curated for this event appear here.</p>
          </div>

          <div className="space-y-4">
            {categories.map((category) => {
              const isOpen = openCategories.includes(category.id);
              return (
                <div key={category.id} className="surface-card p-5">
                  <button
                    type="button"
                    onClick={() => toggleCategory(category.id)}
                    className="flex w-full items-center justify-between text-left"
                  >
                    <div>
                      <p className="text-lg font-semibold text-slate-900">{category.name}</p>
                      <p className="text-sm text-slate-500">{category.description}</p>
                    </div>
                    <span className="badge-chip">{isOpen ? "Collapse" : "Expand"}</span>
                  </button>

                  {isOpen && (
                    <div className="mt-4 space-y-4">
                      {category.products.map((product) => (
                        <div key={product.id} className="surface-muted p-4">
                          <div className="flex flex-col gap-1">
                            <p className="text-sm font-semibold text-slate-900">{product.name}</p>
                            <p className="text-xs text-slate-500">{product.description}</p>
                          </div>
                          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {product.variations.map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => handleSelectVariation(item, product.name)}
                                className="surface-card p-4 text-left transition hover:border-slate-400"
                              >
                                <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                                <p className="text-xs text-slate-500">{item.sizeLabel} · Ratio {item.ratio}</p>
                                <p className="mt-2 text-sm font-semibold text-amber-600">${item.price.toFixed(2)}</p>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {activeVariation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="section-label">Product detail</p>
                <h3 className="text-xl font-semibold text-slate-900">{activeVariation.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVariation(null)}
                className="btn-outline"
              >
                Close
              </button>
            </div>
            <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
              <p className="text-xs text-slate-500">{activeProductName}</p>
              <p className="mt-2 text-sm text-slate-600">{activeVariation.description}</p>
              <p className="mt-4 text-lg font-semibold text-amber-600">${activeVariation.price.toFixed(2)}</p>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={handleProceed} className="btn-primary">
                Buy This
              </button>
              <p className="text-xs text-slate-500">Event-only purchase flow remains identical.</p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
