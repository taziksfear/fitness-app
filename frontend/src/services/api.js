import axios from "axios";
import { toast } from "react-toastify";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api", 
});

// ДОБАВЛЕНО: Железобетонно прикрепляем токен к каждому запросу
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      if (status === 401) {
        // Убираем бесконечные уведомления, если мы уже на странице логина
        if (window.location.pathname !== "/login") {
          toast.error("Сессия истекла, войдите снова");
          localStorage.removeItem("token");
          window.location.href = "/login";
        }
      } else if (status === 403) {
        toast.error("Доступ запрещён");
      } else {
        toast.error(data?.message || "Произошла ошибка сервера");
      }
    } else {
      toast.error("Сетевая ошибка");
    }
    return Promise.reject(error);
  }
);

export default api;