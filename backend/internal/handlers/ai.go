package handlers

import (
	"fmt"
	"net/http"
	"time"

	"fitapp/internal/models"
)

func (app *App) GetQuote(w http.ResponseWriter, r *http.Request) {
	quote, err := callOllama("Сгенерируй короткую вдохновляющую цитату о спорте и фитнесе. Ответ дай на русском языке, одну фразу.")
	if err != nil {
		http.Error(w, "Ошибка при обращении к Ollama: "+err.Error(), http.StatusInternalServerError)
		return
	}
	respondJSON(w, map[string]string{"quote": quote})
}

func (app *App) GetCurrentSchedule(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID").(int64)
	now := time.Now()
	weekStart := getWeekStart(now)

	var sched models.WeeklySchedule
	err := app.DB.QueryRow(`
		SELECT id, user_id, week_start, schedule_text, generated_at
		FROM weekly_schedules
		WHERE user_id = ? AND week_start = ?
	`, userID, weekStart).Scan(&sched.ID, &sched.UserID, &sched.WeekStart, &sched.ScheduleText, &sched.GeneratedAt)

	if err == nil && time.Since(sched.GeneratedAt).Hours() < 24*7 {
		respondJSON(w, sched)
		return
	}

	user, err := app.getUserByID(userID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	prompt := fmt.Sprintf(`Составь персональное расписание тренировок на неделю для человека со следующими параметрами:
Пол: %s
Вес: %.1f кг
Рост: %.1f см
Уровень активности: %s
Цель тренировок в неделю: %d тренировок.
Расписание должно включать дни, типы тренировок (например, бег, силовая, йога) и примерную длительность.
Ответ дай на русском языке, в виде простого текста. НЕ ИСПОЛЬЗУЙ ТАБЛИЧНЫЙ ФОРМАТ НИ В КОЕМ СЛУЧАЕ, ТОЛЬКО ОБЫЧНЫЙ ТЕКСТ.`, user.Gender, user.Weight, user.Height, user.ActivityLevel, user.GoalWeekly)

	scheduleText, err := callOllama(prompt)
	if err != nil {
		http.Error(w, "Ошибка генерации расписания", http.StatusInternalServerError)
		return
	}

	_, err = app.DB.Exec(`
		INSERT INTO weekly_schedules (user_id, week_start, schedule_text, generated_at)
		VALUES (?, ?, ?, CURRENT_TIMESTAMP)
		ON CONFLICT(user_id, week_start) DO UPDATE SET
			schedule_text = excluded.schedule_text,
			generated_at = CURRENT_TIMESTAMP
	`, userID, weekStart, scheduleText)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	sched = models.WeeklySchedule{
		UserID:       userID,
		WeekStart:    weekStart,
		ScheduleText: scheduleText,
		GeneratedAt:  time.Now(),
	}
	respondJSON(w, sched)
}

func (app *App) GetScheduleICal(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID").(int64)
	weekStartStr := r.URL.Query().Get("week_start")
	if weekStartStr == "" {
		weekStartStr = getWeekStart(time.Now()).Format("2006-01-02")
	}
	var scheduleText string
	err := app.DB.QueryRow("SELECT schedule_text FROM weekly_schedules WHERE user_id = ? AND week_start = ?", userID, weekStartStr).Scan(&scheduleText)
	if err != nil {
		http.Error(w, "Расписание не найдено", http.StatusNotFound)
		return
	}
	ical := generateICal(scheduleText, weekStartStr)
	w.Header().Set("Content-Type", "text/calendar")
	w.Header().Set("Content-Disposition", "attachment; filename=workout_schedule.ics")
	w.Write([]byte(ical))
}

func (app *App) GetPrizeStatus(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID").(int64)
	var user models.User
	err := app.DB.QueryRow(`
		SELECT id, goal_weekly, prize_claimed_week
		FROM users WHERE id = ?
	`, userID).Scan(&user.ID, &user.GoalWeekly, &user.PrizeClaimedWeek)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	weekAgo := time.Now().AddDate(0, 0, -7).Format("2006-01-02")
	var workoutCount int
	app.DB.QueryRow("SELECT COUNT(*) FROM workouts WHERE date >= ?", weekAgo).Scan(&workoutCount)

	goalMet := workoutCount >= user.GoalWeekly
	year, week := time.Now().ISOWeek()
	currentWeek := year*100 + week
	prizeAvailable := goalMet && user.PrizeClaimedWeek != currentWeek

	respondJSON(w, map[string]interface{}{
		"goalMet":          goalMet,
		"workoutCount":     workoutCount,
		"goalWeekly":       user.GoalWeekly,
		"prizeAvailable":   prizeAvailable,
		"prizeClaimedWeek": user.PrizeClaimedWeek,
	})
}

func (app *App) ClaimPrize(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID").(int64)
	user, err := app.getUserByID(userID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	weekAgo := time.Now().AddDate(0, 0, -7).Format("2006-01-02")
	var workoutCount int
	app.DB.QueryRow("SELECT COUNT(*) FROM workouts WHERE date >= ?", weekAgo).Scan(&workoutCount)
	if workoutCount < user.GoalWeekly {
		http.Error(w, "Цель не выполнена", http.StatusBadRequest)
		return
	}

	year, week := time.Now().ISOWeek()
	currentWeek := year*100 + week
	if user.PrizeClaimedWeek == currentWeek {
		http.Error(w, "Приз уже забран на этой неделе", http.StatusBadRequest)
		return
	}

	prompt := fmt.Sprintf(`Создай персональную программу одной тренировки для человека: пол %s, вес %.1f кг, рост %.1f см, уровень активности %s.
Тренировка должна быть разнообразной, включать разминку, основные упражнения и заминку. Укажи количество подходов и повторений. Ответ дай на русском языке НЕ ИСПОЛЬЗУЯ ТАБЛИЦУ, ТОЛЬКО МОНОЛИТНЫЙ ТЕКСТ.`, user.Gender, user.Weight, user.Height, user.ActivityLevel)

	workoutText, err := callOllama(prompt)
	if err != nil {
		http.Error(w, "Ошибка генерации тренировки", http.StatusInternalServerError)
		return
	}

	_, err = app.DB.Exec("UPDATE users SET prize_claimed_week = ? WHERE id = ?", currentWeek, userID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	respondJSON(w, map[string]string{"workout": workoutText})
}