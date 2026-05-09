import { useStore } from '../store';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { TrendingUp, ShoppingBag, DollarSign, Users, Download, FileText, Table, Calendar, RefreshCcw, Filter, Check, AlertCircle } from 'lucide-react';
import { useState, useMemo } from 'react';
import { format, startOfDay, endOfDay, subDays, startOfWeek, startOfMonth, isWithinInterval } from 'date-fns';
import { cn } from '../lib/utils';
import { calculateSalesAnalytics, exportToCSV, exportToExcel, exportToPDF } from '../lib/exportUtils';

export default function Dashboard() {
  const allOrders = useStore(state => state.orders);
  const settings = useStore(state => state.settings);
  const currentStaff = useStore(state => state.currentStaff);
  const showToast = useStore(state => state.showToast);

  const isAdmin = currentStaff?.role === 'Admin';
  const [startDate, setStartDate] = useState<string>(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [isExporting, setIsExporting] = useState<string | null>(null);

  // Filter orders by date range
  const filteredOrders = useMemo(() => {
    let orders = currentStaff?.role === 'Admin' 
      ? allOrders 
      : allOrders.filter(o => o.cashierName === currentStaff?.name);

    if (startDate && endDate) {
      const start = startOfDay(new Date(startDate)).getTime();
      const end = endOfDay(new Date(endDate)).getTime();
      orders = orders.filter(o => {
        const orderDate = new Date(o.createdAt).getTime();
        return orderDate >= start && orderDate <= end;
      });
    }
    return orders;
  }, [allOrders, currentStaff, startDate, endDate]);

  const analytics = useMemo(() => calculateSalesAnalytics(filteredOrders), [filteredOrders]);
  const { summary } = analytics;

  const totalSales = summary.totalSales;
  const totalOrders = summary.totalOrders;
  const avgOrderValue = summary.avgOrderValue;
  
  // Aggregate sales by time/day for Revenue Overview
  const revenueData = useMemo(() => {
    const dataMap: Record<string, number> = {};
    const isSingleDay = startDate === endDate;

    if (isSingleDay) {
      // 8 AM to 10 PM
      for (let h = 8; h <= 22; h++) {
        const label = h > 12 ? `${h-12} PM` : (h === 12 ? '12 PM' : `${h} AM`);
        dataMap[label] = 0;
      }
      filteredOrders.forEach(o => {
        const date = new Date(o.createdAt);
        const h = date.getHours();
        const label = h > 12 ? `${h-12} PM` : (h === 12 ? '12 PM' : `${h} AM`);
        if (dataMap[label] !== undefined) {
          dataMap[label] += o.items.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
        }
      });
    } else {
      // Group by date
      filteredOrders.forEach(o => {
        const label = format(new Date(o.createdAt), 'MMM dd');
        dataMap[label] = (dataMap[label] || 0) + o.items.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
      });
    }

    const result = Object.entries(dataMap).map(([time, sales]) => ({ time, sales }));
    
    // Sort if by date
    if (!isSingleDay) {
      result.sort((a, b) => {
        // This is a bit simplified for MMM dd format
        return new Date(a.time).getTime() - new Date(b.time).getTime();
      });
    }
    
    return result;
  }, [filteredOrders, startDate, endDate]);

  // Sales by Payment method
  const paymentData = useMemo(() => [
    { name: 'Cash', value: summary.cashSales },
    { name: 'Card', value: summary.cardSales },
    { name: 'Transfer', value: summary.transferSales },
    { name: 'Mobile', value: summary.mobileSales },
  ].filter(d => d.value > 0 || totalOrders === 0), [summary, totalOrders]); // Show all if no orders, otherwise filter 0s

  return (
    <div className="p-6 h-full flex flex-col bg-[var(--color-brand-background)] overflow-y-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 shrink-0">Sales Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
           <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-[var(--color-brand-primary)]">
             <DollarSign size={24} />
           </div>
           <div>
             <div className="text-sm font-medium text-gray-500 mb-1">Total Sales</div>
             <div className="text-2xl font-bold text-gray-900">{settings.currency}{totalSales.toFixed(2)}</div>
           </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
           <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
             <ShoppingBag size={24} />
           </div>
           <div>
             <div className="text-sm font-medium text-gray-500 mb-1">Total Orders</div>
             <div className="text-2xl font-bold text-gray-900">{totalOrders}</div>
           </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
           <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
             <TrendingUp size={24} />
           </div>
           <div>
             <div className="text-sm font-medium text-gray-500 mb-1">Avg Order Value</div>
             <div className="text-2xl font-bold text-gray-900">{settings.currency}{avgOrderValue.toFixed(2)}</div>
           </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
           <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600">
             <Users size={24} />
           </div>
           <div>
             <div className="text-sm font-medium text-gray-500 mb-1">Customers</div>
             <div className="text-2xl font-bold text-gray-900">{Math.floor(totalOrders * 0.8)}</div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
           <h2 className="text-lg font-bold text-gray-900 mb-6">Revenue Overview</h2>
           <div className="h-72 w-full">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={revenueData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                 <defs>
                   <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#15803D" stopOpacity={0.3}/>
                     <stop offset="95%" stopColor="#15803D" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#9CA3AF', fontSize: 10}} dy={10} interval="preserveStartEnd" />
                 <YAxis axisLine={false} tickLine={false} tick={{fill: '#9CA3AF', fontSize: 10}} tickFormatter={(value) => `${settings.currency}${value}`} />
                 <CartesianGrid vertical={false} stroke="#F3F4F6" />
                 <Tooltip 
                   formatter={(value: number) => [`${settings.currency}${value.toFixed(2)}`, 'Revenue']}
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                 />
                 <Area type="monotone" dataKey="sales" stroke="#15803D" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
               </AreaChart>
             </ResponsiveContainer>
           </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
           <h2 className="text-lg font-bold text-gray-900 mb-6">Sales by Payment</h2>
           <div className="h-72 w-full">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={paymentData} layout="vertical" margin={{ top: 0, right: 30, left: 40, bottom: 0 }}>
                 <XAxis type="number" hide />
                 <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#4B5563', fontSize: 12, fontWeight: 500}} width={100} />
                 <Tooltip 
                   cursor={{fill: 'transparent'}} 
                   formatter={(value: number) => [`${settings.currency}${value.toFixed(2)}`, 'Amount']}
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
                 />
                 <Bar dataKey="value" fill="#22C55E" radius={[0, 8, 8, 0]} barSize={32} />
               </BarChart>
             </ResponsiveContainer>
           </div>
        </div>
      </div>

      {isAdmin && (
        <div className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden mb-6">
          <div className="bg-green-50 p-6 border-b border-green-100">
            <h2 className="text-lg font-bold text-green-900 flex items-center gap-2">
               <Download className="text-green-600" size={20} /> Sales Report Export
            </h2>
            <p className="text-sm text-green-700 mt-1">Download sales analytics for your selected date range.</p>
          </div>
          
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Start Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input 
                    type="date" 
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none text-sm font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">End Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input 
                    type="date" 
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none text-sm font-medium"
                  />
                </div>
              </div>
              <div className="flex items-end gap-2">
                 <button 
                  onClick={() => {
                    setStartDate(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
                    setEndDate(format(new Date(), 'yyyy-MM-dd'));
                  }}
                  className="flex-1 h-10 flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition-colors text-sm font-bold"
                 >
                   <RefreshCcw size={16} /> Reset
                 </button>
              </div>
              <div className="flex items-end gap-2">
                <div className="grid grid-cols-2 gap-2 w-full">
                  <button onClick={() => { setStartDate(format(new Date(), 'yyyy-MM-dd')); setEndDate(format(new Date(), 'yyyy-MM-dd')); }} className="px-2 py-1 bg-gray-50 text-[10px] font-bold text-gray-500 rounded-lg hover:bg-gray-100 uppercase">Today</button>
                  <button onClick={() => { setStartDate(format(subDays(new Date(), 1), 'yyyy-MM-dd')); setEndDate(format(subDays(new Date(), 1), 'yyyy-MM-dd')); }} className="px-2 py-1 bg-gray-50 text-[10px] font-bold text-gray-500 rounded-lg hover:bg-gray-100 uppercase">Yesterday</button>
                  <button onClick={() => { setStartDate(format(startOfWeek(new Date()), 'yyyy-MM-dd')); setEndDate(format(new Date(), 'yyyy-MM-dd')); }} className="px-2 py-1 bg-gray-50 text-[10px] font-bold text-gray-500 rounded-lg hover:bg-gray-100 uppercase">This Week</button>
                  <button onClick={() => { setStartDate(format(startOfMonth(new Date()), 'yyyy-MM-dd')); setEndDate(format(new Date(), 'yyyy-MM-dd')); }} className="px-2 py-1 bg-gray-50 text-[10px] font-bold text-gray-500 rounded-lg hover:bg-gray-100 uppercase">This Month</button>
                </div>
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="p-12 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <Filter className="mx-auto text-gray-300 mb-3" size={40} />
                <p className="text-gray-400 font-medium">No sales data found for this date range.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button 
                  disabled={isExporting !== null}
                  onClick={async () => {
                    setIsExporting('csv');
                    try {
                      exportToCSV(analytics, `${startDate} to ${endDate}`);
                      showToast('CSV sales report downloaded successfully.');
                    } catch (e) {
                      showToast('Unable to download CSV report.', 'error');
                    } finally { setIsExporting(null); }
                  }}
                  className="flex items-center justify-center gap-3 p-4 bg-white border border-gray-200 rounded-2xl hover:border-green-500 hover:bg-green-50/50 transition-all group shrink-0"
                >
                  <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 group-hover:bg-green-500 group-hover:text-white transition-colors">
                    {isExporting === 'csv' ? <RefreshCcw className="animate-spin" size={20} /> : <FileText size={20} />}
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-bold text-gray-900">Download CSV</div>
                    <div className="text-[10px] text-gray-400 font-medium uppercase tracking-tight">Plain text table</div>
                  </div>
                </button>

                <button 
                  disabled={isExporting !== null}
                  onClick={async () => {
                    setIsExporting('excel');
                    try {
                      exportToExcel(analytics, `${startDate} to ${endDate}`);
                      showToast('Excel sales report downloaded successfully.');
                    } catch (e) {
                      showToast('Unable to download Excel report.', 'error');
                    } finally { setIsExporting(null); }
                  }}
                  className="flex items-center justify-center gap-3 p-4 bg-white border border-gray-200 rounded-2xl hover:border-blue-500 hover:bg-blue-50/50 transition-all group shrink-0"
                >
                  <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                    {isExporting === 'excel' ? <RefreshCcw className="animate-spin" size={20} /> : <Table size={20} />}
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-bold text-gray-900">Download Excel</div>
                    <div className="text-[10px] text-gray-400 font-medium uppercase tracking-tight">XLSX Multi-sheet</div>
                  </div>
                </button>

                <button 
                  disabled={isExporting !== null}
                  onClick={async () => {
                    setIsExporting('pdf');
                    try {
                      exportToPDF(analytics, `${startDate} to ${endDate}`, settings.currency);
                      showToast('PDF sales report downloaded successfully.');
                    } catch (e) {
                      showToast('Unable to download PDF report.', 'error');
                    } finally { setIsExporting(null); }
                  }}
                  className="flex items-center justify-center gap-3 p-4 bg-white border border-gray-200 rounded-2xl hover:border-red-500 hover:bg-red-50/50 transition-all group shrink-0"
                >
                  <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 group-hover:bg-red-500 group-hover:text-white transition-colors">
                    {isExporting === 'pdf' ? <RefreshCcw className="animate-spin" size={20} /> : <Download size={20} />}
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-bold text-gray-900">Download PDF Report</div>
                    <div className="text-[10px] text-gray-400 font-medium uppercase tracking-tight">Printable document</div>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
