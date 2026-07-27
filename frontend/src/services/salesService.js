import { salesApi, productsApi } from './api';

/**
 * Sales Service – centralises all sale-related API calls.
 * Uses the pre-configured axios instance (JWT & 401 handling) from api.js.
 */
export const salesService = {
  // ─── Sale CRUD ───────────────────────────────────────────────────────────

  /**
   * Fetch a paginated, filterable list of sales.
   * @param {object} params – { page, size, sortBy, sortDir, search, startDate, endDate, customerId }
   */
  getSales: async (params = {}) => {
    const response = await salesApi.getAll(params);
    return response.data;
  },

  /**
   * Fetch a single sale by ID.
   */
  getSaleById: async (id) => {
    const response = await salesApi.getById(id);
    return response.data;
  },

  /**
   * Create a new sale (POS checkout).
   * @param {{ customerId?: number, paymentMethod: string, items: Array<{productId, quantity, unitPrice}> }} saleData
   */
  createSale: async (saleData) => {
    const response = await salesApi.create(saleData);
    return response.data;
  },

  /**
   * Update an existing sale record.
   */
  updateSale: async (id, saleData) => {
    const response = await salesApi.update(id, saleData);
    return response.data;
  },

  /**
   * Delete a sale record (admin only). Stock is restored server-side.
   */
  deleteSale: async (id) => {
    const response = await salesApi.delete(id);
    return response.data;
  },

  // ─── Product helpers used by the POS page ────────────────────────────────

  /**
   * Fetch all available products.
   */
  getAllProducts: async () => {
    const response = await productsApi.getAll();
    return response.data || [];
  },

  /**
   * Search products by keyword (name / barcode).
   */
  searchProducts: async (keyword) => {
    const response = await productsApi.search(keyword);
    return response.data || [];
  },
};

export default salesService;
