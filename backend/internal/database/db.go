package database

import (
	"database/sql"
	"log"
	"os"

	"golang.org/x/crypto/bcrypt"
	_ "modernc.org/sqlite"
)

// InitDB создает папку, открывает базу, создает таблицы и заполняет их базовыми данными
func InitDB(dbPath string) *sql.DB {
	// Создаем папку data, если её нет
	if _, err := os.Stat("data"); os.IsNotExist(err) {
		_ = os.Mkdir("data", 0755)
	}

	db, err := sql.Open("sqlite", dbPath)
	if err != nil {
		log.Fatal("Ошибка открытия БД:", err)
	}

	createTables := `
	CREATE TABLE IF NOT EXISTS users (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		email TEXT UNIQUE,
		password_hash TEXT,
		name TEXT,
		gender TEXT,
		weight REAL,
		height REAL,
		activity_level TEXT,
		goal_weekly INTEGER DEFAULT 5,
		unit TEXT DEFAULT 'km',
		theme TEXT DEFAULT 'light',
		role TEXT DEFAULT 'user',
		prize_claimed_week INTEGER DEFAULT 0
	);
	CREATE TABLE IF NOT EXISTS categories (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT,
		icon TEXT,
		color TEXT
	);
	CREATE TABLE IF NOT EXISTS workouts (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		cat_id INTEGER,
		date TEXT,
		duration INTEGER,
		calories INTEGER,
		notes TEXT,
		FOREIGN KEY(cat_id) REFERENCES categories(id)
	);
	CREATE TABLE IF NOT EXISTS tickets (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		title TEXT,
		description TEXT,
		category TEXT,
		priority TEXT,
		status TEXT DEFAULT 'open',
		created_by INTEGER,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		FOREIGN KEY(created_by) REFERENCES users(id)
	);
	CREATE TABLE IF NOT EXISTS comments (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		ticket_id INTEGER,
		user_id INTEGER,
		content TEXT,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		FOREIGN KEY(ticket_id) REFERENCES tickets(id),
		FOREIGN KEY(user_id) REFERENCES users(id)
	);
	CREATE TABLE IF NOT EXISTS password_resets (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		user_id INTEGER,
		token TEXT UNIQUE,
		expires_at DATETIME,
		used BOOLEAN DEFAULT 0,
		FOREIGN KEY(user_id) REFERENCES users(id)
	);
	CREATE TABLE IF NOT EXISTS weekly_schedules (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		user_id INTEGER,
		week_start DATE,
		schedule_text TEXT,
		generated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		FOREIGN KEY(user_id) REFERENCES users(id),
		UNIQUE(user_id, week_start)
	);
	`
	if _, err := db.Exec(createTables); err != nil {
		log.Fatal("Ошибка создания таблиц:", err)
	}

	// Заполнение тестовыми данными, если таблицы пусты
	var count int
	db.QueryRow("SELECT COUNT(*) FROM users").Scan(&count)
	if count == 0 {
		hashed, _ := bcrypt.GenerateFromPassword([]byte("admin123"), bcrypt.DefaultCost)
		_, _ = db.Exec(`
			INSERT INTO users (email, password_hash, name, role, gender, weight, height, activity_level, goal_weekly, unit, theme)
			VALUES (?, ?, ?, 'admin', 'male', 75, 180, 'medium', 5, 'km', 'light')
		`, "admin@fitapp.com", string(hashed), "Admin")

		hashed2, _ := bcrypt.GenerateFromPassword([]byte("user123"), bcrypt.DefaultCost)
		_, _ = db.Exec(`
			INSERT INTO users (email, password_hash, name, role, gender, weight, height, activity_level, goal_weekly, unit, theme)
			VALUES (?, ?, ?, 'user', 'female', 65, 165, 'high', 4, 'km', 'dark')
		`, "user@fitapp.com", string(hashed2), "Анна")
	}

	db.QueryRow("SELECT COUNT(*) FROM categories").Scan(&count)
	if count == 0 {
		_, _ = db.Exec(`
			INSERT INTO categories (name, icon, color) VALUES
			('Бег', '🏃', '#FF3B30'),
			('Силовая', '💪', '#4CD964'),
			('Йога', '🧘', '#5AC8FA'),
			('Велосипед', '🚴', '#FF9500')
		`)
	}

	return db
}