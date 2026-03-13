import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import ForgotPasswordModal from "../components/Modals/ForgotPasswordModal";
import { toast } from "react-toastify";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showForgot, setShowForgot] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); // обязательно
    try {
      await login(email, password);
      toast.success("Вход выполнен");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data || "Ошибка входа");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Вход</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="your@email.com"
            />
          </div>
          <div className="form-group">
            <label>Пароль</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </div>
          <button type="submit" className="btn btn-primary btn-full">
            Войти
          </button>
        </form>
        <div className="auth-link">
          <span onClick={() => setShowForgot(true)}>Забыли пароль?</span>
        </div>
        <div className="auth-link">
          Нет аккаунта?{" "}
          <span onClick={() => navigate("/register")}>Зарегистрироваться</span>
        </div>
      </div>
      {showForgot && (
        <ForgotPasswordModal onClose={() => setShowForgot(false)} />
      )}
    </div>
  );
};

export default Login;
