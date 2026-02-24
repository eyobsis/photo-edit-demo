import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type CartItem = {
  id: string;
  productId: string;
  productName: string;
  variationId: string;
  variationName: string;
  templateId?: string | null;
  previewUrl?: string | null;
  price: number;
  quantity: number;
  isAccessory?: boolean;
  addedAt: number;
};

interface CartState {
  items: CartItem[];
  promoCode: string;
  shippingDistrict: string;
  lastUpdated: number | null;
  addItem: (item: Omit<CartItem, "id" | "addedAt">) => void;
  addItems: (items: Omit<CartItem, "id" | "addedAt">[]) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  setPromoCode: (code: string) => void;
  setShippingDistrict: (district: string) => void;
  pruneExpired: () => void;
}

const CART_TTL_MS = 2 * 60 * 60 * 1000;

const createCartItem = (item: Omit<CartItem, "id" | "addedAt">): CartItem => ({
  ...item,
  id: `${item.variationId}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
  addedAt: Date.now(),
});

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      promoCode: "",
      shippingDistrict: "",
      lastUpdated: null,
      addItem: (item) =>
        set((state) => {
          const nextItems = [...state.items, createCartItem(item)];
          return { items: nextItems, lastUpdated: Date.now() };
        }),
      addItems: (items) =>
        set((state) => {
          const nextItems = [...state.items, ...items.map(createCartItem)];
          return { items: nextItems, lastUpdated: Date.now() };
        }),
      updateQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, quantity: Math.max(1, quantity) } : item,
          ),
          lastUpdated: Date.now(),
        })),
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
          lastUpdated: Date.now(),
        })),
      clearCart: () => set({ items: [], lastUpdated: Date.now() }),
      setPromoCode: (code) => set({ promoCode: code, lastUpdated: Date.now() }),
      setShippingDistrict: (district) => set({ shippingDistrict: district, lastUpdated: Date.now() }),
      pruneExpired: () => {
        const { lastUpdated } = get();
        if (!lastUpdated) return;
        if (Date.now() - lastUpdated > CART_TTL_MS) {
          set({ items: [], promoCode: "", shippingDistrict: "", lastUpdated: Date.now() });
        }
      },
    }),
    {
      name: "photo-print-cart",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (!state?.lastUpdated) return;
        if (Date.now() - state.lastUpdated > CART_TTL_MS) {
          state.clearCart();
        }
      },
    },
  ),
);
