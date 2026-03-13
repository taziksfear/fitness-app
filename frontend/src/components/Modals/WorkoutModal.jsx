import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { toast } from "react-toastify";

const WorkoutModal = ({ onClose, workoutId, onSaved }) => {
  const [catId, setCatId] = useState("");
  const [date, setDate] = useState("");
  const [duration, setDuration] = useState("");
  const [calories, setCalories] = useState("");
  const [notes, setNotes] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
    if (workoutId) {
      fetchWorkout();
    } else {
      const now = new Date();
      const offset = now.getTimezoneOffset();
      const local = new Date(now.getTime() - offset * 60000);
      setDate(local.toISOString().slice(0, 16));
    }
  }, [workoutId]);

  const fetchCategories = async () => {
    try {
      const res = await api.get("/categories");
      setCategories(res.data);
      if (res.data.length > 0 && !workoutId) setCatId(res.data[0].id);
    } catch (err) {
      toast.error("Ошибка загрузки категорий");
    }
  };

  const fetchWorkout = async () => {
    try {
      const res = await api.get("/workouts");
      const workout = res.data.find((w) => w.id === workoutId);
      if (workout) {
        setCatId(workout.catId);
        const dateObj = new Date(workout.date);
        const offset = dateObj.getTimezoneOffset();
        const local = new Date(dateObj.getTime() - offset * 60000);
        setDate(local.toISOString().slice(0, 16));
        setDuration(workout.duration);
        setCalories(workout.calories || "");
        setNotes(workout.notes || "");
      }
    } catch (err) {
      toast.error("Ошибка загрузки тренировки");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        catId: parseInt(catId),
        date: new Date(date).toISOString(),
        duration: parseInt(duration),
        calories: calories ? parseInt(calories) : 0,
        notes: notes.trim(),
      };
      if (workoutId) {
        await api.put(`/workouts/${workoutId}`, payload);
        toast.success("Тренировка обновлена");
      } else {
        await api.post("/workouts", payload);
        toast.success("Тренировка добавлена");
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
        <h3>{workoutId ? "Редактировать тренировку" : "Новая тренировка"}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Категория</label>
            <select
              value={catId}
              onChange={(e) => setCatId(e.target.value)}
              required
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon} {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Дата и время</label>
            <input
              type="datetime-local"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Длительность (мин)</label>
            <input
              type="number"
              min="1"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Калории (опционально)</label>
            <input
              type="number"
              min="0"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Заметки</label>
            <textarea
              rows="3"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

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

export default WorkoutModal;
