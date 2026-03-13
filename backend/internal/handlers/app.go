package handlers
import (
	"database/sql"
)

type App struct {
	DB        *sql.DB
	JWTSecret []byte
}

func NewApp(db *sql.DB, secret []byte) *App {
	return &App{
		DB:        db,
		JWTSecret: secret,
	}
}