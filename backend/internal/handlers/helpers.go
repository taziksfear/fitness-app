package handlers

import (
	"bytes"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"

	"fitapp/internal/models"
)

func respondJSON(w http.ResponseWriter, v interface{}) {
	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(v)
}

func decodeJSON(w http.ResponseWriter, r *http.Request, dst interface{}) bool {
	if err := json.NewDecoder(r.Body).Decode(dst); err != nil {
		http.Error(w, "Неверный JSON: "+err.Error(), http.StatusBadRequest)
		return false
	}
	return true
}

func generateRandomToken(length int) string {
	b := make([]byte, length)
	rand.Read(b)
	return hex.EncodeToString(b)
}

func getWeekStart(t time.Time) time.Time {
	weekday := t.Weekday()
	if weekday == time.Sunday {
		weekday = 7
	}
	daysToSubtract := int(weekday) - 1
	return t.AddDate(0, 0, -daysToSubtract)
}

func generateICal(scheduleText, weekStart string) string {
	startDate, _ := time.Parse("2006-01-02", weekStart)
	endDate := startDate.AddDate(0, 0, 7)
	uid := fmt.Sprintf("%d", time.Now().UnixNano())
	escapedText := strings.ReplaceAll(scheduleText, "\n", "\\n")
	return fmt.Sprintf(`BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//FitApp//Workout Schedule//EN
BEGIN:VEVENT
UID:%s@fitapp
DTSTAMP:%s
DTSTART;VALUE=DATE:%s
DTEND;VALUE=DATE:%s
SUMMARY:План тренировок на неделю
DESCRIPTION:%s
END:VEVENT
END:VCALENDAR`, uid, time.Now().Format("20060102T150405Z"), startDate.Format("20060102"), endDate.Format("20060102"), escapedText)
}

func (app *App) getUserByID(id int64) (models.User, error) {
	var u models.User
	err := app.DB.QueryRow(`
		SELECT id, email, name, gender, weight, height, activity_level, goal_weekly, unit, theme, role, prize_claimed_week
		FROM users WHERE id = ?
	`, id).Scan(&u.ID, &u.Email, &u.Name, &u.Gender, &u.Weight, &u.Height, &u.ActivityLevel, &u.GoalWeekly, &u.Unit, &u.Theme, &u.Role, &u.PrizeClaimedWeek)
	return u, err
}

func callOllama(prompt string) (string, error) {
	requestBody := map[string]interface{}{
		"model":  "gpt-oss:120b-cloud",
		"prompt": prompt,
		"stream": false,
	}
	jsonData, _ := json.Marshal(requestBody)

	resp, err := http.Post("http://localhost:11434/api/generate", "application/json", bytes.NewBuffer(jsonData))
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	var result struct {
		Response string `json:"response"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return "", err
	}
	return result.Response, nil
}