import React from "react";

const ActivityRing = ({ value, color, label, unit, current, goal }) => {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(value, 1));

  return (
    <div className="ring-item">
      <div className={`ring ${color}`}>
        <svg viewBox="0 0 100 100">
          <circle className="ring-circle-bg" cx="50" cy="50" r={radius} />
          <circle
            className="ring-circle-fill"
            cx="50"
            cy="50"
            r={radius}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="ring-value">{Math.round(current)}</div>
      </div>
      <div className="ring-label">{label}</div>
      <div className="ring-label" style={{ fontSize: 12 }}>
        {unit === "мин" ? `${current} ${unit}` : `${current}/${goal} ${unit}`}
      </div>
    </div>
  );
};

export default ActivityRing;
