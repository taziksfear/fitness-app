// services/auth.js
import api from "./api";

export const login = (email, password) =>
  api.post("/login", { email, password });
export const register = (userData) => api.post("/register", userData);
export const forgotPassword = (email) =>
  api.post("/forgot-password", { email });
export const resetPassword = (token, newPassword) =>
  api.post("/reset-password", { token, newPassword });
export const getUser = () => api.get("/user");
export const updateUser = (data) => api.put("/user", data);
