import apiClient from "./apiClient.js";

const extraerLista = (data) => (Array.isArray(data) ? data : data.results || []);

export const categoryService = {
  getAll: async () => {
    const res = await apiClient.get("/categories/");
    return extraerLista(res.data);
  },
  getById: async (id) => {
    const res = await apiClient.get(`/categories/${id}/`);
    return res.data;
  },
  create: async (payload) => {
    const res = await apiClient.post("/categories/", payload);
    return res.data;
  },
  update: async (id, payload) => {
    const res = await apiClient.put(`/categories/${id}/`, payload);
    return res.data;
  },
  remove: async (id) => {
    await apiClient.delete(`/categories/${id}/`);
  },
};
