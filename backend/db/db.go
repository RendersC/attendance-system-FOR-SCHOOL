package db

import (
	"database/sql"
	"log"
	"os"

	_ "modernc.org/sqlite"
)

var DB *sql.DB

func Init() {
	dbPath := os.Getenv("DB_PATH")
	if dbPath == "" {
		dbPath = "./attendance.db"
	}

	var err error
	DB, err = sql.Open("sqlite", dbPath)
	if err != nil {
		log.Fatal(err)
	}

	_, err = DB.Exec(`
		CREATE TABLE IF NOT EXISTS lessons (
			id          TEXT PRIMARY KEY,
			name        TEXT NOT NULL,
			teacher     TEXT NOT NULL,
			secret      TEXT NOT NULL,
			created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
			is_active   INTEGER DEFAULT 1
		);

		CREATE TABLE IF NOT EXISTS attendance (
			id                  INTEGER PRIMARY KEY AUTOINCREMENT,
			lesson_id           TEXT NOT NULL,
			student_name        TEXT NOT NULL,
			device_fingerprint  TEXT NOT NULL,
			marked_at           DATETIME DEFAULT CURRENT_TIMESTAMP,
			UNIQUE(lesson_id, device_fingerprint)
		);
	`)
	if err != nil {
		log.Fatal(err)
	}
}
