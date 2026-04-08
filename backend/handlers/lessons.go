package handlers

import (
	"attendance/db"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	qrcode "github.com/skip2/go-qrcode"
)

type CreateLessonRequest struct {
	Name    string `json:"name" binding:"required"`
	Teacher string `json:"teacher" binding:"required"`
}

func CreateLesson(c *gin.Context) {
	var req CreateLessonRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	id := uuid.New().String()[:8]
	secret := uuid.New().String()

	_, err := db.DB.Exec(
		`INSERT INTO lessons (id, name, teacher, secret) VALUES (?, ?, ?, ?)`,
		id, req.Name, req.Teacher, secret,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create lesson"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"id": id})
}

func GetLesson(c *gin.Context) {
	id := c.Param("id")

	var name, teacher string
	var isActive int
	var createdAt string

	err := db.DB.QueryRow(
		`SELECT name, teacher, is_active, created_at FROM lessons WHERE id = ?`, id,
	).Scan(&name, &teacher, &isActive, &createdAt)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "lesson not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"id":         id,
		"name":       name,
		"teacher":    teacher,
		"is_active":  isActive == 1,
		"created_at": createdAt,
	})
}

func GetQRToken(c *gin.Context) {
	id := c.Param("id")

	var secret string
	var isActive int
	err := db.DB.QueryRow(`SELECT secret, is_active FROM lessons WHERE id = ?`, id).Scan(&secret, &isActive)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "lesson not found"})
		return
	}
	if isActive == 0 {
		c.JSON(http.StatusForbidden, gin.H{"error": "lesson is closed"})
		return
	}

	token := generateToken(secret)
	expiresIn := 30 - (time.Now().Unix() % 30)

	c.JSON(http.StatusOK, gin.H{
		"token":      token,
		"expires_in": expiresIn,
	})
}

func GetQRImage(c *gin.Context) {
	id := c.Param("id")

	var secret string
	var isActive int
	err := db.DB.QueryRow(`SELECT secret, is_active FROM lessons WHERE id = ?`, id).Scan(&secret, &isActive)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "lesson not found"})
		return
	}
	if isActive == 0 {
		c.JSON(http.StatusForbidden, gin.H{"error": "lesson is closed"})
		return
	}

	token := generateToken(secret)

	host := c.Request.Host
	scheme := "http"
	if c.Request.TLS != nil {
		scheme = "https"
	}
	url := fmt.Sprintf("%s://%s/attend/%s/%s", scheme, host, id, token)

	png, err := qrcode.Encode(url, qrcode.Medium, 256)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to generate QR"})
		return
	}

	c.Data(http.StatusOK, "image/png", png)
}

func ToggleLesson(c *gin.Context) {
	id := c.Param("id")

	var isActive int
	err := db.DB.QueryRow(`SELECT is_active FROM lessons WHERE id = ?`, id).Scan(&isActive)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "lesson not found"})
		return
	}

	newActive := 0
	if isActive == 0 {
		newActive = 1
	}

	db.DB.Exec(`UPDATE lessons SET is_active = ? WHERE id = ?`, newActive, id)
	c.JSON(http.StatusOK, gin.H{"is_active": newActive == 1})
}

// generateToken — TOTP-like: HMAC-SHA256(secret, window) where window = unix/30
func generateToken(secret string) string {
	window := time.Now().Unix() / 30
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(fmt.Sprintf("%d", window)))
	return hex.EncodeToString(mac.Sum(nil))[:12]
}

// ValidateToken checks current and previous window (tolerance)
func ValidateToken(secret, token string) bool {
	now := time.Now().Unix() / 30
	for _, w := range []int64{now, now - 1} {
		mac := hmac.New(sha256.New, []byte(secret))
		mac.Write([]byte(fmt.Sprintf("%d", w)))
		expected := hex.EncodeToString(mac.Sum(nil))[:12]
		if hmac.Equal([]byte(expected), []byte(token)) {
			return true
		}
	}
	return false
}
