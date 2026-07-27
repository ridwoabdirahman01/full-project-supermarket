import { useRef, useEffect } from 'react';
import { X, Printer, Store, CheckCircle2 } from 'lucide-react';

const PAYMENT_METHOD_LABELS = {
  CASH:           'Cash',
  CREDIT_CARD:    'Credit Card',
  DEBIT_CARD:     'Debit Card',
  MOBILE_PAYMENT: 'Mobile Payment',
};

const ReceiptModal = ({ isOpen, onClose, sale }) => {
  const printRef = useRef(null);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || !sale) return null;

  const handlePrint = () => window.print();

  const formattedDate = sale.saleDate
    ? new Date(sale.saleDate).toLocaleString()
    : new Date().toLocaleString();

  const paymentLabel =
    PAYMENT_METHOD_LABELS[sale.paymentMethod] || sale.paymentMethod;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Sale Receipt"
    >
      {/* Backdrop click */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Card */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
        {/* ── Modal Header ── */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50 print:hidden">
          <div className="flex items-center space-x-2 text-emerald-600 font-semibold text-sm">
            <CheckCircle2 className="w-5 h-5" />
            <span>Sale Completed — Official Receipt</span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Printable Receipt Area ── */}
        <div
          ref={printRef}
          className="p-6 font-mono text-slate-800 text-xs space-y-4 print:p-0"
        >
          {/* Store Branding */}
          <div className="text-center pb-4 border-b border-dashed border-slate-300">
            <div className="inline-flex p-2 rounded-xl bg-brand-50 text-brand-600 mb-2">
              <Store className="w-6 h-6" />
            </div>
            <h2 className="font-bold text-slate-900 text-lg uppercase tracking-wide">
              Supermarket MS
            </h2>
            <p className="text-slate-500 text-[11px]">123 Enterprise Blvd, Suite 100</p>
            <p className="text-slate-500 text-[11px]">Tel: (555) 019-2831</p>
          </div>

          {/* Invoice Metadata */}
          <div className="space-y-1 py-1 text-slate-600">
            <div className="flex justify-between">
              <span className="font-semibold text-slate-900">Invoice No:</span>
              <span className="font-bold text-brand-600">{sale.invoiceNumber}</span>
            </div>
            <div className="flex justify-between">
              <span>Date:</span>
              <span>{formattedDate}</span>
            </div>
            <div className="flex justify-between">
              <span>Customer:</span>
              <span className="font-semibold text-slate-900">
                {sale.customerName || 'Walk-in Customer'}
              </span>
            </div>
            {sale.customerPhone && sale.customerPhone !== 'N/A' && (
              <div className="flex justify-between">
                <span>Phone:</span>
                <span>{sale.customerPhone}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Cashier:</span>
              <span>{sale.userName || 'System Cashier'}</span>
            </div>
            <div className="flex justify-between">
              <span>Payment:</span>
              <span className="font-semibold text-slate-900">{paymentLabel}</span>
            </div>
          </div>

          {/* Items Table */}
          <div className="border-t border-b border-dashed border-slate-300 py-3">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-[10px] uppercase">
                  <th className="pb-1">Item</th>
                  <th className="pb-1 text-center">Qty</th>
                  <th className="pb-1 text-right">Price</th>
                  <th className="pb-1 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(sale.items || []).map((item, idx) => (
                  <tr key={`${item.productId ?? idx}-${idx}`} className="py-1">
                    <td className="py-1.5 font-medium text-slate-900 pr-2">
                      {item.productName}
                      {item.productBarcode && (
                        <span className="block text-[9px] text-slate-400 font-normal">
                          #{item.productBarcode}
                        </span>
                      )}
                    </td>
                    <td className="py-1.5 text-center text-slate-600">
                      {item.quantity}
                    </td>
                    <td className="py-1.5 text-right text-slate-600">
                      ${Number(item.unitPrice ?? 0).toFixed(2)}
                    </td>
                    <td className="py-1.5 text-right font-semibold text-slate-900">
                      ${Number(item.subtotal ?? 0).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Grand Total */}
          <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
            <span>GRAND TOTAL:</span>
            <span className="text-base text-brand-600">
              ${Number(sale.totalAmount ?? 0).toFixed(2)}
            </span>
          </div>

          {/* Footer Note */}
          <div className="text-center pt-4 border-t border-dashed border-slate-300 text-slate-400 text-[10px] space-y-1">
            <p>Thank you for shopping with us!</p>
            <p>Please keep this receipt for returns or exchanges.</p>
          </div>
        </div>

        {/* ── Modal Actions ── */}
        <div className="flex items-center justify-between p-4 border-t border-slate-100 bg-slate-50/50 print:hidden">
          <button
            id="receipt-close-btn"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
          >
            Close
          </button>
          <button
            id="receipt-print-btn"
            onClick={handlePrint}
            className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs transition-colors flex items-center space-x-2"
          >
            <Printer className="w-4 h-4" />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReceiptModal;
