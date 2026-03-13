import React from "react";

const ProgressBar = ({ value, max = 100 }) => {
  return (
    <div
      style={{
        width: "100%",
        background: "var(--border)",
        borderRadius: 4,
        marginTop: 4,
        height: 8,
      }}
    >
      <div
        style={{
          width: `${(value / max) * 100}%`,
          background: "var(--primary)",
          height: 8,
          borderRadius: 4,
        }}
      />
    </div>
  );
};

export default ProgressBar;
