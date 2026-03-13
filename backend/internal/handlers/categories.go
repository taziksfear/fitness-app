package handlers

import (
	"net/http"
	"strconv"

	"fitapp/internal/models"

	"github.com/gorilla/mux"
)

func (app *App) ListCategories(w http.ResponseWriter, r *http.Request) {
	rows, err := app.DB.Query("SELECT id, name, icon, color FROM categories")
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()
	cats := []models.Category{}
	for rows.Next() {
		var c models.Category
		if err := rows.Scan(&c.ID, &c.Name, &c.Icon, &c.Color); err == nil {
			cats = append(cats, c)
		}
	}
	respondJSON(w, cats)
}

func (app *App) CreateCategory(w http.ResponseWriter, r *http.Request) {
	var c models.Category
	if !decodeJSON(w, r, &c) {
		return
	}
	res, err := app.DB.Exec("INSERT INTO categories (name, icon, color) VALUES (?, ?, ?)", c.Name, c.Icon, c.Color)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	c.ID, _ = res.LastInsertId()
	respondJSON(w, c)
}

func (app *App) UpdateCategory(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(mux.Vars(r)["id"], 10, 64)
	var c models.Category
	if !decodeJSON(w, r, &c) {
		return
	}
	_, err := app.DB.Exec("UPDATE categories SET name=?, icon=?, color=? WHERE id=?", c.Name, c.Icon, c.Color, id)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	c.ID = id
	respondJSON(w, c)
}

func (app *App) DeleteCategory(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(mux.Vars(r)["id"], 10, 64)
	var count int
	app.DB.QueryRow("SELECT COUNT(*) FROM workouts WHERE cat_id = ?", id).Scan(&count)
	if count > 0 {
		http.Error(w, "У категории есть привязанные тренировки", http.StatusBadRequest)
		return
	}
	_, _ = app.DB.Exec("DELETE FROM categories WHERE id=?", id)
	w.WriteHeader(http.StatusNoContent)
}