import apiClient from "./apiClient.js";

const extraerLista = (data) => (Array.isArray(data) ? data : data.results || []);

export const productService = {
  getAll: async (categoryId = "") => {
    const query = categoryId ? `?category=${categoryId}` : "";
    const res = await apiClient.get(`/products/${query}`);
    return extraerLista(res.data);
  },
  getById: async (id) => {
    const res = await apiClient.get(`/products/${id}/`);
    return res.data;
  },
  create: async (payload) => {
    const res = await apiClient.post("/products/", payload);
    return res.data;
  },
  update: async (id, payload) => {
    const res = await apiClient.put(`/products/${id}/`, payload);
    return res.data;
  },
  remove: async (id) => {
    await apiClient.delete(`/products/${id}/`);
  },
};
