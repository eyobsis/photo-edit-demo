"use client";

import Image from "next/image";
import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cart-store";

const shippingOptions = [
  { id: "d1", label: "Downtown", fee: 4 },
  { id: "d2", label: "Midtown", fee: 6 },
  { id: "d3", label: "Uptown", fee: 8 },
];

export default function CartPage() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const promoCode = useCartStore((state) => state.promoCode);
  const shippingDistrict = useCartStore((state) => state.shippingDistrict);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const setPromoCode = useCartStore((state) => state.setPromoCode);
  const setShippingDistrict = useCartStore((state) => state.setShippingDistrict);
  const pruneExpired = useCartStore((state) => state.pruneExpired);

  useEffect(() => {
    pruneExpired();
  }, [pruneExpired]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );
  const shippingFee = useMemo(
    () => shippingOptions.find((option) => option.id === shippingDistrict)?.fee ?? 0,
    [shippingDistrict],
  );
  const total = subtotal + shippingFee;

  return (
    <main className="page-gradient min-h-screen px-4 pb-16 pt-6">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <header className="surface-card p-6">
          <p className="section-label">Section 4</p>
          <h1 className="section-title">Cart</h1>
          <p className="section-subtitle">Watermarked thumbnails keep proofs safe.</p>
        </header>

        {items.length === 0 ? (
          <div className="surface-muted p-8 text-center text-sm text-slate-500">
            Your cart is empty. Pick a product on the homepage to start.
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="surface-card p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="relative h-28 w-36 overflow-hidden rounded-2xl border border-slate-100 bg-slate-50">
                      {item.previewUrl ? (
                        <Image src={item.previewUrl} alt="Preview" fill sizes="144px" className="object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-slate-400">No preview</div>
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-900">{item.variationName}</p>
                      <p className="text-xs text-slate-500">{item.productName}</p>
                      <p className="mt-2 text-sm font-semibold text-amber-600">${item.price.toFixed(2)}</p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className="btn-outline"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          −
                        </button>
                        <span className="text-sm font-semibold text-slate-700">{item.quantity}</span>
                        <button
                          type="button"
                          className="btn-outline"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      {!item.isAccessory && (
                        <button
                          type="button"
                          className="btn-outline"
                          onClick={() => router.push(`/editor?variation=${item.variationId}`)}
                        >
                          Edit
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={() => removeItem(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="space-y-4">
              <div className="surface-card p-5">
                <p className="text-sm font-semibold text-slate-900">Promo code</p>
                <input
                  value={promoCode}
                  onChange={(event) => setPromoCode(event.target.value)}
                  placeholder="Enter code"
                  className="mt-3 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm"
                />
              </div>
              <div className="surface-card p-5">
                <p className="text-sm font-semibold text-slate-900">Shipping fee</p>
                <select
                  value={shippingDistrict}
                  onChange={(event) => setShippingDistrict(event.target.value)}
                  className="mt-3 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm"
                >
                  <option value="">Select district</option>
                  {shippingOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label} · ${option.fee.toFixed(2)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="surface-card p-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="font-semibold text-slate-900">${subtotal.toFixed(2)}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="text-slate-500">Shipping</span>
                  <span className="font-semibold text-slate-900">${shippingFee.toFixed(2)}</span>
                </div>
                <div className="mt-3 flex items-center justify-between text-base font-semibold text-slate-900">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => router.push("/checkout")}
                  className="btn-primary mt-4 w-full"
                >
                  Continue to Checkout
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
