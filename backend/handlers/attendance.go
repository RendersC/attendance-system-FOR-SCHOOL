package handlers

import (
	"attendance/db"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
)

type AttendRequest struct {
	StudentName string `json:"student_name" binding:"required"`
	Fingerprint string `json:"fingerprint" binding:"required"`
	Token       string `json:"token" binding:"required"`
}

func MarkAttendance(c *gin.Context) {
	lessonID := c.Param("id")

	var req AttendRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	req.StudentName = strings.TrimSpace(req.StudentName)
	if len(req.StudentName) < 2 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "введите имя (минимум 2 символа)"})
		return
	}

	var secret string
	var isActive int
	err := db.DB.QueryRow(
		`SELECT secret, is_active FROM lessons WHERE id = ?`, lessonID,
	).Scan(&secret, &isActive)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "урок не найден"})
		return
	}
	if isActive == 0 {
		c.JSON(http.StatusForbidden, gin.H{"error": "урок завершён"})
		return
	}

	if !ValidateToken(secret, req.Token) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "QR-код устарел, попросите учителя обновить"})
		return
	}

	_, err = db.DB.Exec(
		`INSERT INTO attendance (lesson_id, student_name, device_fingerprint) VALUES (?, ?, ?)`,
		lessonID, req.StudentName, req.Fingerprint,
	)
	if err != nil {
		if strings.Contains(err.Error(), "UNIQUE constraint failed") {
			c.JSON(http.StatusConflict, gin.H{"error": "с этого устройства уже отмечались"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "ошибка сервера"})
		return
	}

	BroadcastAttendance(lessonID, req.StudentName)

	c.JSON(http.StatusOK, gin.H{"message": "Отмечено успешно!"})
}

func GetAttendance(c *gin.Context) {
	lessonID := c.Param("id")

	rows, err := db.DB.Query(
		`SELECT student_name, marked_at FROM attendance WHERE lesson_id = ? ORDER BY marked_at ASC`,
		lessonID,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "ошибка запроса"})
		return
	}
	defer rows.Close()

	type Student struct {
		Name     string `json:"name"`
		MarkedAt string `json:"marked_at"`
	}

	students := []Student{}
	for rows.Next() {
		var s Student
		rows.Scan(&s.Name, &s.MarkedAt)
		students = append(students, s)
	}

	c.JSON(http.StatusOK, gin.H{"students": students, "count": len(students)})
}
