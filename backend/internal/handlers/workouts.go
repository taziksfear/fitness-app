package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"fitapp/internal/models"

	"github.com/gorilla/mux"
)

func (app *App) ListWorkouts(w http.ResponseWriter, r *http.Request) {
	query := `
		SELECT w.id, w.cat_id, w.date, w.duration, w.calories, w.notes
		FROM workouts w
		LEFT JOIN categories c ON w.cat_id = c.id
		WHERE 1=1
	`
	args := []interface{}{}

	if q := strings.TrimSpace(r.URL.Query().Get("search")); q != "" {
		query += " AND (LOWER(w.notes) LIKE LOWER(?) OR LOWER(c.name) LIKE LOWER(?))"
		args = append(args, "%"+q+"%", "%"+q+"%")
	}
	if cat := r.URL.Query().Get("cat"); cat != "" && cat != "all" {
		query += " AND w.cat_id = ?"
		args = append(args, cat)
	}
	if from := r.URL.Query().Get("from"); from != "" {
		query += " AND w.date >= ?"
		args = append(args, from)
	}
	if to := r.URL.Query().Get("to"); to != "" {
		query += " AND w.date <= ?"
		args = append(args, to+"T23:59:59Z")
	}
	switch r.URL.Query().Get("sort") {
	case "dateAsc":
		query += " ORDER BY w.date ASC"
	case "duration":
		query += " ORDER BY w.duration DESC"
	case "calories":
		query += " ORDER BY w.calories DESC"
	default:
		query += " ORDER BY w.date DESC"
	}

	rows, err := app.DB.Query(query, args...)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	res := []models.Workout{}
	for rows.Next() {
		var wk models.Workout
		if err := rows.Scan(&wk.ID, &wk.Category, &wk.Date, &wk.Duration, &wk.Calories, &wk.Notes); err == nil {
			res = append(res, wk)
		}
	}
	respondJSON(w, res)
}

func (app *App) CreateWorkout(w http.ResponseWriter, r *http.Request) {
	var wk models.Workout
	if !decodeJSON(w, r, &wk) {
		return
	}
	res, err := app.DB.Exec("INSERT INTO workouts (cat_id, date, duration, calories, notes) VALUES (?, ?, ?, ?, ?)",
		wk.Category, wk.Date, wk.Duration, wk.Calories, wk.Notes)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	wk.ID, _ = res.LastInsertId()
	respondJSON(w, wk)
}

func (app *App) UpdateWorkout(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(mux.Vars(r)["id"], 10, 64)
	var wk models.Workout
	if !decodeJSON(w, r, &wk) {
		return
	}
	_, err := app.DB.Exec("UPDATE workouts SET cat_id=?, date=?, duration=?, calories=?, notes=? WHERE id=?",
		wk.Category, wk.Date, wk.Duration, wk.Calories, wk.Notes, id)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	wk.ID = id
	respondJSON(w, wk)
}

func (app *App) DeleteWorkout(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(mux.Vars(r)["id"], 10, 64)
	_, _ = app.DB.Exec("DELETE FROM workouts WHERE id=?", id)
	w.WriteHeader(http.StatusNoContent)
}