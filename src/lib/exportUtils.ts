import { utils, writeFile } from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import { Order, MenuItem } from '../store';

interface SalesSummary {
  totalSales: number;
  totalOrders: number;
  avgOrderValue: number;
  cashSales: number;
  cardSales: number;
  transferSales: number;
  mobileSales: number;
  cateringOrders: number;
  bestSeller: { name: string; quantity: number } | null;
  lowestSeller: { name: string; quantity: number } | null;
}

interface MenuItemPerformance {
  name: string;
  category: string;
  quantity: number;
  revenue: number;
}

const BUSINESS_INFO = {
  name: 'Peterise & Estherrose Kitchen and Catering Services',
  reportTitle: 'Sales Analytics Report',
};

export const calculateSalesAnalytics = (orders: Order[]) => {
  const summary: SalesSummary = {
    totalSales: 0,
    totalOrders: orders.length,
    avgOrderValue: 0,
    cashSales: 0,
    cardSales: 0,
    transferSales: 0,
    mobileSales: 0,
    cateringOrders: 0,
    bestSeller: null,
    lowestSeller: null,
  };

  const itemPerformance: Record<string, MenuItemPerformance> = {};

  orders.forEach(order => {
    // Total calculation rule: Use actual item prices, no tax/discount
    const orderTotal = order.items.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
    summary.totalSales += orderTotal;

    if (order.paymentMethod === 'Cash') summary.cashSales += orderTotal;
    if (order.paymentMethod === 'Card') summary.cardSales += orderTotal;
    if (order.paymentMethod === 'Bank Transfer') summary.transferSales += orderTotal;
    if (order.paymentMethod === 'Mobile Payment') summary.mobileSales += orderTotal;

    if (order.type === 'Catering') summary.cateringOrders++;

    order.items.forEach(item => {
      const name = item.menuItem.name;
      if (!itemPerformance[name]) {
        itemPerformance[name] = {
          name,
          category: item.menuItem.category,
          quantity: 0,
          revenue: 0,
        };
      }
      itemPerformance[name].quantity += item.quantity;
      itemPerformance[name].revenue += (item.menuItem.price * item.quantity);
    });
  });

  summary.avgOrderValue = summary.totalOrders > 0 ? summary.totalSales / summary.totalOrders : 0;

  const performanceArray = Object.values(itemPerformance).sort((a, b) => b.quantity - a.quantity);
  if (performanceArray.length > 0) {
    summary.bestSeller = { name: performanceArray[0].name, quantity: performanceArray[0].quantity };
    summary.lowestSeller = { name: performanceArray[performanceArray.length - 1].name, quantity: performanceArray[performanceArray.length - 1].quantity };
  }

  return { summary, itemPerformance: performanceArray, orders };
};

export const exportToCSV = (data: ReturnType<typeof calculateSalesAnalytics>, dateRange: string) => {
  const { summary, orders, itemPerformance } = data;
  
  let csv = `BUSINESS: ${BUSINESS_INFO.name}\n`;
  csv += `REPORT: ${BUSINESS_INFO.reportTitle}\n`;
  csv += `RANGE: ${dateRange}\n`;
  csv += `GENERATED: ${format(new Date(), 'yyyy-MM-dd HH:mm:ss')}\n\n`;

  csv += `SALES SUMMARY\n`;
  csv += `Total Sales,${summary.totalSales.toFixed(2)}\n`;
  csv += `Total Orders,${summary.totalOrders}\n`;
  csv += `Avg Order Value,${summary.avgOrderValue.toFixed(2)}\n`;
  csv += `Cash Sales,${summary.cashSales.toFixed(2)}\n`;
  csv += `Card Sales,${summary.cardSales.toFixed(2)}\n`;
  csv += `Bank Transfer,${summary.transferSales.toFixed(2)}\n`;
  csv += `Mobile Payment,${summary.mobileSales.toFixed(2)}\n`;
  csv += `Catering Orders,${summary.cateringOrders}\n`;
  csv += `Best Seller,${summary.bestSeller?.name || 'N/A'} (${summary.bestSeller?.quantity || 0})\n\n`;

  csv += `ORDER DETAILS\n`;
  csv += `Order #,Receipt #,Date,Cashier,Customer,Type,Payment,Items,Qty,Total\n`;
  orders.forEach(o => {
    const itemsStr = o.items.map(i => i.menuItem.name).join(' | ');
    const qtyTotal = o.items.reduce((sum, i) => sum + i.quantity, 0);
    const orderTotal = o.items.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
    csv += `${o.orderNumber},${o.receiptNumber || '-'},${format(new Date(o.createdAt), 'yyyy-MM-dd HH:mm')},${o.cashierName},${o.customerName || 'Walk-in'},${o.type},${o.paymentMethod},"${itemsStr}",${qtyTotal},${orderTotal.toFixed(2)}\n`;
  });

  csv += `\nMENU ITEM PERFORMANCE\n`;
  csv += `Name,Category,Qty Sold,Revenue\n`;
  itemPerformance.forEach(p => {
    csv += `${p.name},${p.category},${p.quantity},${p.revenue.toFixed(2)}\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const fileName = `peterise-estherrose-sales-report-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToExcel = (data: ReturnType<typeof calculateSalesAnalytics>, dateRange: string) => {
  const { summary, orders, itemPerformance } = data;
  const wb = utils.book_new();

  // Summary Sheet
  const summaryData = [
    ['Business', BUSINESS_INFO.name],
    ['Report', BUSINESS_INFO.reportTitle],
    ['Range', dateRange],
    ['Generated', format(new Date(), 'yyyy-MM-dd HH:mm:ss')],
    [],
    ['SALES SUMMARY'],
    ['Total Sales', summary.totalSales],
    ['Total Orders', summary.totalOrders],
    ['Avg Order Value', summary.avgOrderValue],
    ['Cash Sales', summary.cashSales],
    ['Card Sales', summary.cardSales],
    ['Bank Transfer', summary.transferSales],
    ['Mobile Payment', summary.mobileSales],
    ['Catering Orders', summary.cateringOrders],
    ['Best Seller', summary.bestSeller?.name || 'N/A'],
    ['Best Seller Qty', summary.bestSeller?.quantity || 0],
    ['Lowest Seller', summary.lowestSeller?.name || 'N/A'],
  ];
  const summarySheet = utils.aoa_to_sheet(summaryData);
  utils.book_append_sheet(wb, summarySheet, 'Sales Summary');

  // Orders Sheet
  const ordersData = orders.map(o => {
    const orderTotal = o.items.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
    return {
      'Order #': o.orderNumber,
      'Receipt #': o.receiptNumber || '-',
      'Date': format(new Date(o.createdAt), 'yyyy-MM-dd HH:mm'),
      'Cashier': o.cashierName,
      'Customer': o.customerName || 'Walk-in',
      'Type': o.type,
      'Payment': o.paymentMethod,
      'Items': o.items.map(i => `${i.quantity}x ${i.menuItem.name}`).join(', '),
      'Total': orderTotal
    };
  });
  const ordersSheet = utils.json_to_sheet(ordersData);
  utils.book_append_sheet(wb, ordersSheet, 'Order Details');

  // Performance Sheet
  const perfData = itemPerformance.map(p => ({
    'Name': p.name,
    'Category': p.category,
    'Qty Sold': p.quantity,
    'Revenue': p.revenue
  }));
  const perfSheet = utils.json_to_sheet(perfData);
  utils.book_append_sheet(wb, perfSheet, 'Menu Item Performance');

  // Payment Breakdown
  const paymentData = [
    ['Method', 'Total Amount'],
    ['Cash', summary.cashSales],
    ['Card', summary.cardSales],
    ['Bank Transfer', summary.transferSales],
    ['Mobile Payment', summary.mobileSales]
  ];
  const paymentSheet = utils.aoa_to_sheet(paymentData);
  utils.book_append_sheet(wb, paymentSheet, 'Payment Breakdown');

  const fileName = `peterise-estherrose-sales-report-${format(new Date(), 'yyyy-MM-dd')}.xlsx`;
  writeFile(wb, fileName);
};

export const exportToPDF = (data: ReturnType<typeof calculateSalesAnalytics>, dateRange: string, currency: string = '$') => {
  const { summary, orders, itemPerformance } = data;
  const doc = new jsPDF();
  
  // Header
  doc.setFillColor(34, 197, 94); // Brand green
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text(BUSINESS_INFO.name, 10, 20);
  doc.setFontSize(12);
  doc.text(BUSINESS_INFO.reportTitle, 10, 30);
  
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  doc.text(`Report Range: ${dateRange}`, 10, 50);
  doc.text(`Generated: ${format(new Date(), 'yyyy-MM-dd HH:mm:ss')}`, 10, 55);

  // Summary Metrics
  doc.setFontSize(14);
  doc.text('Sales Summary', 10, 70);
  doc.setFontSize(10);
  
  const summaryRows = [
    ['Total Sales', `${currency}${summary.totalSales.toFixed(2)}`, 'Cash Sales', `${currency}${summary.cashSales.toFixed(2)}`],
    ['Total Orders', summary.totalOrders.toString(), 'Card Sales', `${currency}${summary.cardSales.toFixed(2)}`],
    ['Avg Order Value', `${currency}${summary.avgOrderValue.toFixed(2)}`, 'Bank Transfer', `${currency}${summary.transferSales.toFixed(2)}`],
    ['Catering Orders', summary.cateringOrders.toString(), 'Mobile Payment', `${currency}${summary.mobileSales.toFixed(2)}`],
    ['Best Seller', summary.bestSeller?.name || 'N/A', 'Qty Sold', summary.bestSeller?.quantity.toString() || '0'],
  ];

  autoTable(doc, {
    startY: 75,
    head: [],
    body: summaryRows,
    theme: 'plain',
    styles: { fontSize: 9, cellPadding: 2 },
    columnStyles: { 0: { fontStyle: 'bold' }, 2: { fontStyle: 'bold' } }
  });

  // Menu Performance Table
  doc.setFontSize(14);
  doc.text('Menu Item Performance', 10, (doc as any).lastAutoTable.finalY + 15);
  
  const perfRows = itemPerformance.map(p => [
    p.name,
    p.category,
    p.quantity.toString(),
    `${currency}${p.revenue.toFixed(2)}`
  ]);

  autoTable(doc, {
    startY: (doc as any).lastAutoTable.finalY + 20,
    head: [['Name', 'Category', 'Qty Sold', 'Revenue']],
    body: perfRows,
    headStyles: { fillColor: [34, 197, 94] },
    styles: { fontSize: 8 }
  });

  // Add Page if needed
  if ((doc as any).lastAutoTable.finalY > 200) doc.addPage();

  // Order Details Table
  doc.setFontSize(14);
  doc.text('Order Details', 10, (doc as any).lastAutoTable.finalY + 15);

  const orderRows = orders.map(o => {
    const orderTotal = o.items.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
    return [
      o.orderNumber,
      format(new Date(o.createdAt), 'MM/dd HH:mm'),
      o.cashierName,
      o.type,
      o.paymentMethod,
      `${currency}${orderTotal.toFixed(2)}`
    ];
  });

  autoTable(doc, {
    startY: (doc as any).lastAutoTable.finalY + 20,
    head: [['#', 'Date', 'Cashier', 'Type', 'Payment', 'Total']],
    body: orderRows,
    headStyles: { fillColor: [34, 197, 94] },
    styles: { fontSize: 8 }
  });

  const fileName = `peterise-estherrose-sales-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`;
  doc.save(fileName);
};
