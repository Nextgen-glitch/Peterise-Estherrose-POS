import React from 'react';
import { format } from 'date-fns';
import { X, Printer, CheckCircle2, ChevronRight } from 'lucide-react';
import { Order, MenuItem, Settings, useStore } from '../store';
import { cn } from '../lib/utils';

// Currency Formatter
export const formatMoney = (amount: number, currency = "$") => {
  const safeAmount = Number(amount) || 0;
  return `${currency}${safeAmount.toFixed(2)}`;
};

// Iframe Print Utility
export function printHtmlWithIframe(html: string) {
  const iframe = document.createElement("iframe");

  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.style.opacity = "0";

  document.body.appendChild(iframe);

  const iframeWindow = iframe.contentWindow;
  const iframeDocument = iframeWindow?.document;

  if (!iframeWindow || !iframeDocument) {
    alert("Unable to prepare receipt for printing.");
    document.body.removeChild(iframe);
    return;
  }

  iframeDocument.open();
  iframeDocument.write(html);
  iframeDocument.close();

  setTimeout(() => {
    iframeWindow.focus();
    iframeWindow.print();

    setTimeout(() => {
      if (document.body.contains(iframe)) {
        document.body.removeChild(iframe);
      }
    }, 1000);
  }, 500);
}

// HTML Generator for Customer Receipt
export function generateCustomerReceiptHtml(order: Order, settings: Settings) {
  const subtotal = order.items.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
  const total = subtotal;

  const itemsHtml = order.items.map(item => `
    <tr>
      <td>
        <div class="item-name">${item.menuItem.name}</div>
        ${item.notes ? `<div class="small italic">Note: ${item.notes}</div>` : ''}
      </td>
      <td class="center-cell">${item.quantity}</td>
      <td class="right">${item.menuItem.price.toFixed(2)}</td>
      <td class="right">${(item.menuItem.price * item.quantity).toFixed(2)}</td>
    </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        * { box-sizing: border-box; }
        body { margin: 0; padding: 8px; background: #ffffff; color: #000000; font-family: Arial, sans-serif; }
        .receipt { width: 300px; max-width: 300px; margin: 0 auto; font-size: 12px; line-height: 1.35; }
        .center { text-align: center; }
        .business-name { font-weight: 800; font-size: 14px; text-transform: uppercase; margin-bottom: 4px; }
        .small { font-size: 10px; }
        .line { border-top: 1px dashed #000000; margin: 8px 0; }
        .row { display: flex; justify-content: space-between; gap: 8px; margin: 2px 0; }
        table { width: 100%; border-collapse: collapse; font-size: 10px; }
        th { border-bottom: 1px dashed #000000; padding: 4px 0; }
        td { padding: 4px 0; vertical-align: top; }
        .item-name { font-weight: 700; text-transform: uppercase; }
        .right { text-align: right; }
        .center-cell { text-align: center; }
        .total { font-size: 14px; font-weight: 800; }
        .footer { margin-top: 16px; text-align: center; font-size: 10px; }
        @page { size: 80mm auto; margin: 4mm; }
      </style>
    </head>
    <body>
      <div class="receipt">
        <div class="center">
          <div class="business-name">${settings.businessName}</div>
          <div class="small">${settings.address}</div>
          <div class="small">${settings.phone}</div>
        </div>
        
        <div class="line"></div>
        
        <div class="row"><span>RECEIPT #:</span><span>${order.receiptNumber || order.orderNumber}</span></div>
        <div class="row"><span>ORDER #:</span><span>${order.orderNumber}</span></div>
        <div class="row"><span>DATE:</span><span>${format(new Date(order.createdAt), 'dd/MM/yyyy HH:mm')}</span></div>
        <div class="row"><span>CASHIER:</span><span>${order.cashierName}</span></div>
        ${order.customerName ? `<div class="row"><span>CUSTOMER:</span><span>${order.customerName}</span></div>` : ''}
        <div class="row"><span>TYPE:</span><span>${order.type}</span></div>
        <div class="row"><span>PAYMENT:</span><span>${order.paymentMethod || 'N/A'}</span></div>
        
        <div class="line"></div>
        
        <table>
          <thead>
            <tr>
              <th align="left">ITEM</th>
              <th class="center-cell">QTY</th>
              <th class="right">PRICE</th>
              <th class="right">TOTAL</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>
        
        <div class="line"></div>
        
        <div class="row"><span>SUBTOTAL:</span><span>${settings.currency}${subtotal.toFixed(2)}</span></div>
        <div class="row total"><span>GRAND TOTAL:</span><span>${settings.currency}${total.toFixed(2)}</span></div>
        <div class="line"></div>
        <div class="row"><span>AMOUNT PAID:</span><span>${settings.currency}${order.amountPaid.toFixed(2)}</span></div>
        <div class="row"><span>CHANGE DUE:</span><span>${settings.currency}${order.changeDue.toFixed(2)}</span></div>
        
        <div class="footer">
          <div>Thank you for choosing Peterise & Estherrose Kitchen and Catering Services!</div>
          <div>Fresh breakfast, served with love.</div>
        </div>
      </div>
    </body>
    </html>
  `;
}

// HTML Generator for Kitchen Ticket
export function generateKitchenTicketHtml(order: any) {
  const itemsHtml = order.items.map((item: any) => `
    <div class="item">
      <div style="display: flex; gap: 15px; align-items: center;">
        <span class="qty">${item.quantity}</span>
        <span style="font-size: 18px;">${item.menuItem.name}</span>
      </div>
      ${item.notes ? `<div class="note">NOTE: ${item.notes}</div>` : ''}
    </div>
  `).join('');

  const isPriority = order.type === 'Catering' || order.items.length > 5;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { margin: 0; padding: 10px; background: #ffffff; color: #000000; font-family: Arial, sans-serif; }
        .ticket { width: 300px; max-width: 300px; margin: 0 auto; font-size: 14px; font-weight: 700; }
        .title { text-align: center; font-size: 22px; font-weight: 900; border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 8px; }
        .order-type { border: 3px solid #000000; padding: 8px; text-align: center; font-size: 20px; text-transform: uppercase; margin: 8px 0; }
        .item { border-bottom: 2px solid #000000; padding: 8px 0; }
        .qty { font-size: 26px; font-weight: 900; }
        .note { margin-top: 6px; padding: 6px; border-left: 6px solid #000000; background: #eeeeee; font-style: italic; }
        .priority { background: #000; color: #fff; text-align: center; padding: 8px; font-size: 18px; margin-top: 8px; }
        @page { size: 80mm auto; margin: 4mm; }
      </style>
    </head>
    <body>
      <div class="ticket">
        <div class="title">KITCHEN COPY</div>
        <div class="order-type">${order.type}</div>
        
        <div style="margin-bottom: 8px;">
          <div>ORDER #: ${order.orderNumber}</div>
          <div>TIME: ${format(new Date(order.createdAt || Date.now()), 'HH:mm:ss')}</div>
          <div>STAFF: ${order.cashierName || 'SYSTEM'}</div>
          ${order.customerName ? `<div>CUSTOMER: ${order.customerName}</div>` : ''}
        </div>
        
        ${isPriority ? `<div class="priority">PRIORITY: LARGE ORDER</div>` : ''}
        
        <div style="border-top: 2px solid #000; margin-top: 8px;">
          ${itemsHtml}
        </div>
      </div>
    </body>
    </html>
  `;
}

type ReceiptPreviewModalProps = {
  order: Order | null;
  type: "customer" | "kitchen";
  isOpen: boolean;
  onClose: () => void;
  onNewOrder?: () => void;
};

export function ReceiptPreviewModal({ order, type, isOpen, onClose, onNewOrder }: ReceiptPreviewModalProps) {
  const settings = useStore(state => state.settings);
  const showToast = useStore(state => state.showToast);
  const currentStaff = useStore(state => state.currentStaff);

  if (!isOpen || !order) return null;

  const handlePrint = () => {
    if (type === 'customer') {
      if (currentStaff?.role === 'Kitchen Staff') {
        showToast('You do not have permission to print customer receipts.', 'error');
        return;
      }
      const html = generateCustomerReceiptHtml(order, settings);
      printHtmlWithIframe(html);
      showToast('Receipt sent to printer.', 'success');
    } else {
      const html = generateKitchenTicketHtml(order);
      printHtmlWithIframe(html);
      showToast('Kitchen ticket sent to printer.', 'success');
    }
  };

  const subtotal = order.items.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md flex flex-col overflow-hidden max-h-[90vh] animate-in zoom-in-95 duration-200">
        <div className="bg-gray-50 p-4 flex justify-between items-center border-b border-gray-200">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <Printer size={18} className="text-gray-500" />
            {type === 'customer' ? 'Customer Receipt Preview' : 'Kitchen Ticket Preview'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-gray-100 flex justify-center">
          <div className="bg-white shadow-md p-6 w-full max-w-[320px] font-mono text-xs leading-relaxed text-black">
            {type === 'customer' ? (
              <div className="space-y-4">
                <div className="text-center border-b border-dashed border-black pb-4">
                  <div className="font-bold text-base uppercase mb-1">{settings.businessName}</div>
                  <div className="text-[10px]">{settings.address}</div>
                  <div className="text-[10px]">{settings.phone}</div>
                </div>

                <div className="space-y-1 text-[10px]">
                  <div className="flex justify-between"><span>RECEIPT #:</span> <span>{order.receiptNumber || order.orderNumber}</span></div>
                  <div className="flex justify-between"><span>DATE:</span> <span>{format(new Date(order.createdAt), 'dd/MM/yyyy HH:mm')}</span></div>
                  <div className="flex justify-between"><span>CASHIER:</span> <span>{order.cashierName}</span></div>
                  <div className="flex justify-between"><span>TYPE:</span> <span>{order.type}</span></div>
                </div>

                <div className="border-y border-dashed border-black py-2">
                  <table className="w-full text-[10px]">
                    <thead>
                      <tr className="border-b border-dashed border-black">
                        <th className="text-left py-1">ITEM</th>
                        <th className="text-center py-1">QTY</th>
                        <th className="text-right py-1">TOTAL</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.map((item, idx) => (
                        <tr key={idx}>
                          <td className="py-1">
                            <div className="font-bold uppercase">{item.menuItem.name}</div>
                            {item.notes && <div className="text-[8px] italic opacity-70">*{item.notes}</div>}
                          </td>
                          <td className="text-center py-1">{item.quantity}</td>
                          <td className="text-right py-1">{(item.menuItem.price * item.quantity).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-1 pt-2">
                  <div className="flex justify-between"><span>SUBTOTAL:</span> <span>{formatMoney(subtotal, settings.currency)}</span></div>
                  <div className="flex justify-between font-bold text-sm"><span>GRAND TOTAL:</span> <span>{formatMoney(subtotal, settings.currency)}</span></div>
                  <div className="pt-1 flex justify-between"><span>PAID:</span> <span>{formatMoney(order.amountPaid, settings.currency)}</span></div>
                  <div className="flex justify-between"><span>CHANGE:</span> <span>{formatMoney(order.changeDue, settings.currency)}</span></div>
                </div>

                <div className="text-center text-[10px] pt-4 space-y-1 opacity-70">
                  <div>Thank you for choosing us!</div>
                  <div>Fresh breakfast, served with love.</div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-center font-bold text-xl border-b-2 border-black pb-2">KITCHEN COPY</div>
                <div className="border-2 border-black p-2 text-center text-lg font-bold uppercase">{order.type}</div>
                <div className="space-y-1 text-sm border-b border-black pb-2">
                  <div className="flex justify-between"><span>ORDER #:</span> <span>{order.orderNumber}</span></div>
                  <div className="flex justify-between"><span>TIME:</span> <span>{format(new Date(order.createdAt), 'HH:mm:ss')}</span></div>
                  {order.customerName && <div className="flex justify-between"><span>NAME:</span> <span>{order.customerName}</span></div>}
                </div>
                <div className="space-y-3">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="border-b border-gray-200 pb-2">
                      <div className="flex gap-4 items-center">
                        <span className="text-2xl font-black">{item.quantity}</span>
                        <span className="text-base font-bold uppercase">{item.menuItem.name}</span>
                      </div>
                      {item.notes && <div className="mt-1 p-2 bg-gray-100 border-l-4 border-black italic font-medium">{item.notes}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 bg-white border-t border-gray-200 flex gap-3">
          {onNewOrder ? (
            <button 
              onClick={onNewOrder}
              className="flex-1 py-3 px-4 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
            >
              New Order <ChevronRight size={18} />
            </button>
          ) : (
            <button 
              onClick={onClose}
              className="flex-1 py-3 px-4 border border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-gray-50 transition-all"
            >
              Close
            </button>
          )}
          <button 
            onClick={handlePrint}
            className="flex-[2] py-3 px-4 bg-[var(--color-brand-primary)] text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 active:scale-95"
          >
            <Printer size={18} /> {type === 'customer' ? 'Print Receipt' : 'Print Kitchen Ticket'}
          </button>
        </div>
      </div>
    </div>
  );
}
