package handlers

import (
	"database/sql"
	"net/http"
	"strconv"
	"time"

	"fitapp/internal/models"

	"github.com/gorilla/mux"
)

func (app *App) CreateTicket(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID").(int64)
	var t models.Ticket
	if !decodeJSON(w, r, &t) {
		return
	}
	t.Status = "open"
	res, err := app.DB.Exec(`
		INSERT INTO tickets (title, description, category, priority, status, created_by, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
	`, t.Title, t.Description, t.Category, t.Priority, t.Status, userID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	id, _ := res.LastInsertId()
	t.ID = id
	t.CreatedBy = userID
	t.CreatedAt = time.Now()
	t.UpdatedAt = time.Now()
	respondJSON(w, t)
}

func (app *App) ListTickets(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID").(int64)
	var role string
	app.DB.QueryRow("SELECT role FROM users WHERE id = ?", userID).Scan(&role)

	var rows *sql.Rows
	var err error
	if role == "admin" {
		rows, err = app.DB.Query(`
			SELECT id, title, description, category, priority, status, created_by, created_at, updated_at
			FROM tickets ORDER BY created_at DESC
		`)
	} else {
		rows, err = app.DB.Query(`
			SELECT id, title, description, category, priority, status, created_by, created_at, updated_at
			FROM tickets WHERE created_by = ? ORDER BY created_at DESC
		`, userID)
	}
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()
	tickets := []models.Ticket{}
	for rows.Next() {
		var t models.Ticket
		if err := rows.Scan(&t.ID, &t.Title, &t.Description, &t.Category, &t.Priority, &t.Status, &t.CreatedBy, &t.CreatedAt, &t.UpdatedAt); err == nil {
			tickets = append(tickets, t)
		}
	}
	respondJSON(w, tickets)
}

func (app *App) GetTicket(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID").(int64)
	id, _ := strconv.ParseInt(mux.Vars(r)["id"], 10, 64)

	var role string
	app.DB.QueryRow("SELECT role FROM users WHERE id = ?", userID).Scan(&role)

	var t models.Ticket
	var err error
	if role == "admin" {
		err = app.DB.QueryRow(`
			SELECT id, title, description, category, priority, status, created_by, created_at, updated_at
			FROM tickets WHERE id = ?
		`, id).Scan(&t.ID, &t.Title, &t.Description, &t.Category, &t.Priority, &t.Status, &t.CreatedBy, &t.CreatedAt, &t.UpdatedAt)
	} else {
		err = app.DB.QueryRow(`
			SELECT id, title, description, category, priority, status, created_by, created_at, updated_at
			FROM tickets WHERE id = ? AND created_by = ?
		`, id, userID).Scan(&t.ID, &t.Title, &t.Description, &t.Category, &t.Priority, &t.Status, &t.CreatedBy, &t.CreatedAt, &t.UpdatedAt)
	}
	if err != nil {
		http.Error(w, "Тикет не найден", http.StatusNotFound)
		return
	}
	respondJSON(w, t)
}

func (app *App) UpdateTicket(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID").(int64)
	id, _ := strconv.ParseInt(mux.Vars(r)["id"], 10, 64)

	var role string
	app.DB.QueryRow("SELECT role FROM users WHERE id = ?", userID).Scan(&role)

	var t models.Ticket
	if !decodeJSON(w, r, &t) {
		return
	}

	if role != "admin" {
		var owner int64
		err := app.DB.QueryRow("SELECT created_by FROM tickets WHERE id = ?", id).Scan(&owner)
		if err != nil || owner != userID {
			http.Error(w, "Доступ запрещён", http.StatusForbidden)
			return
		}
	}

	_, err := app.DB.Exec(`
		UPDATE tickets SET title=?, description=?, category=?, priority=?, status=?, updated_at=CURRENT_TIMESTAMP
		WHERE id=?
	`, t.Title, t.Description, t.Category, t.Priority, t.Status, id)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	t.ID = id
	respondJSON(w, t)
}

func (app *App) AddComment(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID").(int64)
	ticketID, _ := strconv.ParseInt(mux.Vars(r)["ticketId"], 10, 64)

	var c models.Comment
	if !decodeJSON(w, r, &c) {
		return
	}
	res, err := app.DB.Exec(`
		INSERT INTO comments (ticket_id, user_id, content, created_at)
		VALUES (?, ?, ?, CURRENT_TIMESTAMP)
	`, ticketID, userID, c.Content)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	c.ID, _ = res.LastInsertId()
	c.UserID = userID
	c.TicketID = ticketID
	c.CreatedAt = time.Now()
	respondJSON(w, c)
}

func (app *App) GetComments(w http.ResponseWriter, r *http.Request) {
	ticketID, _ := strconv.ParseInt(mux.Vars(r)["ticketId"], 10, 64)
	rows, err := app.DB.Query(`
		SELECT id, ticket_id, user_id, content, created_at FROM comments WHERE ticket_id = ? ORDER BY created_at ASC
	`, ticketID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()
	comments := []models.Comment{}
	for rows.Next() {
		var c models.Comment
		if err := rows.Scan(&c.ID, &c.TicketID, &c.UserID, &c.Content, &c.CreatedAt); err == nil {
			comments = append(comments, c)
		}
	}
	respondJSON(w, comments)
}