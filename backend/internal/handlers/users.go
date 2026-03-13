package handlers

import (
	"net/http"

	"fitapp/internal/models"
)

func (app *App) GetCurrentUser(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID").(int64)
	user, err := app.getUserByID(userID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	respondJSON(w, user)
}

func (app *App) UpdateUser(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID").(int64)
	var u models.User
	if !decodeJSON(w, r, &u) {
		return
	}
	_, err := app.DB.Exec(`
		UPDATE users SET name=?, gender=?, weight=?, height=?, activity_level=?, goal_weekly=?, unit=?, theme=?
		WHERE id=?
	`, u.Name, u.Gender, u.Weight, u.Height, u.ActivityLevel, u.GoalWeekly, u.Unit, u.Theme, userID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	u.ID = userID
	respondJSON(w, u)
}