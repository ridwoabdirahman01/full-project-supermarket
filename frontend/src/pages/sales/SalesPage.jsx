import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingCart, Search, Package, Plus, Minus, Trash2,
  ShoppingBag, Loader2, X, History, Receipt,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { salesService } from '../../services/salesService';
import { useCart } from '../../context/CartContext';
import CheckoutModal from '../../components/sales/CheckoutModal';
import ReceiptModal from '../../components/sales/ReceiptModal';

const SalesPage = () => {
  const navigate = useNavigate();
  const {
    cartItems,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartTotal,
    cartCount,
  } = useCart();

  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [lastSale, setLastSale] = useState(null);

  const fetchProducts = useCallback(async (keyword = '') => {
    setIsLoadingProducts(true);
    try {
      const data = keyword.trim()
        ? await salesService.searchProducts(keyword)
        : await salesService.getAllProducts();
      setProducts(data);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setIsLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm, fetchProducts]);

  const handleCheckoutSuccess = (sale) => {
    setLastSale(sale);
    setIsReceiptOpen(true);
    // Refresh product stock counts after sale
    fetchProducts(searchTerm);
  };

  // Sort: in-stock first, then out-of-stock
  const inStockProducts = products.filter((p) => p.quantity > 0);
  const outOfStockProducts = products.filter((p) => p.quantity <= 0);
  const displayedProducts = [...inStockProducts, ...outOfStockProducts];

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full min-h-[calc(100vh-8rem)]">
      {/* ─── LEFT PANEL: Product Grid ─── */}
      <div className="flex-1 flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-brand-50 rounded-xl text-brand-600">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                Point of Sale
              </h1>
              <p className="text-sm text-slate-500">
                Select products to add to the cart
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/sales/history')}
            className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-brand-600 transition-all shadow-xs"
          >
            <History className="w-4 h-4" />
            <span>Sales History</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 pointer-events-none" />
          <input
            type="text"
            id="pos-product-search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name or scan barcode..."
            className="w-full pl-10 pr-10 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-xs"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto">
          {isLoadingProducts ? (
            <div className="flex items-center justify-center h-48">
              <div className="flex flex-col items-center space-y-3 text-slate-400">
                <Loader2 className="w-8 h-8 animate-spin" />
                <p className="text-sm font-medium">Loading products...</p>
              </div>
            </div>
          ) : displayedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-slate-400 space-y-3">
              <Package className="w-12 h-12" />
              <p className="text-sm font-medium">No products found</p>
              {searchTerm && (
                <p className="text-xs">Try a different search term</p>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
              {displayedProducts.map((product) => {
                const isOutOfStock = product.quantity <= 0;
                const cartItem = cartItems.find(
                  (ci) => ci.product.id === product.id
                );
                const cartQty = cartItem ? cartItem.quantity : 0;

                return (
                  <button
                    key={product.id}
                    onClick={() => !isOutOfStock && addToCart(product, 1)}
                    disabled={isOutOfStock}
                    className={`relative flex flex-col text-left p-4 rounded-xl border transition-all duration-150 group ${
                      isOutOfStock
                        ? 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed'
                        : 'bg-white border-slate-200 hover:border-brand-400 hover:shadow-md hover:shadow-brand-500/10 cursor-pointer active:scale-95'
                    }`}
                  >
                    {/* Cart quantity badge */}
                    {cartQty > 0 && (
                      <div className="absolute -top-2 -right-2 w-6 h-6 bg-brand-600 rounded-full flex items-center justify-center text-white text-[10px] font-bold shadow-md z-10">
                        {cartQty}
                      </div>
                    )}

                    {/* Icon */}
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${
                        isOutOfStock
                          ? 'bg-slate-100 text-slate-400'
                          : 'bg-brand-50 text-brand-600 group-hover:bg-brand-100'
                      } transition-colors`}
                    >
                      <Package className="w-5 h-5" />
                    </div>

                    {/* Name */}
                    <p className="text-sm font-semibold text-slate-800 leading-snug line-clamp-2 mb-1">
                      {product.name}
                    </p>

                    {/* Category */}
                    {product.categoryName && (
                      <p className="text-[10px] text-slate-400 mb-2 font-medium">
                        {product.categoryName}
                      </p>
                    )}

                    {/* Price & Stock */}
                    <div className="mt-auto flex items-center justify-between">
                      <span className="text-base font-bold text-brand-600">
                        ${Number(product.price).toFixed(2)}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                          isOutOfStock
                            ? 'bg-rose-50 text-rose-600'
                            : product.quantity <= (product.minimumStock ?? 5)
                            ? 'bg-amber-50 text-amber-600'
                            : 'bg-emerald-50 text-emerald-600'
                        }`}
                      >
                        {isOutOfStock ? 'Out of stock' : `${product.quantity} left`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ─── RIGHT PANEL: Shopping Cart ─── */}
      <div className="w-full lg:w-96 flex flex-col bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Cart Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center space-x-2">
            <ShoppingCart className="w-5 h-5 text-brand-600" />
            <h2 className="font-bold text-slate-900 text-base">Current Order</h2>
            {cartCount > 0 && (
              <span className="ml-1 bg-brand-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </div>
          {cartItems.length > 0 && (
            <button
              onClick={() => clearCart()}
              className="text-xs font-medium text-rose-500 hover:text-rose-700 flex items-center space-x-1 px-2 py-1 rounded-lg hover:bg-rose-50 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
          )}
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-slate-300 space-y-2">
              <ShoppingCart className="w-12 h-12" />
              <p className="text-sm font-medium text-slate-400">Cart is empty</p>
              <p className="text-xs text-slate-300">Click a product to add it</p>
            </div>
          ) : (
            cartItems.map((item) => (
              <div
                key={item.product.id}
                className="flex items-center space-x-3 bg-slate-50 rounded-xl p-3 border border-slate-100"
              >
                {/* Product info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 truncate">
                    {item.product.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    ${item.unitPrice.toFixed(2)} each
                  </p>
                </div>

                {/* Qty Controls */}
                <div className="flex items-center space-x-1.5 shrink-0">
                  <button
                    onClick={() =>
                      updateQuantity(item.product.id, item.quantity - 1)
                    }
                    className="w-7 h-7 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-600 transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center text-sm font-bold text-slate-900">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => addToCart(item.product, 1)}
                    className="w-7 h-7 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-600 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Subtotal */}
                <div className="text-right shrink-0 min-w-[4rem]">
                  <p className="text-sm font-bold text-slate-900">
                    ${item.subtotal.toFixed(2)}
                  </p>
                </div>

                {/* Remove */}
                <button
                  onClick={() => removeFromCart(item.product.id)}
                  className="w-7 h-7 shrink-0 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 flex items-center justify-center transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Cart Footer */}
        <div className="border-t border-slate-100 p-4 space-y-4 bg-slate-50/50">
          {/* Total */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-600">Total</span>
            <span className="text-2xl font-bold text-brand-600">
              ${cartTotal.toFixed(2)}
            </span>
          </div>

          {/* Checkout Button */}
          <button
            id="pos-checkout-btn"
            onClick={() => setIsCheckoutOpen(true)}
            disabled={cartItems.length === 0}
            className="w-full flex items-center justify-center space-x-2 py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl shadow-lg shadow-brand-500/25 transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
          >
            <Receipt className="w-5 h-5" />
            <span>Proceed to Checkout</span>
          </button>
        </div>
      </div>

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onCheckoutSuccess={handleCheckoutSuccess}
      />

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        sale={lastSale}
      />
    </div>
  );
};

export default SalesPage;
