// pages/Categories.jsx
import React, { useState, useEffect } from "react";
import api from "../services/api";
import { toast } from "react-toastify";
import CategoryModal from "../components/Modals/CategoryModal";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get("/categories");
      setCategories(res.data);
    } catch (err) {
      toast.error("Ошибка загрузки категорий");
    }
  };

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Удалить категорию? Тренировки с ней останутся без категории.",
      )
    )
      return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success("Категория удалена");
      fetchCategories();
    } catch (err) {
      toast.error("Нельзя удалить категорию с тренировками");
    }
  };

  const handleEdit = (id) => {
    setEditingId(id);
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingId(null);
    setShowModal(true);
  };

  return (
    <div>
      <button
        className="btn btn-primary btn-full"
        onClick={handleAdd}
        style={{ marginBottom: 16 }}
      >
        + Добавить категорию
      </button>

      <ul className="workout-list">
        {categories.map((cat) => (
          <li
            key={cat.id}
            className="card"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                className="cat"
                style={{
                  background: cat.color,
                  width: 40,
                  height: 40,
                  borderRadius: 8,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 24,
                }}
              >
                {cat.icon}
              </div>
              <strong>{cat.name}</strong>
            </div>
            <div>
              <button className="icon-btn" onClick={() => handleEdit(cat.id)}>
                ✏️
              </button>
              <button className="icon-btn" onClick={() => handleDelete(cat.id)}>
                🗑️
              </button>
            </div>
          </li>
        ))}
      </ul>

      {showModal && (
        <CategoryModal
          onClose={() => setShowModal(false)}
          categoryId={editingId}
          onSaved={fetchCategories}
        />
      )}
    </div>
  );
};

export default Categories;
