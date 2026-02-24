"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cart-store";

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const shippingDistrict = useCartStore((state) => state.shippingDistrict);
  const pruneExpired = useCartStore((state) => state.pruneExpired);
  const [paymentMethod, setPaymentMethod] = useState<"bank" | "cod">("bank");

  useEffect(() => {
    pruneExpired();
  }, [pruneExpired]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  return (
    <main className="page-gradient min-h-screen px-4 pb-16 pt-6">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <header className="surface-card p-6">
          <p className="section-label">Section 5</p>
          <h1 className="section-title">Checkout & Verification</h1>
          <p className="section-subtitle">Review the order and confirm payment details.</p>
        </header>

        <div className="surface-card p-6">
          <p className="text-sm font-semibold text-slate-900">Order summary</p>
          <div className="mt-3 space-y-2 text-sm text-slate-600">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between">
                <span>{item.variationName}</span>
                <span>x{item.quantity}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between text-sm font-semibold text-slate-900">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <p className="mt-2 text-xs text-slate-400">Shipping district: {shippingDistrict || "Not selected"}</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_0.8fr]">
          <form className="surface-card p-6">
            <p className="text-sm font-semibold text-slate-900">Guest details</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input placeholder="Full name" className="rounded-2xl border border-slate-200 px-4 py-2 text-sm" />
              <input placeholder="Phone" className="rounded-2xl border border-slate-200 px-4 py-2 text-sm" />
              <input placeholder="Facebook name" className="rounded-2xl border border-slate-200 px-4 py-2 text-sm" />
              <input placeholder="Email" className="rounded-2xl border border-slate-200 px-4 py-2 text-sm" />
            </div>
            <textarea
              placeholder="Address"
              className="mt-3 w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm"
              rows={3}
            />
            <textarea
              placeholder="Notes"
              className="mt-3 w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm"
              rows={3}
            />

            <div className="mt-6">
              <p className="text-sm font-semibold text-slate-900">Mode of payment</p>
              <div className="mt-2 flex flex-col gap-2 text-sm text-slate-600">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "bank"}
                    onChange={() => setPaymentMethod("bank")}
                  />
                  Online Banking
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                  />
                  Cash on Delivery (COD)
                </label>
              </div>
            </div>
          </form>

          <aside className="space-y-4">
            {paymentMethod === "bank" && (
              <div className="surface-card p-6">
                <p className="text-sm font-semibold text-slate-900">Upload receipt</p>
                <div className="mt-3 flex h-40 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500">
                  QR Code Placeholder
                </div>
                <input type="file" className="mt-3 w-full text-sm" />
              </div>
            )}
            <button
              type="button"
              className="btn-primary w-full"
              onClick={() => router.push("/confirmation")}
            >
              Place Order
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}
