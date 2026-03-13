// components/Modals/FilterModal.jsx
import React, { useState, useEffect } from "react";
import api from "../../services/api";

const FilterModal = ({ onClose, onApply, currentFilters }) => {
  const [categories, setCategories] = useState([]);
  const [cat, setCat] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  useEffect(() => {
    fetchCategories();
    if (currentFilters) {
      setCat(currentFilters.cat || "all");
      setFrom(currentFilters.from || "");
      setTo(currentFilters.to || "");
    }
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get("/categories");
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleApply = () => {
    onApply({ cat, from, to });
    onClose();
  };

  const handleClear = () => {
    setCat("all");
    setFrom("");
    setTo("");
  };

  return (
    <div className="modal active">
      <div className="content">
        <h3>Фильтр тренировок</h3>
        <label>Категория</label>
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">Все</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon} {c.name}
            </option>
          ))}
        </select>

        <label>Дата от</label>
        <input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />

        <label>Дата до</label>
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />

        <div className="actions" style={{ justifyContent: "space-between" }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleClear}
          >
            Очистить
          </button>
          <div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Отмена
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleApply}
            >
              Применить
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterModal;
