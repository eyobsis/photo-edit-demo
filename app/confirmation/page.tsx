"use client";

import { useMemo } from "react";
import { useCartStore } from "@/store/cart-store";

export default function ConfirmationPage() {
  const items = useCartStore((state) => state.items);
  const orderNumber = useMemo(
    () => `PP-${Date.now().toString().slice(-6)}`,
    [],
  );

  return (
    <main className="page-gradient min-h-screen px-4 pb-16 pt-6">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <header className="surface-card p-6 text-center">
          <p className="section-label">Section 6</p>
          <h1 className="section-title">Order confirmed</h1>
          <p className="mt-2 text-sm text-slate-500">Order number: {orderNumber}</p>
        </header>

        <div className="surface-card p-6">
          <p className="text-sm font-semibold text-slate-900">Next steps (demo)</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>Automated email receipt sent to the guest.</li>
            <li>Owner notification with order summary and cloud folder link.</li>
            <li>Watermark-free print files queued for export after payment.</li>
          </ul>
        </div>

        <div className="surface-card p-6">
          <p className="text-sm font-semibold text-slate-900">Items</p>
          <div className="mt-3 space-y-2 text-sm text-slate-600">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between">
                <span>{item.variationName}</span>
                <span>x{item.quantity}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
