import React, { useState } from "react";
import api from "../../services/api";
import { toast } from "react-toastify";
import ResetPasswordModal from "./ResetPasswordModal";

const ForgotPasswordModal = ({ onClose }) => {
  const [email, setEmail] = useState("");
  const [step, setStep] = useState("request"); // request / reset
  const [token, setToken] = useState("");

  const handleRequest = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/forgot-password", { email });
      toast.info(res.data.message);
      if (res.data.token) {
        // Для теста показываем токен, можно сразу перейти к сбросу
        setToken(res.data.token);
        setStep("reset");
      } else {
        onClose();
      }
    } catch (err) {
      toast.error("Ошибка запроса");
    }
  };

  return (
    <div className="modal active">
      <div className="content" style={{ maxWidth: 400 }}>
        {step === "request" ? (
          <>
            <h3>Восстановление пароля</h3>
            <form onSubmit={handleRequest}>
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
              <div className="actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={onClose}
                >
                  Отмена
                </button>
                <button type="submit" className="btn btn-primary">
                  Отправить
                </button>
              </div>
            </form>
          </>
        ) : (
          <ResetPasswordModal token={token} onClose={onClose} />
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordModal;
