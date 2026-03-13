package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"

	"fitapp/internal/database"
	"fitapp/internal/handlers"
	"fitapp/internal/middleware"

	"github.com/gorilla/mux"
)

type spaHandler struct {
	staticPath string
	indexPath  string
}

func (h spaHandler) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	path := filepath.Join(h.staticPath, r.URL.Path)

	stat, err := os.Stat(path)
	if os.IsNotExist(err) || stat.IsDir() {
		http.ServeFile(w, r, filepath.Join(h.staticPath, h.indexPath))
		return
	}

	http.ServeFile(w, r, path)
}

func main() {
	db := database.InitDB("data/fitapp.db")
	defer db.Close()

	jwtSecret := []byte("your-secret-key-change-in-production")
	
	app := handlers.NewApp(db, jwtSecret)
	mw := middleware.NewMiddleware(db, jwtSecret)

	r := mux.NewRouter()
	api := r.PathPrefix("/api").Subrouter()

	api.Use(mw.Cors)

	api.HandleFunc("/login", app.Login).Methods("POST")
	api.HandleFunc("/register", app.Register).Methods("POST")
	api.HandleFunc("/forgot-password", app.ForgotPassword).Methods("POST")
	api.HandleFunc("/reset-password", app.ResetPassword).Methods("POST")
	api.HandleFunc("/quote", app.GetQuote).Methods("GET")

	apiAuth := api.PathPrefix("/").Subrouter()
	apiAuth.Use(mw.Auth)

	apiAuth.HandleFunc("/user", app.GetCurrentUser).Methods("GET")
	apiAuth.HandleFunc("/user", app.UpdateUser).Methods("PUT")

	apiAuth.HandleFunc("/categories", app.ListCategories).Methods("GET")
	apiAuth.HandleFunc("/categories", app.CreateCategory).Methods("POST")
	apiAuth.HandleFunc("/categories/{id}", app.UpdateCategory).Methods("PUT")
	apiAuth.HandleFunc("/categories/{id}", app.DeleteCategory).Methods("DELETE")

	apiAuth.HandleFunc("/workouts", app.ListWorkouts).Methods("GET")
	apiAuth.HandleFunc("/workouts", app.CreateWorkout).Methods("POST")
	apiAuth.HandleFunc("/workouts/{id}", app.UpdateWorkout).Methods("PUT")
	apiAuth.HandleFunc("/workouts/{id}", app.DeleteWorkout).Methods("DELETE")

	apiAuth.HandleFunc("/tickets", app.CreateTicket).Methods("POST")
	apiAuth.HandleFunc("/tickets", app.ListTickets).Methods("GET")
	apiAuth.HandleFunc("/tickets/{id}", app.GetTicket).Methods("GET")
	apiAuth.HandleFunc("/tickets/{id}", app.UpdateTicket).Methods("PUT")
	apiAuth.HandleFunc("/tickets/{ticketId}/comments", app.AddComment).Methods("POST")
	apiAuth.HandleFunc("/tickets/{ticketId}/comments", app.GetComments).Methods("GET")

	apiAuth.HandleFunc("/schedule/current", app.GetCurrentSchedule).Methods("GET")
	apiAuth.HandleFunc("/schedule/ical", app.GetScheduleICal).Methods("GET")
	apiAuth.HandleFunc("/prize/status", app.GetPrizeStatus).Methods("GET")
	apiAuth.HandleFunc("/prize/claim", app.ClaimPrize).Methods("POST")

	apiAuth.HandleFunc("/admin/tickets", mw.Admin(http.HandlerFunc(app.ListTickets))).Methods("GET")

	spa := spaHandler{
		staticPath: "../frontend/dist",
		indexPath:  "index.html",
	}
	r.PathPrefix("/").Handler(spa)

	fmt.Println("Сервер запущен http://localhost:8080")
	log.Fatal(http.ListenAndServe(":8080", r))
}