// services/schedule.js
import api from "./api";

export const getCurrentSchedule = () => api.get("/schedule/current");
export const downloadICal = (weekStart) => {
  const url = weekStart
    ? `/schedule/ical?week_start=${weekStart}`
    : "/schedule/ical";
  window.open(api.defaults.baseURL + url, "_blank");
};
