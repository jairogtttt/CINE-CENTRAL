import apiClient from "./apiClient.js";

export const authService = {
  login: async (username, password) => {
    const res = await apiClient.post("/login/", { username, password });
    return res.data;
  },
};
