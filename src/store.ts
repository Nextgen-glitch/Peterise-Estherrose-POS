import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { initialMenuItems, initialInventory, initialStaff, initialSettings } from './data/initialData';

export type Category = string;

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  image?: string;
  availability: 'Available' | 'Low Stock' | 'Sold Out';
  inventoryItemId?: string; // Link to inventory
  sides?: string[];
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  price?: number;
  stock: number;
  lowStockLevel: number;
  unit: string;
}

export interface CartItem {
  id: string;
  menuItem: MenuItem;
  quantity: number;
  notes?: string;
}

export type OrderType = 'Dine-in' | 'Takeaway' | 'Delivery' | 'Catering';
export type PaymentMethod = 'Cash' | 'Card' | 'Bank Transfer' | 'Mobile Payment';
export type OrderStatus = 'Pending' | 'Preparing' | 'Completed' | 'Cancelled';
export type PaymentStatus = 'Paid' | 'Unpaid';

export interface Order {
  id: string;
  orderNumber: string;
  receiptNumber?: string;
  type: OrderType;
  customerName?: string;
  customerPhone?: string;
  items: CartItem[];
  subtotal: number;
  total: number;
  paymentMethod?: PaymentMethod;
  amountPaid: number;
  changeDue: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  cashierName: string;
  createdAt: string;
}

export interface Staff {
  id: string;
  name: string;
  role: 'Admin' | 'Cashier' | 'Kitchen Staff';
  pin: string;
}

export interface Settings {
  businessName: string;
  phone: string;
  address: string;
  receiptFooterMessage1: string;
  receiptFooterMessage2: string;
  currency: string;
}

interface AppState {
  categories: string[];
  setCategories: (cats: string[]) => void;
  addCategory: (cat: string) => void;
  deleteCategory: (cat: string) => void;

  inventoryCategories: string[];
  setInventoryCategories: (cats: string[]) => void;
  addInventoryCategory: (cat: string) => void;
  deleteInventoryCategory: (cat: string) => void;

  menuItems: MenuItem[];
  setMenuItems: (items: MenuItem[]) => void;
  updateMenuItem: (id: string, updates: Partial<MenuItem>) => void;
  addMenuItem: (item: MenuItem) => void;
  deleteMenuItem: (id: string) => void;

  inventory: InventoryItem[];
  setInventory: (items: InventoryItem[]) => void;
  updateInventoryStock: (id: string, amount: number) => void;
  addInventoryItem: (item: InventoryItem) => void;
  updateInventoryItem: (id: string, updates: Partial<InventoryItem>) => void;
  deleteInventoryItem: (id: string) => void;

  orders: Order[];
  addOrder: (order: Order) => void;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  
  staff: Staff[];
  addStaff: (member: Staff) => void;
  deleteStaff: (id: string) => void;
  settings: Settings;
  updateSettings: (settings: Partial<Settings>) => void;

  // Cart State (not persisted if we only want session, but persist is okay)
  cart: CartItem[];
  addToCart: (item: MenuItem, notes?: string) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  updateCartNote: (cartItemId: string, notes: string) => void;
  clearCart: () => void;
  
  orderType: OrderType;
  setOrderType: (type: OrderType) => void;
  
  customerName: string;
  setCustomerName: (name: string) => void;
  
  customerPhone: string;
  setCustomerPhone: (phone: string) => void;

  toast: { message: string; type: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;

  // Auth
  currentStaff: Staff | null;
  login: (pin: string) => boolean;
  logout: () => void;
}

const storeApi = create<AppState>()(
  persist(
    (set, get) => ({
      categories: ['Breakfast Plates', 'Sandwiches', 'Sides / Add-ons', 'Drinks / Extras', 'Catering / Bulk Orders'],
      setCategories: (cats) => set({ categories: cats }),
      addCategory: (cat) => set((state) => ({ categories: [...state.categories, cat] })),
      deleteCategory: (cat) => set((state) => ({ categories: state.categories.filter(c => c !== cat) })),

      inventoryCategories: ['Ingredient', 'Packaging', 'Utensils', 'Drink Supply'],
      setInventoryCategories: (cats) => set({ inventoryCategories: cats }),
      addInventoryCategory: (cat) => set((state) => ({ inventoryCategories: [...state.inventoryCategories, cat] })),
      deleteInventoryCategory: (cat) => set((state) => ({ inventoryCategories: state.inventoryCategories.filter(c => c !== cat) })),

      menuItems: initialMenuItems,
      setMenuItems: (items) => set({ menuItems: items }),
      updateMenuItem: (id, updates) => set((state) => ({
        menuItems: state.menuItems.map((item) => (item.id === id ? { ...item, ...updates } : item)),
      })),
      addMenuItem: (item) => set((state) => ({ menuItems: [...state.menuItems, item] })),
      deleteMenuItem: (id) => set((state) => ({ menuItems: state.menuItems.filter((i) => i.id !== id) })),

      inventory: initialInventory,
      setInventory: (items) => set({ inventory: items }),
      updateInventoryStock: (id, amount) => set((state) => {
        const newInventory = state.inventory.map((item) => (item.id === id ? { ...item, stock: item.stock + amount } : item));
        const updatedItem = newInventory.find(i => i.id === id);
        
        if (!updatedItem) return { inventory: newInventory };

        const newMenuItems = state.menuItems.map(menuItem => {
          if (menuItem.inventoryItemId === id) {
            let availability: MenuItem['availability'] = 'Available';
            if (updatedItem.stock <= 0) availability = 'Sold Out';
            else if (updatedItem.stock <= updatedItem.lowStockLevel) availability = 'Low Stock';
            return { ...menuItem, availability };
          }
          return menuItem;
        });

        return { inventory: newInventory, menuItems: newMenuItems };
      }),
      addInventoryItem: (item) => set((state) => ({ inventory: [...state.inventory, item] })),
      updateInventoryItem: (id, updates) => set((state) => {
        const newInventory = state.inventory.map((item) => (item.id === id ? { ...item, ...updates } : item));
        const updatedItem = newInventory.find(i => i.id === id);
        
        if (!updatedItem) return { inventory: newInventory };

        const newMenuItems = state.menuItems.map(menuItem => {
          if (menuItem.inventoryItemId === id) {
            let availability: MenuItem['availability'] = 'Available';
            if (updatedItem.stock <= 0) availability = 'Sold Out';
            else if (updatedItem.stock <= updatedItem.lowStockLevel) availability = 'Low Stock';
            return { ...menuItem, availability };
          }
          return menuItem;
        });

        return { inventory: newInventory, menuItems: newMenuItems };
      }),
      deleteInventoryItem: (id) => set((state) => ({ inventory: state.inventory.filter((i) => i.id !== id) })),

      orders: [],
      addOrder: (order) => set((state) => ({ orders: [order, ...state.orders] })),
      updateOrderStatus: (id, status) => set((state) => ({
        orders: state.orders.map((o) => (o.id === id ? { ...o, status } : o)),
      })),

      staff: initialStaff,
      addStaff: (member) => set((state) => ({ staff: [...state.staff, member] })),
      deleteStaff: (id) => set((state) => ({ staff: state.staff.filter((s) => s.id !== id) })),
      settings: initialSettings,
      updateSettings: (updates) => set((state) => ({ settings: { ...state.settings, ...updates } })),

      cart: [],
      addToCart: (menuItem, notes) => set((state) => {
        const existingItem = state.cart.find((i) => i.menuItem.id === menuItem.id && i.notes === notes);
        if (existingItem) {
          return {
            cart: state.cart.map((i) => (i.id === existingItem.id ? { ...i, quantity: i.quantity + 1 } : i)),
          };
        }
        return {
          cart: [...state.cart, { id: Math.random().toString(36).substring(7), menuItem, quantity: 1, notes }],
        };
      }),
      removeFromCart: (cartItemId) => set((state) => ({ cart: state.cart.filter((i) => i.id !== cartItemId) })),
      updateCartQuantity: (cartItemId, quantity) => set((state) => ({
        cart: quantity <= 0 
          ? state.cart.filter((i) => i.id !== cartItemId)
          : state.cart.map((i) => (i.id === cartItemId ? { ...i, quantity } : i)),
      })),
      updateCartNote: (cartItemId, notes) => set((state) => ({
        cart: state.cart.map((i) => (i.id === cartItemId ? { ...i, notes } : i)),
      })),
      clearCart: () => set({ cart: [], customerName: '', customerPhone: '' }),
      
      orderType: 'Dine-in',
      setOrderType: (type) => set({ orderType: type }),
      
      customerName: '',
      setCustomerName: (name) => set({ customerName: name }),
      
      customerPhone: '',
      setCustomerPhone: (phone) => set({ customerPhone: phone }),

      toast: null,
      showToast: (message, type = 'success') => {
        set({ toast: { message, type } });
        setTimeout(() => set({ toast: null }), 3000);
      },

      currentStaff: null,
      login: (pin) => {
        const user = get().staff.find(s => s.pin === pin);
        if (user) {
          set({ currentStaff: user });
          return true;
        }
        return false;
      },
      logout: () => set({ currentStaff: null }),
    }),
    {
      name: 'pos-storage',
    }
  )
);

export const useStore = storeApi;

