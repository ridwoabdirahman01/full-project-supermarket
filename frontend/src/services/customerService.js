import { customersApi } from './api';

export const customerService = {
  getAllCustomers: async () => {
    const response = await customersApi.getAll();
    return response.data;
  },

  getCustomerById: async (id) => {
    const response = await customersApi.getById(id);
    return response.data;
  },

  createCustomer: async (customerData) => {
    const response = await customersApi.create(customerData);
    return response.data;
  },

  updateCustomer: async (id, customerData) => {
    const response = await customersApi.update(id, customerData);
    return response.data;
  },

  deleteCustomer: async (id) => {
    const response = await customersApi.delete(id);
    return response.data;
  },
};

export default customerService;
