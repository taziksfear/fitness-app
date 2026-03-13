package handlers

import (
	"net/http"
	"time"

	"fitapp/internal/models"

	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

type loginResponse struct {
	Token string      `json:"token"`
	User  models.User `json:"user"`
}

func (app *App) Login(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}

	var user models.User
	var hash string
	err := app.DB.QueryRow(`
		SELECT id, email, password_hash, name, gender, weight, height, activity_level, goal_weekly, unit, theme, role, prize_claimed_week
		FROM users WHERE email = ?
	`, req.Email).Scan(
		&user.ID, &user.Email, &hash, &user.Name, &user.Gender, &user.Weight, &user.Height,
		&user.ActivityLevel, &user.GoalWeekly, &user.Unit, &user.Theme, &user.Role, &user.PrizeClaimedWeek,
	)

	if err != nil || bcrypt.CompareHashAndPassword([]byte(hash), []byte(req.Password)) != nil {
		http.Error(w, "Неверный email или пароль", http.StatusUnauthorized)
		return
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"user_id": user.ID,
		"email":   user.Email,
		"role":    user.Role,
		"exp":     time.Now().Add(24 * time.Hour).Unix(),
	})
	tokenString, _ := token.SignedString(app.JWTSecret)

	user.PasswordHash = ""
	respondJSON(w, loginResponse{Token: tokenString, User: user})
}

func (app *App) Register(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Email         string  `json:"email"`
		Password      string  `json:"password"`
		Name          string  `json:"name"`
		Gender        string  `json:"gender"`
		Weight        float64 `json:"weight"`
		Height        float64 `json:"height"`
		ActivityLevel string  `json:"activityLevel"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}

	var exists bool
	err := app.DB.QueryRow("SELECT EXISTS(SELECT 1 FROM users WHERE email = ?)", req.Email).Scan(&exists)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	if exists {
		http.Error(w, "Email уже зарегистрирован", http.StatusBadRequest)
		return
	}

	hashed, _ := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	res, err := app.DB.Exec(`
		INSERT INTO users (email, password_hash, name, gender, weight, height, activity_level, goal_weekly, unit, theme, role)
		VALUES (?, ?, ?, ?, ?, ?, ?, 5, 'km', 'light', 'user')
	`, req.Email, string(hashed), req.Name, req.Gender, req.Weight, req.Height, req.ActivityLevel)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	id, _ := res.LastInsertId()
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"user_id": id,
		"email":   req.Email,
		"role":    "user",
		"exp":     time.Now().Add(24 * time.Hour).Unix(),
	})
	tokenString, _ := token.SignedString(app.JWTSecret)

	user := models.User{
		ID:            id,
		Email:         req.Email,
		Name:          req.Name,
		Gender:        req.Gender,
		Weight:        req.Weight,
		Height:        req.Height,
		ActivityLevel: req.ActivityLevel,
		GoalWeekly:    5,
		Unit:          "km",
		Theme:         "light",
		Role:          "user",
	}
	respondJSON(w, loginResponse{Token: tokenString, User: user})
}

func (app *App) ForgotPassword(w http.ResponseWriter, r *http.Request) {
	var req struct{ Email string }
	if !decodeJSON(w, r, &req) {
		return
	}
	var userID int64
	err := app.DB.QueryRow("SELECT id FROM users WHERE email = ?", req.Email).Scan(&userID)
	if err != nil {
		respondJSON(w, map[string]string{"message": "Если email зарегистрирован, ссылка для сброса отправлена"})
		return
	}
	token := generateRandomToken(32)
	expiresAt := time.Now().Add(1 * time.Hour)
	_, err = app.DB.Exec("INSERT INTO password_resets (user_id, token, expires_at) VALUES (?, ?, ?)", userID, token, expiresAt)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	respondJSON(w, map[string]string{"message": "Ссылка для сброса отправлена на email", "token": token})
}

func (app *App) ResetPassword(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Token       string `json:"token"`
		NewPassword string `json:"newPassword"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	var userID int64
	var expiresAt time.Time
	err := app.DB.QueryRow("SELECT user_id, expires_at FROM password_resets WHERE token = ? AND used = 0", req.Token).Scan(&userID, &expiresAt)
	if err != nil || expiresAt.Before(time.Now()) {
		http.Error(w, "Недействительный или просроченный токен", http.StatusBadRequest)
		return
	}
	hashed, _ := bcrypt.GenerateFromPassword([]byte(req.NewPassword), bcrypt.DefaultCost)
	_, err = app.DB.Exec("UPDATE users SET password_hash = ? WHERE id = ?", string(hashed), userID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	_, _ = app.DB.Exec("UPDATE password_resets SET used = 1 WHERE token = ?", req.Token)
	respondJSON(w, map[string]string{"message": "Пароль успешно изменён"})
}