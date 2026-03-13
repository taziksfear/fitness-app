package models

import "time"

type User struct {
	ID               int64   `json:"id"`
	Email            string  `json:"email"`
	PasswordHash     string  `json:"-"`
	Name             string  `json:"name"`
	Gender           string  `json:"gender"`
	Weight           float64 `json:"weight"`
	Height           float64 `json:"height"`
	ActivityLevel    string  `json:"activityLevel"`
	GoalWeekly       int     `json:"goalWeekly"`
	Unit             string  `json:"unit"`
	Theme            string  `json:"theme"`
	Role             string  `json:"role"`
	PrizeClaimedWeek int     `json:"prizeClaimedWeek"`
}

type Category struct {
	ID    int64  `json:"id"`
	Name  string `json:"name"`
	Icon  string `json:"icon"`
	Color string `json:"color"`
}

type Workout struct {
	ID       int64   `json:"id"`
	Category int64   `json:"catId"`
	Date     string  `json:"date"`
	Duration int     `json:"duration"`
	Calories int     `json:"calories"`
	Notes    string  `json:"notes"`
}

type Ticket struct {
	ID          int64     `json:"id"`
	Title       string    `json:"title"`
	Description string    `json:"description"`
	Category    string    `json:"category"`
	Priority    string    `json:"priority"`
	Status      string    `json:"status"`
	CreatedBy   int64     `json:"createdBy"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
}

type Comment struct {
	ID        int64     `json:"id"`
	TicketID  int64     `json:"ticketId"`
	UserID    int64     `json:"userId"`
	Content   string    `json:"content"`
	CreatedAt time.Time `json:"createdAt"`
}

type WeeklySchedule struct {
	ID           int64     `json:"id"`
	UserID       int64     `json:"userId"`
	WeekStart    time.Time `json:"weekStart"`
	ScheduleText string    `json:"scheduleText"`
	GeneratedAt  time.Time `json:"generatedAt"`
}

type PasswordReset struct {
	ID        int64     `json:"id"`
	UserID    int64     `json:"userId"`
	Token     string    `json:"token"`
	ExpiresAt time.Time `json:"expiresAt"`
	Used      bool      `json:"used"`
}