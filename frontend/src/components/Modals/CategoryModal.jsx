// components/Modals/CategoryModal.jsx
import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { toast } from "react-toastify";

const CategoryModal = ({ onClose, categoryId, onSaved }) => {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("💪");
  const [color, setColor] = useState("#FF6F61");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (categoryId) {
      fetchCategory();
    }
  }, [categoryId]);

  const fetchCategory = async () => {
    try {
      const res = await api.get("/categories");
      const cat = res.data.find((c) => c.id === categoryId);
      if (cat) {
        setName(cat.name);
        setIcon(cat.icon);
        setColor(cat.color);
      }
    } catch (err) {
      toast.error("Ошибка загрузки категории");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { name, icon, color };
      if (categoryId) {
        await api.put(`/categories/${categoryId}`, payload);
        toast.success("Категория обновлена");
      } else {
        await api.post("/categories", payload);
        toast.success("Категория создана");
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error("Ошибка сохранения");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal active">
      <div className="content">
        <h3>{categoryId ? "Редактировать категорию" : "Новая категория"}</h3>
        <form onSubmit={handleSubmit}>
          <label>Название</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Иконка (emoji)</label>
          <input
            type="text"
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            maxLength="2"
            required
          />

          <label>Цвет</label>
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            required
          />

          <div className="actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Отмена
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Сохранение..." : "Сохранить"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CategoryModal;
