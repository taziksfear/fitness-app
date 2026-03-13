import React, { createContext, useState, useContext, useEffect } from "react";
import api from "../services/api"; // Убедись, что путь правильный

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Выполняем только один раз при старте приложения (пустой массив зависимостей)
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      api
        .get("/user")
        .then((res) => {
          setUser(res.data);
        })
        .catch(() => {
          logout();
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const res = await api.post("/login", { email, password });
    const { token, user } = res.data;
    
    // Просто сохраняем токен в хранилище, дальше api.js всё сделает сам
    localStorage.setItem("token", token);
    setUser(user);
    return user;
  };

  const register = async (
    email,
    password,
    name,
    gender,
    weight,
    height,
    activityLevel
  ) => {
    const res = await api.post("/register", {
      email,
      password,
      name,
      gender,
      weight,
      height,
      activityLevel,
    });
    const { token, user } = res.data;
    
    localStorage.setItem("token", token);
    setUser(user);
    return user;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  const value = {
    user,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};