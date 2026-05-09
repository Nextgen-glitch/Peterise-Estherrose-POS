import { useStore, OrderStatus, Order } from '../store';
import { format } from 'date-fns';
import { cn } from '../lib/utils';
import { Search, Eye, Filter, Printer, ChefHat } from 'lucide-react';
import { useState } from 'react';
import { ReceiptPreviewModal } from '../components/ReceiptPrinter';

export default function Orders() {
  const allOrders = useStore(state => state.orders);
  const updateOrderStatus = useStore(state => state.updateOrderStatus);
  const settings = useStore(state => state.settings);
  const currentStaff = useStore(state => state.currentStaff);
  const showToast = useStore(state => state.showToast);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('All');
  const [selectedOrderDetail, setSelectedOrderDetail] = useState<Order | null>(null);

  // New Receipt System State
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewOrder, setPreviewOrder] = useState<Order | null>(null);
  const [previewType, setPreviewType] = useState<'customer' | 'kitchen'>('customer');
  
  const orders = currentStaff?.role === 'Admin'
    ? allOrders
    : allOrders.filter(o => o.cashierName === currentStaff?.name);

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.orderNumber.toLowerCase().includes(search.toLowerCase()) || 
                          (order.customerName || '').toLowerCase().includes(search.toLowerCase()) ||
                          order.id.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === 'All' ? true : order.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="p-6 h-full flex flex-col bg-[var(--color-brand-background)]">
      <div className="flex justify-between items-center mb-6 shrink-0">
        <h1 className="text-2xl font-bold text-gray-900">Recent Orders</h1>
        
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search orders..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 ring-[var(--color-brand-primary)]/20 border-transparent transition-all w-64"
            />
          </div>
          
          <select 
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 ring-[var(--color-brand-primary)]/20 border-transparent transition-all"
          >
            <option value="All">All Types</option>
            <option value="Dine-in">Dine-in</option>
            <option value="Takeaway">Takeaway</option>
            <option value="Delivery">Delivery</option>
            <option value="Catering">Catering</option>
          </select>
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-white rounded-2xl shadow-sm border border-gray-100">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b border-gray-100 sticky top-0 z-10">
            <tr>
              <th className="p-4 font-semibold text-sm text-gray-600">Order ID</th>
              <th className="p-4 font-semibold text-sm text-gray-600">Date & Time</th>
              <th className="p-4 font-semibold text-sm text-gray-600">Customer</th>
              <th className="p-4 font-semibold text-sm text-gray-600">Type</th>
              <th className="p-4 font-semibold text-sm text-gray-600">Amount</th>
              <th className="p-4 font-semibold text-sm text-gray-600">Status</th>
              <th className="p-4 font-semibold text-sm text-gray-600 w-24">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredOrders.map(order => (
              <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="p-4 font-medium text-gray-900">{order.orderNumber}</td>
                <td className="p-4 text-sm text-gray-500">{format(new Date(order.createdAt), 'MMM d, yyyy h:mm a')}</td>
                <td className="p-4 text-sm text-gray-700">{order.customerName || '-'}</td>
                <td className="p-4">
                  <span className={cn(
                    "px-3 py-1 rounded-full text-xs font-medium border",
                    order.type === 'Dine-in' ? "bg-blue-50 text-blue-700 border-blue-200" :
                    order.type === 'Takeaway' ? "bg-purple-50 text-purple-700 border-purple-200" :
                    order.type === 'Delivery' ? "bg-orange-50 text-orange-700 border-orange-200" :
                    "bg-[var(--color-brand-accent)] text-[var(--color-brand-primary)] border-green-200"
                  )}>
                    {order.type}
                  </span>
                </td>
                <td className="p-4 font-semibold text-gray-900">{settings.currency}{order.total.toFixed(2)}</td>
                <td className="p-4">
                  <select
                    value={order.status}
                    onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                    className={cn(
                      "text-sm font-medium px-2 py-1 rounded-lg border outline-none",
                      order.status === 'Completed' ? 'bg-green-50 border-green-200 text-green-700' :
                      order.status === 'Pending' ? 'bg-yellow-50 border-yellow-200 text-yellow-700' :
                      order.status === 'Preparing' ? 'bg-blue-50 border-blue-200 text-blue-700' :
                      'bg-red-50 border-red-200 text-red-700'
                    )}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Preparing">Preparing</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
                <td className="p-4">
                   <button 
                     onClick={() => setSelectedOrderDetail(order)}
                     className="p-2 text-gray-400 hover:text-[var(--color-brand-primary)] transition-colors rounded-lg hover:bg-[var(--color-brand-accent)]"
                   >
                     <Eye size={18} />
                   </button>
                </td>
              </tr>
            ))}
            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-gray-400">
                   No orders found matching your criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Order Details Modal */}
      {selectedOrderDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Order {selectedOrderDetail.orderNumber}</h2>
                <p className="text-xs text-gray-500">{format(new Date(selectedOrderDetail.createdAt), 'MMMM d, yyyy h:mm a')}</p>
              </div>
              <button 
                onClick={() => setSelectedOrderDetail(null)}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
              >
                <Search className="rotate-45" size={20} />
              </button>
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                <div>
                  <span className="text-gray-400 block mb-1">Customer</span>
                  <span className="font-semibold text-gray-800">{selectedOrderDetail.customerName || 'Walk-in Customer'}</span>
                </div>
                <div>
                  <span className="text-gray-400 block mb-1">Status</span>
                  <span className={cn(
                    "px-2 py-0.5 rounded-full text-xs font-bold",
                    selectedOrderDetail.status === 'Completed' ? 'bg-green-50 text-green-700' :
                    selectedOrderDetail.status === 'Pending' ? 'bg-yellow-50 text-yellow-700' :
                    selectedOrderDetail.status === 'Preparing' ? 'bg-blue-50 text-blue-700' :
                    'bg-red-50 text-red-700'
                  )}>{selectedOrderDetail.status}</span>
                </div>
                <div>
                  <span className="text-gray-400 block mb-1">Cashier</span>
                  <span className="font-medium text-gray-800">{selectedOrderDetail.cashierName}</span>
                </div>
                <div>
                  <span className="text-gray-400 block mb-1">Payment Method</span>
                  <span className="font-medium text-gray-800">{selectedOrderDetail.paymentMethod}</span>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-bold text-gray-900 border-b border-gray-100 pb-2">Items</h3>
                {selectedOrderDetail.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-start text-sm">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900">{item.quantity}x</span>
                        <span className="text-gray-800">{item.menuItem.name}</span>
                      </div>
                      {item.notes && <p className="text-xs text-gray-400 mt-1 italic">"{item.notes}"</p>}
                    </div>
                    {currentStaff?.role !== 'Kitchen Staff' && (
                      <span className="font-semibold text-gray-900">{settings.currency}{(item.menuItem.price * item.quantity).toFixed(2)}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 bg-gray-50 border-t border-gray-100 space-y-4">
              {currentStaff?.role !== 'Kitchen Staff' && (
                <div className="space-y-1">
                  <div className="flex justify-between text-lg font-bold text-gray-900 pt-1">
                    <span>Total Amount</span>
                    <span>{settings.currency}{selectedOrderDetail.total.toFixed(2)}</span>
                  </div>
                </div>
              )}
              <div className={cn("grid gap-3", currentStaff?.role === 'Kitchen Staff' ? "grid-cols-1" : "grid-cols-2")}>
                <button 
                  onClick={() => {
                    setPreviewOrder(selectedOrderDetail);
                    setPreviewType('kitchen');
                    setIsPreviewOpen(true);
                  }}
                  className="py-3 px-4 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
                >
                  <ChefHat size={18} /> Print Ticket
                </button>
                {currentStaff?.role !== 'Kitchen Staff' && (
                  <button 
                    onClick={() => {
                      setPreviewOrder(selectedOrderDetail);
                      setPreviewType('customer');
                      setIsPreviewOpen(true);
                    }}
                    className="py-3 px-4 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
                  >
                    <Printer size={18} /> Print Receipt
                  </button>
                )}
              </div>
              <button 
                onClick={() => setSelectedOrderDetail(null)}
                className="w-full py-3 bg-[var(--color-brand-primary)] text-white rounded-xl font-bold hover:bg-green-700 shadow-md transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ReceiptPreviewModal 
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        order={previewOrder}
        type={previewType}
      />
    </div>
  );
}
