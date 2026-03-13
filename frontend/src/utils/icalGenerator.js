// utils/icalGenerator.js
export const generateICS = (scheduleText, weekStart) => {
  const startDate = new Date(weekStart);
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + 7);

  const formatDate = (date) => {
    return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  };

  const escapedText = scheduleText.replace(/\n/g, "\\n").replace(/,/g, "\\,");

  const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//FitApp//Workout Schedule//EN
BEGIN:VEVENT
UID:${Date.now()}@fitapp
DTSTAMP:${formatDate(new Date())}
DTSTART;VALUE=DATE:${startDate.toISOString().split("T")[0].replace(/-/g, "")}
DTEND;VALUE=DATE:${endDate.toISOString().split("T")[0].replace(/-/g, "")}
SUMMARY:План тренировок на неделю
DESCRIPTION:${escapedText}
END:VEVENT
END:VCALENDAR`;

  return icsContent;
};

export const downloadICS = (icsContent, filename = "workout_schedule.ics") => {
  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
};
