import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaHome, FaDumbbell, FaChartBar, FaFolder } from "react-icons/fa";

const tabs = [
  { path: "/", icon: <FaHome />, label: "Главная" },
  { path: "/workouts", icon: <FaDumbbell />, label: "Тренировки" },
  { path: "/reports", icon: <FaChartBar />, label: "Отчёты" },
  { path: "/categories", icon: <FaFolder />, label: "Категории" },
];

const TabBar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="tab-bar">
      {tabs.map((tab) => (
        <button
          key={tab.path}
          className={location.pathname === tab.path ? "active" : ""}
          onClick={() => navigate(tab.path)}
        >
          <span>{tab.icon}</span>
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
};

export default TabBar;
