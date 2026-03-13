import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import api from "../services/api";
import { toast } from "react-toastify";
import ProgressBar from "../components/UI/ProgressBar";

const Profile = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [formData, setFormData] = useState({
    name: "",
    gender: "",
    weight: "",
    height: "",
    activityLevel: "medium",
    goalWeekly: 5,
    unit: "km",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        gender: user.gender || "",
        weight: user.weight || "",
        height: user.height || "",
        activityLevel: user.activityLevel || "medium",
        goalWeekly: user.goalWeekly || 5,
        unit: user.unit || "km",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...formData,
        weight: parseFloat(formData.weight) || 0,
        height: parseFloat(formData.height) || 0,
        goalWeekly: parseInt(formData.goalWeekly) || 5,
      };
      await api.put("/user", payload);
      toast.success("Профиль обновлён");
    } catch (err) {
      toast.error(err.response?.data || "Ошибка обновления");
    } finally {
      setLoading(false);
    }
  };

  const activityPercent =
    formData.activityLevel === "low"
      ? 33
      : formData.activityLevel === "medium"
        ? 66
        : 100;

  return (
    <div>
      <div className="card">
        <h3>Личная информация</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Имя</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Пол</label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
            >
              <option value="">Не указан</option>
              <option value="male">Мужской</option>
              <option value="female">Женский</option>
              <option value="other">Другой</option>
            </select>
          </div>
          <div className="form-group">
            <label>Вес (кг)</label>
            <input
              type="number"
              step="0.1"
              name="weight"
              value={formData.weight}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label>Рост (см)</label>
            <input
              type="number"
              step="1"
              name="height"
              value={formData.height}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label>Уровень активности</label>
            <select
              name="activityLevel"
              value={formData.activityLevel}
              onChange={handleChange}
            >
              <option value="low">Низкая</option>
              <option value="medium">Средняя</option>
              <option value="high">Высокая</option>
            </select>
            <ProgressBar value={activityPercent} />
          </div>
          <div className="form-group">
            <label>Цель тренировок в неделю</label>
            <input
              type="number"
              name="goalWeekly"
              value={formData.goalWeekly}
              onChange={handleChange}
              min="1"
              required
            />
          </div>
          <div className="form-group">
            <label>Единицы измерения</label>
            <select name="unit" value={formData.unit} onChange={handleChange}>
              <option value="km">Километры</option>
              <option value="mi">Мили</option>
            </select>
          </div>
          <div className="form-group">
            <label>Тема</label>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span>{theme === "light" ? "Светлая" : "Тёмная"}</span>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={toggleTheme}
              >
                Сменить
              </button>
            </div>
          </div>
          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
          >
            {loading ? "Сохранение..." : "Сохранить изменения"}
          </button>
        </form>
      </div>

      <div className="card">
        <h3>Безопасность</h3>
        <button
          className="btn btn-secondary btn-full"
          onClick={() => alert("Функция смены пароля в разработке")}
        >
          Сменить пароль
        </button>
      </div>

      <div className="card">
        <h3>Выход</h3>
        <button
          className="btn btn-secondary btn-full"
          onClick={logout}
          style={{ background: "var(--danger)", color: "white" }}
        >
          Выйти
        </button>
      </div>
    </div>
  );
};

export default Profile;
