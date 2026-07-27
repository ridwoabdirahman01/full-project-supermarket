import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Receipt, Search, X, Eye, Trash2, Calendar, User,
  CreditCard, ChevronLeft, ChevronRight, ArrowLeft, Loader2,
  ShoppingBag,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { salesService } from '../../services/salesService';
import ReceiptModal from '../../components/sales/ReceiptModal';
import DeleteConfirmModal from '../../components/sales/DeleteConfirmModal';

const PAYMENT_METHOD_LABELS = {
  CASH:           'Cash',
  CREDIT_CARD:    'Credit Card',
  DEBIT_CARD:     'Debit Card',
  MOBILE_PAYMENT: 'Mobile Payment',
};

const PAYMENT_METHOD_COLORS = {
  CASH:           'bg-emerald-50 text-emerald-700 border-emerald-200',
  CREDIT_CARD:    'bg-indigo-50 text-indigo-700 border-indigo-200',
  DEBIT_CARD:     'bg-blue-50 text-blue-700 border-blue-200',
  MOBILE_PAYMENT: 'bg-amber-50 text-amber-700 border-amber-200',
};

const PAGE_SIZE = 10;

const SalesHistoryPage = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  // Table state
  const [sales, setSales]                   = useState([]);
  const [isLoading, setIsLoading]           = useState(true);

  // Filters
  const [search, setSearch]                 = useState('');
  const [startDate, setStartDate]           = useState('');
  const [endDate, setEndDate]               = useState('');

  // Pagination
  const [page, setPage]                     = useState(0);
  const [totalPages, setTotalPages]         = useState(0);
  const [totalElements, setTotalElements]   = useState(0);

  // Modals
  const [viewSale, setViewSale]             = useState(null);
  const [isReceiptOpen, setIsReceiptOpen]   = useState(false);
  const [deleteId, setDeleteId]             = useState(null);
  const [isDeleting, setIsDeleting]         = useState(false);

  const fetchSales = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = {
        page,
        size: PAGE_SIZE,
        sortBy:  'saleDate',
        sortDir: 'desc',
      };
      if (search.trim())  params.search    = search.trim();
      if (startDate)      params.startDate = startDate;
      if (endDate)        params.endDate   = endDate;

      const data = await salesService.getSales(params);
      setSales(data.content || []);
      setTotalPages(data.totalPages || 0);
      setTotalElements(data.totalElements || 0);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load sales history';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }, [page, search, startDate, endDate]);

  // Debounced fetch — triggers on filter/page change
  useEffect(() => {
    const timer = setTimeout(() => fetchSales(), 300);
    return () => clearTimeout(timer);
  }, [fetchSales]);

  const handleViewReceipt = (sale) => {
    setViewSale(sale);
    setIsReceiptOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await salesService.deleteSale(deleteId);
      toast.success('Sale deleted. Stock has been restored.');
      setDeleteId(null);
      // If last item on page, go back one page
      if (sales.length === 1 && page > 0) {
        setPage((p) => p - 1);
      } else {
        fetchSales();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete sale');
    } finally {
      setIsDeleting(false);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setStartDate('');
    setEndDate('');
    setPage(0);
  };

  const hasActiveFilters = search || startDate || endDate;

  // Build paginator page numbers (up to 5 around current page)
  const paginatorPages = Array.from(
    { length: Math.min(5, totalPages) },
    (_, i) => Math.max(0, Math.min(page - 2, totalPages - 5)) + i
  );

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/sales')}
            className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
            title="Back to POS"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center space-x-2">
            <Receipt className="w-6 h-6 text-brand-600" />
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                Sales History
              </h1>
              <p className="text-sm text-slate-500">
                {totalElements > 0
                  ? `${totalElements} total transaction(s)`
                  : 'All completed transactions'}
              </p>
            </div>
          </div>
        </div>

        <button
          id="history-new-sale-btn"
          onClick={() => navigate('/sales')}
          className="flex items-center space-x-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-xl shadow-md shadow-brand-500/20 transition-all"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>New Sale</span>
        </button>
      </div>

      {/* ── Filters Bar ── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 pointer-events-none" />
            <input
              id="history-search"
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              placeholder="Search by invoice# or customer name..."
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
            />
          </div>

          {/* Date Range */}
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              id="history-start-date"
              type="date"
              value={startDate}
              onChange={(e) => { setStartDate(e.target.value); setPage(0); }}
              className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
            />
            <span className="text-slate-400 text-sm">—</span>
            <input
              id="history-end-date"
              type="date"
              value={endDate}
              onChange={(e) => { setEndDate(e.target.value); setPage(0); }}
              className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
            />
          </div>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center space-x-1.5 px-3 py-2.5 text-sm font-medium text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap"
            >
              <X className="w-4 h-4" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* ── Sales Table ── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center space-y-3 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin" />
              <p className="text-sm font-medium">Loading sales records...</p>
            </div>
          </div>
        ) : sales.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400 space-y-3">
            <Receipt className="w-12 h-12" />
            <p className="text-base font-semibold text-slate-600">No Sales Found</p>
            <p className="text-sm">
              {hasActiveFilters
                ? 'No transactions match your filters.'
                : 'No transactions have been recorded yet.'}
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-sm text-brand-600 hover:text-brand-700 font-medium"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="px-5 py-3.5">Invoice #</th>
                    <th className="px-5 py-3.5">Date</th>
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-5 py-3.5">Cashier</th>
                    <th className="px-5 py-3.5">Payment</th>
                    <th className="px-5 py-3.5">Items</th>
                    <th className="px-5 py-3.5 text-right">Total</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sales.map((sale) => (
                    <tr
                      key={sale.id}
                      className="hover:bg-slate-50 transition-colors group"
                    >
                      {/* Invoice */}
                      <td className="px-5 py-4">
                        <span className="font-bold text-brand-600 font-mono text-xs">
                          {sale.invoiceNumber}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="px-5 py-4 text-slate-600 text-xs">
                        <div className="flex items-center space-x-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            {new Date(sale.saleDate).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="text-slate-400 ml-5 mt-0.5">
                          {new Date(sale.saleDate).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </td>

                      {/* Customer */}
                      <td className="px-5 py-4">
                        <div className="flex items-center space-x-1.5">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-slate-700 font-medium text-xs">
                            {sale.customerName || 'Walk-in Customer'}
                          </span>
                        </div>
                        {sale.customerPhone && sale.customerPhone !== 'N/A' && (
                          <p className="text-[10px] text-slate-400 ml-5">
                            {sale.customerPhone}
                          </p>
                        )}
                      </td>

                      {/* Cashier */}
                      <td className="px-5 py-4 text-xs text-slate-600">
                        {sale.userName || 'System Cashier'}
                      </td>

                      {/* Payment */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center space-x-1 text-[10px] font-semibold px-2 py-1 rounded-full border ${
                            PAYMENT_METHOD_COLORS[sale.paymentMethod] ||
                            'bg-slate-50 text-slate-600 border-slate-200'
                          }`}
                        >
                          <CreditCard className="w-3 h-3" />
                          <span>
                            {PAYMENT_METHOD_LABELS[sale.paymentMethod] ||
                              sale.paymentMethod}
                          </span>
                        </span>
                      </td>

                      {/* Items Count */}
                      <td className="px-5 py-4 text-xs text-slate-600">
                        {sale.items?.length ?? 0} item(s)
                      </td>

                      {/* Total */}
                      <td className="px-5 py-4 text-right">
                        <span className="font-bold text-slate-900 text-sm">
                          ${Number(sale.totalAmount).toFixed(2)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleViewReceipt(sale)}
                            className="flex items-center space-x-1 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-brand-50 hover:text-brand-600 hover:border-brand-200 transition-all"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Receipt</span>
                          </button>
                          {isAdmin && (
                            <button
                              onClick={() => setDeleteId(sale.id)}
                              className="flex items-center space-x-1 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ── Pagination ── */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-4 border-t border-slate-100 bg-slate-50/50">
                <p className="text-xs text-slate-500">
                  Page {page + 1} of {totalPages} • {totalElements} total
                </p>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    disabled={page === 0}
                    className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {paginatorPages.map((pageNum) => (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors ${
                        pageNum === page
                          ? 'bg-brand-600 text-white shadow-sm'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {pageNum + 1}
                    </button>
                  ))}

                  <button
                    onClick={() =>
                      setPage((p) => Math.min(totalPages - 1, p + 1))
                    }
                    disabled={page >= totalPages - 1}
                    className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Receipt Modal ── */}
      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => { setIsReceiptOpen(false); setViewSale(null); }}
        sale={viewSale}
      />

      {/* ── Delete Confirm Modal ── */}
      <DeleteConfirmModal
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={isDeleting}
        title="Delete Sale Record"
        message="Are you sure you want to delete this sale? Product stock quantities will be restored automatically. This action cannot be undone."
      />
    </div>
  );
};

export default SalesHistoryPage;
