import { create } from 'zustand';

export interface MenuItem {
  id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_veg: boolean;
  is_available: boolean;
  tags?: string[];
  menu_addons?: { id: string, name: string, price: number, is_active: boolean }[];
}

export interface CartItem extends MenuItem {
  quantity: number;
  cartItemId: string; // Unique ID for cart item considering addons
  selectedAddons?: { id: string, name: string, price: number }[];
}

interface CartState {
  items: CartItem[];
  tableNumber: string | null;
  customerName: string | null;
  customerPhone: string | null;
  addItem: (item: MenuItem, selectedAddons?: any[]) => void;
  removeItem: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  setTableNumber: (table: string | null) => void;
  setCustomerName: (name: string | null) => void;
  setCustomerPhone: (phone: string | null) => void;
  getTotal: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  tableNumber: null,
  customerName: null,
  customerPhone: null,

  setTableNumber: (table) => set({ tableNumber: table }),
  setCustomerName: (name) => set({ customerName: name }),
  setCustomerPhone: (phone) => set({ customerPhone: phone }),

  addItem: (item, selectedAddons = []) => {
    set((state) => {
      // Generate a unique ID for this cart item based on its ID and selected addons
      const addonString = selectedAddons.map((a: any) => a.id).sort().join(',');
      const cartItemId = `${item.id}-${addonString}`;

      const existingItem = state.items.find((i) => i.cartItemId === cartItemId);
      if (existingItem) {
        return {
          items: state.items.map((i) =>
            i.cartItemId === cartItemId ? { ...i, quantity: i.quantity + 1 } : i
          ),
        };
      }
      return { items: [...state.items, { ...item, quantity: 1, cartItemId, selectedAddons }] };
    });
  },

  removeItem: (cartItemId) => {
    set((state) => ({
      items: state.items.filter((i) => i.cartItemId !== cartItemId),
    }));
  },

  updateQuantity: (cartItemId, quantity) => {
    set((state) => ({
      items: quantity === 0 
        ? state.items.filter((i) => i.cartItemId !== cartItemId)
        : state.items.map((i) => (i.cartItemId === cartItemId ? { ...i, quantity } : i)),
    }));
  },

  clearCart: () => set({ items: [] }),

  getTotal: () => {
    return get().items.reduce((total, item) => {
      const addonTotal = (item.selectedAddons || []).reduce((sum, addon) => sum + addon.price, 0);
      return total + (item.price + addonTotal) * item.quantity;
    }, 0);
  },
}));
