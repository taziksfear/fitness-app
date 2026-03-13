import React, { useState } from "react";
import api from "../../services/api";
import { toast } from "react-toastify";

const ResetPasswordModal = ({ token: initialToken, onClose }) => {
  const [token, setToken] = useState(initialToken || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleReset = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Пароли не совпадают");
      return;
    }
    try {
      await api.post("/reset-password", { token, newPassword });
      toast.success("Пароль успешно изменён");
      onClose();
    } catch (err) {
      toast.error("Ошибка сброса пароля");
    }
  };

  return (
    <>
      <h3>Новый пароль</h3>
      <form onSubmit={handleReset}>
        <div className="form-group">
          <label>Токен (из письма)</label>
          <input
            type="text"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            required
            placeholder="Введите токен"
          />
        </div>
        <div className="form-group">
          <label>Новый пароль</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            placeholder="••••••••"
          />
        </div>
        <div className="form-group">
          <label>Подтвердите пароль</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            placeholder="••••••••"
          />
        </div>
        <div className="actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Отмена
          </button>
          <button type="submit" className="btn btn-primary">
            Сбросить пароль
          </button>
        </div>
      </form>
    </>
  );
};

export default ResetPasswordModal;
