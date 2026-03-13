import React, { useState, useEffect } from "react";
import api from "../services/api";
import { toast } from "react-toastify";
import WorkoutModal from "../components/Modals/WorkoutModal";
import FilterModal from "../components/Modals/FilterModal";

const Workouts = () => {
  const [workouts, setWorkouts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    cat: "all",
    from: "",
    to: "",
    sort: "dateDesc",
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchWorkouts();
  }, [filters]);

  const fetchCategories = async () => {
    try {
      const res = await api.get("/categories");
      setCategories(res.data);
    } catch (err) {
      toast.error("Ошибка загрузки категорий");
    }
  };

  const fetchWorkouts = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append("search", filters.search);
      if (filters.cat && filters.cat !== "all")
        params.append("cat", filters.cat);
      if (filters.from) params.append("from", filters.from);
      if (filters.to) params.append("to", filters.to);
      params.append("sort", filters.sort);
      const res = await api.get(`/workouts?${params}`);
      setWorkouts(res.data);
    } catch (err) {
      toast.error("Ошибка загрузки тренировок");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Удалить тренировку?")) return;
    try {
      await api.delete(`/workouts/${id}`);
      toast.success("Тренировка удалена");
      fetchWorkouts();
    } catch (err) {
      toast.error("Ошибка удаления");
    }
  };

  const handleSearch = (e) => {
    setFilters((prev) => ({ ...prev, search: e.target.value }));
  };

  const handleSort = () => {
    const options = [
      { value: "dateDesc", label: "Дата (новые)" },
      { value: "dateAsc", label: "Дата (старые)" },
      { value: "duration", label: "Длительность" },
      { value: "calories", label: "Калории" },
    ];
    const currentIndex = options.findIndex((o) => o.value === filters.sort);
    const next = options[(currentIndex + 1) % options.length];
    setFilters((prev) => ({ ...prev, sort: next.value }));
  };

  const getCategory = (catId) => {
    return (
      categories.find((c) => c.id === catId) || {
        icon: "❓",
        color: "#999",
        name: "?",
      }
    );
  };

  return (
    <div>
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Поиск..."
          value={filters.search}
          onChange={handleSearch}
        />
        <button
          className="btn btn-secondary"
          onClick={() => setFilterModalOpen(true)}
        >
          Фильтр
        </button>
        <button className="btn btn-secondary" onClick={handleSort}>
          Сортировка
        </button>
      </div>

      <ul className="workout-list">
        {workouts.length === 0 && (
          <li
            className="card"
            style={{ textAlign: "center", justifyContent: "center" }}
          >
            Нет тренировок
          </li>
        )}
        {workouts.map((w) => {
          const cat = getCategory(w.catId);
          return (
            <li key={w.id}>
              <div className="info">
                <div className="cat-icon" style={{ background: cat.color }}>
                  {cat.icon}
                </div>
                <div className="details">
                  <div className="title">{cat.name}</div>
                  <div className="meta">
                    {new Date(w.date).toLocaleDateString()} • {w.duration} мин
                  </div>
                  {w.calories > 0 && (
                    <div className="meta">{w.calories} ккал</div>
                  )}
                </div>
              </div>
              <div className="actions">
                <button
                  className="icon-btn"
                  onClick={() => {
                    setEditingId(w.id);
                    setModalOpen(true);
                  }}
                >
                  ✏️
                </button>
                <button className="icon-btn" onClick={() => handleDelete(w.id)}>
                  🗑️
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {modalOpen && (
        <WorkoutModal
          workoutId={editingId}
          onClose={() => {
            setModalOpen(false);
            setEditingId(null);
          }}
          onSaved={fetchWorkouts}
        />
      )}

      {filterModalOpen && (
        <FilterModal
          currentFilters={filters}
          onClose={() => setFilterModalOpen(false)}
          onApply={(newFilters) =>
            setFilters((prev) => ({ ...prev, ...newFilters }))
          }
        />
      )}
    </div>
  );
};

export default Workouts;
