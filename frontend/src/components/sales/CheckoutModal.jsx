import { useState, useEffect } from 'react';
import {
  X, CreditCard, Banknote, Smartphone, CheckCircle, Loader2, UserPlus, ShoppingBag,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../../context/CartContext';
import { customerService } from '../../services/customerService';
import { salesService } from '../../services/salesService';
import CustomerModal from './CustomerModal';

const PAYMENT_OPTIONS = [
  { id: 'CASH',           label: 'Cash',           icon: Banknote,   color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
  { id: 'CREDIT_CARD',    label: 'Credit Card',    icon: CreditCard,  color: 'bg-indigo-50 text-indigo-600 border-indigo-200' },
  { id: 'DEBIT_CARD',     label: 'Debit Card',     icon: CreditCard,  color: 'bg-blue-50 text-blue-600 border-blue-200' },
  { id: 'MOBILE_PAYMENT', label: 'Mobile Payment', icon: Smartphone, color: 'bg-amber-50 text-amber-600 border-amber-200' },
];

const CheckoutModal = ({ isOpen, onClose, onCheckoutSuccess }) => {
  const { cartItems, cartTotal, clearCart } = useCart();

  const [customers, setCustomers]               = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [paymentMethod, setPaymentMethod]       = useState('CASH');
  const [loading, setLoading]                   = useState(false);
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);

  // Load customers each time the modal opens
  useEffect(() => {
    if (!isOpen) return;
    setSelectedCustomerId('');
    setPaymentMethod('CASH');
    loadCustomers();
  }, [isOpen]);

  const loadCustomers = async () => {
    try {
      const data = await customerService.getAllCustomers();
      setCustomers(data || []);
    } catch {
      toast.error('Failed to load customers list');
    }
  };

  const handleCompleteSale = async () => {
    if (cartItems.length === 0) {
      toast.error('Cart is empty!');
      return;
    }

    const payload = {
      customerId: selectedCustomerId ? Number(selectedCustomerId) : null,
      paymentMethod,
      items: cartItems.map((item) => ({
        productId: item.product.id,
        quantity:  item.quantity,
        unitPrice: item.unitPrice,
      })),
    };

    try {
      setLoading(true);
      const createdSale = await salesService.createSale(payload);
      toast.success(`Sale completed! Invoice: ${createdSale.invoiceNumber}`);
      clearCart();
      onClose();
      if (onCheckoutSuccess) {
        onCheckoutSuccess(createdSale);
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Checkout failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
          {/* ── Header ── */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-brand-50 text-brand-600 rounded-lg">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 text-lg">Checkout Order</h3>
                <p className="text-xs text-slate-500">{cartItems.length} line item(s)</p>
              </div>
            </div>
            <button
              onClick={onClose}
              disabled={loading}
              className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors disabled:opacity-40"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* ── Body ── */}
          <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
            {/* Customer Selection */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="checkout-customer-select"
                  className="block text-xs font-semibold text-slate-600 uppercase tracking-wider"
                >
                  Select Customer (Optional)
                </label>
                <button
                  type="button"
                  onClick={() => setIsCustomerModalOpen(true)}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center space-x-1"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>New Customer</span>
                </button>
              </div>
              <select
                id="checkout-customer-select"
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-slate-800"
              >
                <option value="">-- Walk-in Customer (Guest) --</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.phone ? `(${c.phone})` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                Payment Method <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                {PAYMENT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const isSelected = paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      id={`payment-method-${opt.id.toLowerCase()}`}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`flex items-center space-x-3 p-3.5 rounded-xl border text-left transition-all ${
                        isSelected
                          ? `${opt.color} ring-2 ring-brand-500 border-brand-500 shadow-xs font-medium`
                          : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <Icon className="w-5 h-5 shrink-0" />
                      <span className="text-sm font-medium">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Order Summary
              </h4>
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {cartItems.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex justify-between text-xs text-slate-700"
                  >
                    <span className="truncate max-w-[200px]">
                      {item.product.name}{' '}
                      <span className="text-slate-400">x{item.quantity}</span>
                    </span>
                    <span className="font-semibold text-slate-900 shrink-0 ml-2">
                      ${item.subtotal.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-slate-200 mt-3 pt-3 flex justify-between items-center text-slate-900 font-bold text-base">
                <span>Grand Total</span>
                <span className="text-brand-600 text-lg">
                  ${cartTotal.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* ── Footer ── */}
          <div className="flex items-center justify-end space-x-3 p-4 border-t border-slate-100 bg-slate-50/50">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              id="checkout-complete-btn"
              type="button"
              onClick={handleCompleteSale}
              disabled={loading || cartItems.length === 0}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-md shadow-brand-500/20 transition-all flex items-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Complete Sale (${cartTotal.toFixed(2)})</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* New Customer Quick-Create Modal */}
      <CustomerModal
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
        onCustomerCreated={(newCust) => {
          setCustomers((prev) => [newCust, ...prev]);
          setSelectedCustomerId(newCust.id.toString());
          setIsCustomerModalOpen(false);
        }}
      />
    </>
  );
};

export default CheckoutModal;
