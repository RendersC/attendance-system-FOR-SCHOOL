package handlers

import (
	"net/http"
	"os"

	"github.com/gin-gonic/gin"
)

func getTeacherPassword() string {
	p := os.Getenv("TEACHER_PASSWORD")
	if p == "" {
		return "admin"
	}
	return p
}

func Login(c *gin.Context) {
	var req struct {
		Password string `json:"password" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "введите пароль"})
		return
	}
	if req.Password != getTeacherPassword() {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "неверный пароль"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func TeacherAuth() gin.HandlerFunc {
	return func(c *gin.Context) {
		provided := c.GetHeader("X-Teacher-Password")
		if provided != getTeacherPassword() {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "требуется авторизация учителя"})
			c.Abort()
			return
		}
		c.Next()
	}
}
