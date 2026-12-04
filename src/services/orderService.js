import apiClient from "./apiClient.js";

export const orderService = {
  getMyOrders: async () => {
    const res = await apiClient.get("/orders/");
    return Array.isArray(res.data) ? res.data : res.data.results || [];
  },
  createOrder: async (items) => {
    const res = await apiClient.post("/orders/", { items });
    return res.data;
  },
};
