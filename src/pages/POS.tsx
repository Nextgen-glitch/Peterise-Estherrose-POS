import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useStore, Category, OrderType, PaymentMethod, MenuItem, Order } from '../store';
import { Search, Plus, Minus, Trash2, Printer, Save, HandCoins, AlertCircle, ChefHat, ShoppingCart, X, RefreshCcw } from 'lucide-react';
import { cn } from '../lib/utils';
import { format } from 'date-fns';
import { ReceiptPreviewModal } from '../components/ReceiptPrinter';

const ORDER_TYPES: OrderType[] = ['Dine-in', 'Takeaway', 'Delivery', 'Catering'];
const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'Card', 'Bank Transfer', 'Mobile Payment'];

export default function POS() {
  const categories = useStore(state => state.categories);
  const [activeCategory, setActiveCategory] = useState<Category>(categories[0] || '');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (categories.length > 0 && !categories.includes(activeCategory)) {
      setActiveCategory(categories[0]);
    }
  }, [categories, activeCategory]);
  
  const menuItems = useStore(state => state.menuItems);
  const cart = useStore(state => state.cart);
  const addToCart = useStore(state => state.addToCart);
  const removeFromCart = useStore(state => state.removeFromCart);
  const updateCartQuantity = useStore(state => state.updateCartQuantity);
  const updateCartNote = useStore(state => state.updateCartNote);
  const clearCart = useStore(state => state.clearCart);
  
  const orderType = useStore(state => state.orderType);
  const setOrderType = useStore(state => state.setOrderType);
  const customerName = useStore(state => state.customerName);
  const setCustomerName = useStore(state => state.setCustomerName);
  
  const settings = useStore(state => state.settings);
  const addOrder = useStore(state => state.addOrder);
  const orders = useStore(state => state.orders);
  const currentStaff = useStore(state => state.currentStaff);
  const inventory = useStore(state => state.inventory);
  const updateInventoryStock = useStore(state => state.updateInventoryStock);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [amountPaidStr, setAmountPaidStr] = useState('');
  
  const cartEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    cartEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [cart]);

  const [showCartOverlay, setShowCartOverlay] = useState(false);

  // New Receipt System State
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewOrder, setPreviewOrder] = useState<Order | null>(null);
  const [previewType, setPreviewType] = useState<'customer' | 'kitchen'>('customer');

  const subtotal = cart.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
  const total = subtotal;
  const amountPaid = useMemo(() => {
    if (amountPaidStr === '') return total;
    const val = parseFloat(amountPaidStr);
    return isNaN(val) ? 0 : val;
  }, [amountPaidStr, total]);
  const changeDue = Math.max(0, amountPaid - total);

  // Global Print state
  const showToast = useStore(state => state.showToast);

  const filteredItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchesCategory = item.category === activeCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      return searchQuery ? matchesSearch : matchesCategory;
    });
  }, [menuItems, activeCategory, searchQuery]);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    
    if (amountPaid < total && paymentMethod === 'Cash') {
      showToast('Amount paid is less than the total.', 'error');
      return;
    }

    // Decrement inventory based on linked items
    cart.forEach(item => {
      if (item.menuItem.inventoryItemId) {
        updateInventoryStock(item.menuItem.inventoryItemId, -item.quantity);
      }
      
      // Keep legacy simulation for non-linked items if they fall into categories
      else {
        if (item.menuItem.category.includes('Plates') || item.menuItem.category.includes('Catering')) {
          const plateAttr = inventory.find(i => i.name === 'Large Plates');
          if (plateAttr) updateInventoryStock(plateAttr.id, -item.quantity);
          const forkAttr = inventory.find(i => i.name === 'Forks');
          if (forkAttr) updateInventoryStock(forkAttr.id, -item.quantity);
        }
        if (item.menuItem.category.includes('Drinks')) {
          const cupAttr = inventory.find(i => i.name === 'Cups');
          if (cupAttr) updateInventoryStock(cupAttr.id, -item.quantity);
        }
      }
    });

    const newOrder: Order = {
      id: Math.random().toString(36).substring(7),
      orderNumber: `ORD-${Date.now().toString().slice(-4)}`,
      receiptNumber: `REC-${Math.floor(100000 + Math.random() * 900000)}`,
      type: orderType,
      customerName,
      items: [...cart],
      subtotal,
      total,
      paymentMethod,
      amountPaid: amountPaid,
      changeDue: changeDue,
      status: 'Completed' as const,
      paymentStatus: 'Paid' as const,
      cashierName: currentStaff?.name || 'Unknown',
      createdAt: new Date().toISOString(),
    };

    addOrder(newOrder);
    setPreviewOrder(newOrder);
    setPreviewType('customer');
    setIsPreviewOpen(true);
    
    setShowCartOverlay(false);
    clearCart();
    setAmountPaidStr('');
    setCustomerName('');
    showToast('Order completed successfully.', 'success');
  };

  const printLastReceipt = () => {
    if (orders.length > 0) {
      setPreviewOrder(orders[0]); // orders are unshifted, so index 0 is latest
      setPreviewType('customer');
      setIsPreviewOpen(true);
    } else {
      showToast('No orders found.', 'error');
    }
  };

  const printKitchenTicket = () => {
    if (cart.length === 0) {
      showToast('Cart is empty.', 'error');
      return;
    }
    
    const tempOrder: any = {
      orderNumber: `KT-${Date.now().toString().slice(-4)}`,
      type: orderType,
      customerName,
      items: [...cart],
      cashierName: currentStaff?.name || 'Unknown',
      createdAt: new Date().toISOString(),
    };
    
    setPreviewOrder(tempOrder);
    setPreviewType('kitchen');
    setIsPreviewOpen(true);
  };

  return (
    <div className="flex h-full bg-[var(--color-brand-background)] print:bg-white">
      {/* MENU SECTION */}
      <div className="flex-1 flex flex-col h-full bg-white print:hidden relative z-0">
        <div className="px-6 pt-6 pb-2 shrink-0">
          <div className="relative w-full max-w-md mb-4 hidden">
             {/* Hid this because we are putting search below */}
          </div>
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search menu item..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 ring-[var(--color-brand-primary)]/20 border-transparent transition-all"
            />
          </div>
          
          <div className="flex space-x-2 overflow-x-auto mt-6 pb-2 no-scrollbar">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => { setActiveCategory(category); setSearchQuery(''); }}
                className={cn(
                  "px-5 py-2.5 text-sm font-semibold rounded-full whitespace-nowrap transition-all",
                  activeCategory === category && !searchQuery
                    ? "bg-[var(--color-brand-primary)] text-white shadow-sm"
                    : "bg-white text-gray-500 border border-gray-200 hover:border-gray-300"
                )}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-24 lg:pb-6 min-h-0">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 content-start">
            {filteredItems.map(item => (
              <div 
                key={item.id}
                onClick={() => {
                  if (item.availability !== 'Sold Out') addToCart(item);
                }}
                className={cn(
                  "bg-white border border-gray-200 rounded-xl p-4 flex flex-col hover:border-[var(--color-brand-primary)] hover:shadow-md cursor-pointer transition-all active:scale-[0.98]",
                  item.availability === 'Sold Out' 
                    ? "opacity-80 grayscale cursor-not-allowed border-gray-200" 
                    : ""
                )}
              >
                <div className="flex justify-between items-start mb-2">
                   <div className="h-10 w-10 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400">
                     <ChefHat size={20} />
                   </div>
                  {item.availability === 'Sold Out' ? (
                    <span className="text-[10px] bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded uppercase">Sold Out</span>
                  ) : item.availability === 'Low Stock' ? (
                     <span className="text-[10px] bg-yellow-100 text-yellow-700 font-bold px-2 py-0.5 rounded uppercase">Low Stock</span>
                  ) : (
                     <span className="text-[10px] bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded uppercase">Available</span>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-sm leading-tight text-gray-800">{item.name}</h3>
                  <p className="text-xs text-gray-400 mt-1 line-clamp-1">{item.category}</p>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="font-bold text-[var(--color-brand-primary)]">
                    {settings.currency}{item.price.toFixed(2)}
                  </span>
                  <button className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center font-bold transition-colors",
                    item.availability === 'Sold Out' ? "bg-gray-200 text-gray-400" : "bg-[var(--color-brand-accent)] text-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary)] hover:text-white"
                  )}>
                    +
                  </button>
                </div>
              </div>
            ))}
            
            {filteredItems.length === 0 && (
              <div className="col-span-full py-12 flex flex-col items-center justify-center text-gray-400">
                <Search size={48} className="mb-4 opacity-20" />
                <p>No menu items found</p>
              </div>
            )}
          </div>
        </div>
        
        {/* FLOATING CART BAR (ALL SCREENS) */}
        {cart.length > 0 && !showCartOverlay && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm z-40">
            <button 
              onClick={() => setShowCartOverlay(true)}
              className="w-full bg-white/95 backdrop-blur-md shadow-[0_12px_40px_rgb(0,0,0,0.15)] border border-white/60 text-gray-900 rounded-2xl p-4 flex items-center justify-between transition-all transform hover:-translate-y-1 hover:shadow-[0_16px_50px_rgb(0,0,0,0.2)] active:scale-[0.98] active:shadow-md"
            >
              <div className="flex items-center gap-3 overflow-hidden pr-4">
                <div className="bg-[var(--color-brand-primary)] text-white rounded-full min-w-[2.5rem] h-10 flex items-center justify-center font-bold text-base px-2 shadow-sm shrink-0 shadow-[var(--color-brand-primary)]/40">
                  {cart.reduce((s, i) => s + i.quantity, 0)}
                </div>
                <div className="flex flex-col items-start min-w-0 pr-2">
                  <span className="font-bold tracking-wide truncate text-base">View Cart</span>
                  <span className="text-xs text-gray-500 truncate w-full text-left">
                    Added: {cart[cart.length - 1]?.menuItem.name}
                  </span>
                </div>
              </div>
              <span className="font-bold text-xl whitespace-nowrap shrink-0 pr-2">{settings.currency}{total.toFixed(2)}</span>
            </button>
          </div>
        )}
      </div>

      {/* CART OVERLAY */}
      <section className={cn(
        "fixed inset-y-0 right-0 h-[100dvh] w-full sm:w-[400px] bg-white flex flex-col shrink-0 print:hidden z-50 shadow-2xl transition-transform duration-300 transform overflow-y-auto",
        showCartOverlay ? "translate-x-0" : "translate-x-full"
      )}>
        {/* Order Meta */}
        <div className="p-4 border-b border-gray-100 relative bg-white shrink-0">
          <button 
            onClick={() => setShowCartOverlay(false)}
            className="absolute top-4 right-4 p-1.5 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors z-10"
          >
            <X size={20} />
          </button>
          <div className="flex justify-between items-center mb-4 pr-10">
             <h2 className="font-bold text-lg text-gray-800">Current Order</h2>
             <span className="text-xs font-bold text-white bg-[var(--color-brand-primary)] px-2 py-1 rounded uppercase tracking-wider">{orderType}</span>
          </div>
          
          <div className="grid grid-cols-2 gap-2 mb-4">
            {ORDER_TYPES.map(type => (
              <button
                key={type}
                onClick={() => setOrderType(type)}
                className={cn(
                  "py-1.5 px-2 text-[10px] font-bold rounded border uppercase tracking-wider transition-all",
                  orderType === type 
                    ? "border-[var(--color-brand-primary)] bg-[var(--color-brand-accent)] text-[var(--color-brand-primary)]"
                    : "border-gray-200 text-gray-500 hover:bg-gray-50"
                )}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="space-y-2">
             <input
               type="text"
               placeholder="Customer Name"
               value={customerName}
               onChange={(e) => setCustomerName(e.target.value)}
               className="w-full px-3 py-2 bg-gray-50 rounded border-transparent text-sm placeholder:text-gray-400 focus:bg-white focus:ring-1 ring-[var(--color-brand-primary)] transition-all outline-none"
             />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 p-4 shrink-0">
          <div className="flex flex-col space-y-4">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-gray-400 py-12">
                 <ShoppingCart size={32} className="mb-4 opacity-20" />
                 <p className="text-sm font-medium">Cart is empty</p>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.id} className="flex items-start space-x-3 group relative">
                  <div className="flex-1">
                    <p className="text-sm font-bold text-gray-800 leading-tight pr-4">{item.menuItem.name}</p>
                    {item.notes && <p className="text-[10px] text-gray-500 italic mt-0.5">Note: {item.notes}</p>}
                    
                    <div className="flex items-center space-x-2 mt-2">
                      <button 
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        className="w-6 h-6 bg-gray-100 hover:bg-gray-200 rounded text-xs flex items-center justify-center transition-colors text-gray-600"
                      >
                        {item.quantity === 1 ? <Trash2 size={12} className="text-red-500" /> : <Minus size={12} />}
                      </button>
                      <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        className="w-6 h-6 bg-gray-100 hover:bg-gray-200 rounded text-xs flex items-center justify-center transition-colors text-gray-600"
                      >
                        <Plus size={12} />
                      </button>
                      <button 
                        onClick={() => {
                           const note = prompt('Add note (e.g. No onions, Extra sauce):', item.notes || '');
                           if (note !== null) {
                              updateCartNote(item.id, note);
                           }
                        }}
                        className="ml-auto text-[10px] font-bold text-[var(--color-brand-primary)] bg-[var(--color-brand-accent)] px-2 py-1 rounded transition-opacity uppercase tracking-wider"
                      >
                        {item.notes ? 'Edit Note' : 'Add Note'}
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-gray-800 shrink-0">{settings.currency}{(item.menuItem.price * item.quantity).toFixed(2)}</p>
                </div>
              ))
            )}
            <div ref={cartEndRef} />
          </div>
        </div>

        {/* Payment Summary */}
        <div className="p-4 bg-gray-50 border-t border-gray-200 space-y-3 shrink-0">
          <div className="flex items-center justify-between mb-2">
            <button onClick={clearCart} className="text-xs text-red-500 font-bold uppercase tracking-wider hover:bg-red-50 px-2 py-1 rounded transition-colors disabled:opacity-50" disabled={cart.length === 0}>
               Clear Order
            </button>
          </div>
          
          <div className="flex justify-between text-sm text-gray-600">
            <span>Subtotal</span>
            <span className="font-medium">{settings.currency}{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between mt-1 pt-1 border-t border-gray-200">
            <span className="text-sm font-bold text-gray-800">Grand Total</span>
            <span className="text-xl font-black text-[var(--color-brand-primary)] leading-none">{settings.currency}{total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between mt-1 pt-1 text-sm text-gray-600">
            <span>Amount Paid</span>
            <input 
              type="number"
              value={amountPaidStr}
              onChange={(e) => setAmountPaidStr(e.target.value)}
              placeholder="0.00"
              className="w-24 text-right bg-transparent border-b border-gray-300 focus:border-[var(--color-brand-primary)] outline-none font-medium"
            />
          </div>
          <div className="flex justify-between text-sm font-bold text-gray-800">
            <span>Change Due</span>
            <span className={changeDue > 0 ? "text-green-600" : ""}>{settings.currency}{changeDue.toFixed(2)}</span>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-4">
             {PAYMENT_METHODS.filter(m => m === 'Cash' || m === 'Card' || m === 'Bank Transfer').map(method => (
                <button
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  className={cn(
                    "py-2.5 rounded-lg text-[10px] font-bold flex items-center justify-center space-x-1 transition-all",
                    paymentMethod === method
                      ? "bg-[var(--color-brand-primary)] text-white shadow-sm"
                      : "bg-white border border-gray-300 text-gray-600 hover:bg-gray-50"
                  )}
                >
                  <span>{method === 'Cash' ? "💵" : method === 'Card' ? "💳" : "🏦"}</span>
                  <span>{method === 'Bank Transfer' ? 'Transfer' : method}</span>
                </button>
             ))}
          </div>

          <div className="flex gap-2">
			 <button
			   onClick={printKitchenTicket}
			   disabled={cart.length === 0}
			   className="py-4 px-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50 flex items-center justify-center shrink-0 w-16"
			   title="Kitchen Ticket"
			 >
			   <ChefHat size={20} />
			 </button>
             <button
               onClick={printLastReceipt}
               className="py-4 px-2 bg-white border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center shrink-0 w-16"
               title="Print Last Receipt"
             >
               <RefreshCcw size={20} />
             </button>
             <button 
               onClick={handleCheckout}
               disabled={cart.length === 0}
               className="flex-1 w-full py-4 bg-[var(--color-brand-secondary)] text-white font-black tracking-wide rounded-xl text-sm shadow-lg shadow-[var(--color-brand-secondary)]/20 hover:scale-[1.01] transition-transform active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100 uppercase"
             >
                Complete & Print
             </button>
          </div>
        </div>
      </section>

      <ReceiptPreviewModal 
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        order={previewOrder}
        type={previewType}
        onNewOrder={() => {
          setIsPreviewOpen(false);
          setShowCartOverlay(false);
        }}
      />
    </div>
  );
}
