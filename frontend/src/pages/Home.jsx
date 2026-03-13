import React, { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { toast } from "react-toastify";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import ActivityRing from "../components/UI/ActivityRing";
import WorkoutModal from "../components/Modals/WorkoutModal";
import RouletteModal from "../components/Modals/RouletteModal";
import PrizeModal from "../components/Modals/PrizeModal";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

const Home = () => {
  const { user } = useAuth();
  const [quote, setQuote] = useState("");
  const [loadingQuote, setLoadingQuote] = useState(true);
  const [stats, setStats] = useState({
    todayCount: 0,
    todayDuration: 0,
    weekCount: 0,
    weekDuration: 0,
    weekCalories: 0,
    weekGoal: 5,
    recent: [],
    catProgress: [],
    chartData: { labels: [], datasets: [] },
  });
  const [schedule, setSchedule] = useState(null);
  const [prizeStatus, setPrizeStatus] = useState(null);
  const [showWorkoutModal, setShowWorkoutModal] = useState(false);
  const [showRoulette, setShowRoulette] = useState(false);
  const [prizeWorkout, setPrizeWorkout] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetchQuote(),
      fetchStats(),
      fetchSchedule(),
      fetchPrizeStatus(),
    ]).finally(() => setLoading(false));
  }, []);

  const fetchQuote = async () => {
    try {
      const res = await api.get("/quote");
      setQuote(res.data.quote);
    } catch {
      setQuote('"Тренируй тело — ум следит за прогрессом."');
    } finally {
      setLoadingQuote(false);
    }
  };

  const fetchStats = async () => {
    try {
      const [workoutsRes, categoriesRes] = await Promise.all([
        api.get("/workouts"),
        api.get("/categories"),
      ]);
      const workouts = workoutsRes.data;
      const categories = categoriesRes.data;

      const today = new Date().toDateString();
      const todayWorkouts = workouts.filter(
        (w) => new Date(w.date).toDateString() === today,
      );
      const todayCount = todayWorkouts.length;
      const todayDuration = todayWorkouts.reduce(
        (sum, w) => sum + w.duration,
        0,
      );

      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - 6);
      weekStart.setHours(0, 0, 0, 0);
      const weekWorkouts = workouts.filter(
        (w) => new Date(w.date) >= weekStart,
      );
      const weekCount = weekWorkouts.length;
      const weekDuration = weekWorkouts.reduce((sum, w) => sum + w.duration, 0);
      const weekCalories = weekWorkouts.reduce(
        (sum, w) => sum + (w.calories || 0),
        0,
      );

      const recent = weekWorkouts
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5)
        .map((w) => ({
          ...w,
          category: categories.find((c) => c.id === w.catId) || {
            icon: "❓",
            name: "?",
          },
        }));

      const catProgress = categories
        .map((cat) => ({
          ...cat,
          total: weekWorkouts
            .filter((w) => w.catId === cat.id)
            .reduce((sum, w) => sum + w.duration, 0),
        }))
        .filter((c) => c.total > 0);

      // Данные для графика
      const days = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
      const dayMap = {};
      for (let i = 0; i < 7; i++) {
        const d = new Date(weekStart);
        d.setDate(weekStart.getDate() + i);
        dayMap[d.toDateString()] = i;
      }
      const chartData = Array(7).fill(0);
      weekWorkouts.forEach((w) => {
        const dayIndex = dayMap[new Date(w.date).toDateString()];
        if (dayIndex !== undefined) chartData[dayIndex] += w.duration;
      });

      setStats({
        todayCount,
        todayDuration,
        weekCount,
        weekDuration,
        weekCalories,
        weekGoal: user?.goalWeekly || 5,
        recent,
        catProgress,
        chartData: {
          labels: days,
          datasets: [
            {
              label: "Длительность (мин)",
              data: chartData,
              borderColor: "var(--primary)",
              backgroundColor: "rgba(30, 144, 255, 0.1)",
              tension: 0.4,
              fill: true,
            },
          ],
        },
      });
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSchedule = async () => {
    try {
      const res = await api.get("/schedule/current");
      setSchedule(res.data);
    } catch (err) {
      console.error("Schedule error:", err);
    }
  };

  const fetchPrizeStatus = async () => {
    try {
      const res = await api.get("/prize/status");
      setPrizeStatus(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleClaimPrize = () => {
    if (prizeStatus?.prizeAvailable) {
      setShowRoulette(true);
    } else {
      toast.info("Цель на неделю ещё не выполнена");
    }
  };

  const handleRouletteComplete = async () => {
    try {
      const res = await api.post("/prize/claim");
      setPrizeWorkout(res.data.workout);
      setShowRoulette(false);
      fetchPrizeStatus();
      toast.success("Поздравляем! Вы получили персональную тренировку!");
    } catch (err) {
      const errorMsg = err.response?.data || "Ошибка получения тренировки";
      toast.error(errorMsg);
      setShowRoulette(false);
    }
  };

  const downloadICS = () => {
    window.open(`${api.defaults.baseURL}/schedule/ical`, "_blank");
  };

  const fraction = stats.weekCount / stats.weekGoal;

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "60vh",
        }}
      >
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div>
      {/* Activity Rings */}
      <div className="card">
        <h3>Активность</h3>
        <div className="rings-container">
          <ActivityRing
            value={stats.weekDuration / 300}
            color="red"
            label="Движение"
            unit="мин"
            current={stats.weekDuration}
            goal={300}
          />
          <ActivityRing
            value={fraction}
            color="green"
            label="Тренировки"
            unit="из"
            current={stats.weekCount}
            goal={stats.weekGoal}
          />
          <ActivityRing
            value={stats.todayDuration / 60}
            color="blue"
            label="Сегодня"
            unit="мин"
            current={stats.todayDuration}
            goal={60}
          />
        </div>
      </div>

      {/* Prize */}
      {prizeStatus?.prizeAvailable && !showRoulette && !prizeWorkout && (
        <div
          className="card"
          style={{
            background: "var(--accent-gradient)",
            color: "white",
            marginBottom: 20,
          }}
        >
          <h3 style={{ color: "white" }}>🎉 Вы выполнили цель на неделю!</h3>
          <p>Вам доступна персональная тренировка от ИИ</p>
          <button
            className="btn btn-primary btn-full"
            onClick={handleClaimPrize}
            style={{ background: "white", color: "var(--accent)" }}
          >
            Забрать!
          </button>
        </div>
      )}

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-item">
          <div className="large-number">{stats.weekCount}</div>
          <div className="stat-label">тренировок</div>
        </div>
        <div className="stat-item">
          <div className="large-number">{stats.weekDuration}</div>
          <div className="stat-label">минут</div>
        </div>
        <div className="stat-item">
          <div className="large-number">{stats.weekCalories}</div>
          <div className="stat-label">ккал</div>
        </div>
      </div>

      {/* Chart */}
      <div className="card">
        <h3>Активность за неделю</h3>
        <div style={{ height: 200 }}>
          <Line
            data={stats.chartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
            }}
          />
        </div>
      </div>

      {/* Recent Workouts */}
      <div className="card">
        <h3>Последние тренировки</h3>
        <div className="recent-carousel">
          {stats.recent.map((w) => (
            <div key={w.id} className="recent-item">
              <div className="icon">{w.category.icon}</div>
              <div className="title">{w.category.name}</div>
              <div className="meta">
                {new Date(w.date).toLocaleDateString()}
              </div>
              <div className="meta">{w.duration} мин</div>
            </div>
          ))}
        </div>
        <button
          className="btn btn-secondary btn-full"
          onClick={() => setShowWorkoutModal(true)}
        >
          + Добавить
        </button>
      </div>

      {/* Quote */}
      <div className="card">
        <h3>Вдохновение</h3>
        <p style={{ fontSize: 16, fontStyle: "italic" }}>
          {loadingQuote ? "Загрузка..." : quote}
        </p>
      </div>

      {/* Videos */}
      <div className="card">
        <h3>Смотреть видео</h3>
        <div className="video-container">
          <iframe
            src="https://vkvideo.ru/video_ext.php?oid=-57670988&id=456239564&hash=01c2f823cb6b67e3&hd=3"
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock;"
            frameBorder="0"
            allowFullScreen
            title="video1"
          ></iframe>
        </div>
        <div className="video-container">
          <iframe
            src="https://vkvideo.ru/video_ext.php?oid=-232841308&id=456240725&hash=a1a30796eb502eaf&hd=4"
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock;"
            frameBorder="0"
            allowFullScreen
            title="video2"
          ></iframe>
        </div>
        <a
          href="https://vkvideo.ru/@uprazhneniya_dlya_pohudeniya"
          target="_blank"
          rel="noopener noreferrer"
        >
          <button className="btn btn-primary btn-full">Смотреть ещё</button>
        </a>
      </div>

      {/* Schedule */}
      {schedule && (
        <div className="card">
          <h3>Расписание на неделю</h3>
          <pre
            style={{
              whiteSpace: "pre-wrap",
              fontFamily: "inherit",
              background: "var(--bg)",
              padding: 12,
              borderRadius: 12,
              fontSize: 14,
            }}
          >
            {schedule.scheduleText}
          </pre>
          <button className="btn btn-secondary btn-full" onClick={downloadICS}>
            Добавить в календарь
          </button>
        </div>
      )}

      {showWorkoutModal && (
        <WorkoutModal
          onClose={() => setShowWorkoutModal(false)}
          onSaved={fetchStats}
        />
      )}

      {showRoulette && (
        <RouletteModal
          onClose={() => setShowRoulette(false)}
          onComplete={handleRouletteComplete}
        />
      )}

      {prizeWorkout && (
        <PrizeModal
          workout={prizeWorkout}
          onClose={() => setPrizeWorkout(null)}
        />
      )}
    </div>
  );
};

export default Home;
