import React, { useState, useEffect } from "react";
import api from "../services/api";
import { Line, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

const Reports = () => {
  const [period, setPeriod] = useState("week");
  const [stats, setStats] = useState({
    totalCount: 0,
    totalDuration: 0,
    totalCalories: 0,
  });
  const [lineData, setLineData] = useState({ labels: [], datasets: [] });
  const [pieData, setPieData] = useState({ labels: [], datasets: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [period]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Параллельная загрузка категорий и тренировок
      const [categoriesRes, workouts] = await Promise.all([
        api.get("/categories"),
        fetchWorkouts(),
      ]);

      const categories = categoriesRes.data;

      // Расчёт статистики
      const totalCount = workouts.length;
      const totalDuration = workouts.reduce((sum, w) => sum + w.duration, 0);
      const totalCalories = workouts.reduce(
        (sum, w) => sum + (w.calories || 0),
        0,
      );
      setStats({ totalCount, totalDuration, totalCalories });

      // Построение линейного графика (ежедневная длительность)
      const now = new Date();
      const from = new Date();
      switch (period) {
        case "week":
          from.setDate(from.getDate() - 6);
          break;
        case "month":
          from.setMonth(from.getMonth() - 1);
          break;
        case "year":
          from.setFullYear(from.getFullYear() - 1);
          break;
        case "all":
          from.setFullYear(2000);
          break;
        default:
          from.setDate(from.getDate() - 6);
      }

      const dayMap = {};
      workouts.forEach((w) => {
        const date = new Date(w.date).toLocaleDateString();
        dayMap[date] = (dayMap[date] || 0) + w.duration;
      });

      const daysDiff = Math.ceil((now - from) / (1000 * 60 * 60 * 24));
      const labels = [];
      const values = [];
      for (let i = 0; i <= daysDiff; i++) {
        const d = new Date(from);
        d.setDate(from.getDate() + i);
        const key = d.toLocaleDateString();
        labels.push(key);
        values.push(dayMap[key] || 0);
      }

      setLineData({
        labels,
        datasets: [
          {
            label: "Длительность (мин)",
            data: values,
            borderColor: "var(--primary)",
            backgroundColor: "rgba(30,144,255,0.1)",
            tension: 0.4,
            fill: true,
          },
        ],
      });

      // Круговая диаграмма по категориям
      const catMap = {};
      workouts.forEach((w) => {
        const cat = categories.find((c) => c.id === w.catId) || {
          name: "Без категории",
          color: "#999",
        };
        catMap[cat.name] = catMap[cat.name] || { count: 0, color: cat.color };
        catMap[cat.name].count++;
      });

      setPieData({
        labels: Object.keys(catMap),
        datasets: [
          {
            data: Object.values(catMap).map((v) => v.count),
            backgroundColor: Object.values(catMap).map((v) => v.color),
            borderWidth: 0,
          },
        ],
      });
    } catch (err) {
      console.error("Ошибка загрузки отчётов:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchWorkouts = async () => {
    const now = new Date();
    const from = new Date();
    switch (period) {
      case "week":
        from.setDate(from.getDate() - 6);
        break;
      case "month":
        from.setMonth(from.getMonth() - 1);
        break;
      case "year":
        from.setFullYear(from.getFullYear() - 1);
        break;
      case "all":
        from.setFullYear(2000);
        break;
      default:
        from.setDate(from.getDate() - 6);
    }

    const params = new URLSearchParams({
      from: from.toISOString().split("T")[0],
      to: now.toISOString().split("T")[0],
      sort: "dateAsc",
    });

    const res = await api.get(`/workouts?${params}`);
    return res.data;
  };

  if (loading) {
    return <div style={{ textAlign: "center", padding: 40 }}>Загрузка...</div>;
  }

  return (
    <div>
      <div className="filter-bar">
        {["week", "month", "year", "all"].map((p) => (
          <button
            key={p}
            className={`btn ${period === p ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setPeriod(p)}
            style={{ flex: 1 }}
          >
            {p === "week" && "Неделя"}
            {p === "month" && "Месяц"}
            {p === "year" && "Год"}
            {p === "all" && "Всё"}
          </button>
        ))}
      </div>

      <div className="stats-grid">
        <div className="stat-item">
          <div className="large-number">{stats.totalCount}</div>
          <div className="stat-label">тренировок</div>
        </div>
        <div className="stat-item">
          <div className="large-number">{stats.totalDuration}</div>
          <div className="stat-label">минут</div>
        </div>
        <div className="stat-item">
          <div className="large-number">{stats.totalCalories}</div>
          <div className="stat-label">ккал</div>
        </div>
      </div>

      <div className="card">
        <h3>Активность</h3>
        <div style={{ height: 200 }}>
          <Line
            data={lineData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
            }}
          />
        </div>
      </div>

      <div className="card">
        <h3>Распределение по категориям</h3>
        <div style={{ height: 200 }}>
          <Doughnut
            data={pieData}
            options={{ responsive: true, maintainAspectRatio: false }}
          />
        </div>
      </div>
    </div>
  );
};

export default Reports;
