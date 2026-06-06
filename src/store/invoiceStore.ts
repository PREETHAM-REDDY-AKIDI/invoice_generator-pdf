import { create } from 'zustand';
import { invoiceAPI } from '../services/api';

export const useInvoiceStore = create((set, get) => ({
  invoices: [],
  loading: false,
  error: null,

  fetchInvoices: async (force = false) => {
    // If we already have invoices and aren't forcing a refresh, skip fetching
    if (get().invoices.length > 0 && !force) return;

    set({ loading: true, error: null });
    try {
      const { data } = await invoiceAPI.getAll();
      const list = Array.isArray(data) ? data : data.invoices || [];
      set({ invoices: list, loading: false });
    } catch (err) {
      set({ error: err.message || 'Failed to load invoices', loading: false });
      throw err;
    }
  },

  createInvoice: async (invoiceData) => {
    set({ loading: true, error: null });
    try {
      const { data } = await invoiceAPI.create(invoiceData);
      set((state) => ({
        invoices: [data, ...state.invoices],
        loading: false,
      }));
      return data;
    } catch (err) {
      set({ error: err.message || 'Failed to create invoice', loading: false });
      throw err;
    }
  },

  updateInvoice: async (id, invoiceData) => {
    set({ loading: true, error: null });
    try {
      const { data } = await invoiceAPI.update(id, invoiceData);
      set((state) => ({
        invoices: state.invoices.map((inv) => (inv._id === id ? data : inv)),
        loading: false,
      }));
      return data;
    } catch (err) {
      set({ error: err.message || 'Failed to update invoice', loading: false });
      throw err;
    }
  },

  deleteInvoice: async (id) => {
    set({ loading: true, error: null });
    try {
      await invoiceAPI.delete(id);
      set((state) => ({
        invoices: state.invoices.filter((inv) => inv._id !== id),
        loading: false,
      }));
    } catch (err) {
      set({ error: err.message || 'Failed to delete invoice', loading: false });
      throw err;
    }
  },
}));
export default useInvoiceStore;
