import { useStore, Order } from '../store';
import { format } from 'date-fns';
import { Search, Printer, Eye } from 'lucide-react';
import { useState } from 'react';
import { ReceiptPreviewModal } from '../components/ReceiptPrinter';

export default function Receipts() {
  const allOrders = useStore(state => state.orders);
  const settings = useStore(state => state.settings);
  const currentStaff = useStore(state => state.currentStaff);
  const [search, setSearch] = useState('');
  
  // New Receipt System State
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewOrder, setPreviewOrder] = useState<Order | null>(null);
  const [previewType, setPreviewType] = useState<'customer' | 'kitchen'>('customer');
  
  // Admin sees all, others see only their own
  const orders = currentStaff?.role === 'Admin'
    ? allOrders
    : allOrders.filter(o => o.cashierName === currentStaff?.name);

  // Show all paid/completed orders
  const receipts = orders.filter(order => order.paymentStatus === 'Paid');
  const filteredReceipts = receipts.filter(order => 
    order.orderNumber.toLowerCase().includes(search.toLowerCase()) || 
    (order.customerName || '').toLowerCase().includes(search.toLowerCase()) ||
    order.id.toLowerCase().includes(search.toLowerCase())
  );

  const showToast = useStore(state => state.showToast);

  const print = (order: Order) => {
     setPreviewOrder(order);
     setPreviewType('customer');
     setIsPreviewOpen(true);
  };

  return (
    <div className="p-6 h-full flex flex-col bg-[var(--color-brand-background)] print:bg-white print:p-0">
      
      {/* Sidebar hidden in print by global CSS */}

      <div className="flex justify-between items-center mb-6 shrink-0 print:hidden">
        <h1 className="text-2xl font-bold text-gray-900">Receipts Archive</h1>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search receipt number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none w-64 bg-white"
          />
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-white rounded-2xl shadow-sm border border-gray-100 print:hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b border-gray-100 sticky top-0 z-10">
            <tr>
              <th className="p-4 font-semibold text-sm text-gray-600">Receipt No.</th>
              <th className="p-4 font-semibold text-sm text-gray-600">Date & Time</th>
              <th className="p-4 font-semibold text-sm text-gray-600">Total</th>
              <th className="p-4 font-semibold text-sm text-gray-600">Payment Method</th>
              <th className="p-4 font-semibold text-sm text-gray-600">Cashier</th>
              <th className="p-4 font-semibold text-sm text-gray-600 w-24">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredReceipts.map(receipt => (
              <tr key={receipt.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="p-4 font-medium text-gray-900">{receipt.orderNumber}</td>
                <td className="p-4 text-sm text-gray-500">{format(new Date(receipt.createdAt), 'MMM d, yyyy h:mm a')}</td>
                <td className="p-4 font-semibold text-[var(--color-brand-primary)]">
                  {settings.currency}{receipt.total.toFixed(2)}
                </td>
                <td className="p-4 text-sm text-gray-600">{receipt.paymentMethod || 'Unknown'}</td>
                <td className="p-4 text-sm text-gray-600">{receipt.cashierName}</td>
                <td className="p-4 flex gap-2">
                   <button 
                     onClick={() => print(receipt)}
                     className="px-3 py-1.5 flex items-center gap-2 text-[var(--color-brand-primary)] text-sm font-medium bg-[var(--color-brand-accent)] hover:bg-green-200 transition-colors rounded-lg"
                   >
                     <Printer size={16} /> Reprint
                   </button>
                   <button 
                     onClick={() => window.alert(`Order Details:\nID: ${receipt.id}\nItems: ${receipt.items.map(i => `${i.quantity}x ${i.menuItem.name}`).join(', ')}`)}
                     className="px-3 py-1.5 flex items-center gap-2 text-gray-700 text-sm font-medium bg-gray-100 hover:bg-gray-200 transition-colors rounded-lg"
                   >
                     <Eye size={16} /> View
                   </button>
                </td>
              </tr>
            ))}
            {filteredReceipts.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-400">
                   No receipts found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ReceiptPreviewModal 
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        order={previewOrder}
        type={previewType}
      />
    </div>
  );
}
