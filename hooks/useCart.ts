import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Product } from "@/types";

export interface LocalCartItem {
  productId: string;
  product: Product;
  quantity: number;
}

interface CartState {
  items: LocalCartItem[];
  postcode: string | null;
  deliverySlot: string | null;
  loading: boolean;
  setPostcode: (postcode: string | null) => void;
  setDeliverySlot: (slot: string | null) => void;
  fetchCart: () => Promise<void>;
  addItem: (product: Product, quantity: number, isAuthenticated?: boolean) => Promise<void>;
  updateQuantity: (productId: string, quantity: number, isAuthenticated?: boolean) => Promise<void>;
  removeItem: (productId: string, isAuthenticated?: boolean) => Promise<void>;
  clearCart: (isAuthenticated?: boolean) => Promise<void>;
  getCartSubtotal: () => number;
  getCartCount: () => number;
  getDeliveryFee: () => number;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      postcode: null,
      deliverySlot: null,
      loading: false,

      setPostcode: (postcode) => set({ postcode }),
      setDeliverySlot: (deliverySlot) => set({ deliverySlot }),

      fetchCart: async () => {
        set({ loading: true });
        try {
          const res = await fetch("/api/cart");
          if (res.ok) {
            const result = await res.json();
            if (result.success && result.data && result.data.items) {
              const dbItems = result.data.items.map((item: any) => ({
                productId: item.productId,
                product: item.product,
                quantity: item.quantity,
              }));
              set({ items: dbItems });
            }
          }
        } catch (error) {
          console.error("Failed to fetch cart from DB:", error);
        } finally {
          set({ loading: false });
        }
      },

      addItem: async (product, quantity, isAuthenticated = false) => {
        const currentItems = get().items;
        const existingItem = currentItems.find((item) => item.productId === product.id);

        let newItems;
        if (existingItem) {
          newItems = currentItems.map((item) =>
            item.productId === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        } else {
          newItems = [...currentItems, { productId: product.id, product, quantity }];
        }

        // Optimistically set state
        set({ items: newItems });

        if (isAuthenticated) {
          try {
            await fetch("/api/cart", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ productId: product.id, quantity }),
            });
          } catch (error) {
            console.error("Failed to sync item addition to DB:", error);
          }
        }
      },

      updateQuantity: async (productId, quantity, isAuthenticated = false) => {
        if (quantity <= 0) {
          get().removeItem(productId, isAuthenticated);
          return;
        }

        const currentItems = get().items;
        const newItems = currentItems.map((item) =>
          item.productId === productId ? { ...item, quantity } : item
        );

        set({ items: newItems });

        if (isAuthenticated) {
          try {
            await fetch("/api/cart", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ productId, quantity }),
            });
          } catch (error) {
            console.error("Failed to sync quantity update to DB:", error);
          }
        }
      },

      removeItem: async (productId, isAuthenticated = false) => {
        const currentItems = get().items;
        const newItems = currentItems.filter((item) => item.productId !== productId);

        set({ items: newItems });

        if (isAuthenticated) {
          try {
            await fetch(`/api/cart?productId=${productId}`, {
              method: "DELETE",
            });
          } catch (error) {
            console.error("Failed to sync item removal to DB:", error);
          }
        }
      },

      clearCart: async (isAuthenticated = false) => {
        set({ items: [] });
        if (isAuthenticated) {
          try {
            await fetch("/api/cart?clear=true", {
              method: "DELETE",
            });
          } catch (error) {
            console.error("Failed to clear cart in DB:", error);
          }
        }
      },

      getCartSubtotal: () => {
        return get().items.reduce((total, item) => total + item.product.price * item.quantity, 0);
      },

      getCartCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0);
      },

      getDeliveryFee: () => {
        const subtotal = get().getCartSubtotal();
        if (subtotal === 0) return 0;
        return subtotal >= 40 ? 0 : 3.50;
      },
    }),
    {
      name: "asda-cart-storage",
      partialize: (state) => ({
        items: state.items,
        postcode: state.postcode,
        deliverySlot: state.deliverySlot,
      }),
    }
  )
);
