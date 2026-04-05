package main

import (
	"attendance/db"
	"attendance/handlers"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	db.Init()

	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowOrigins: []string{"*"},
		AllowMethods: []string{"GET", "POST", "PUT", "DELETE"},
		AllowHeaders: []string{"Content-Type", "X-Teacher-Password"},
	}))

	api := r.Group("/api")
	{
		api.POST("/auth/login", handlers.Login)

		// Student routes (no auth)
		api.GET("/lessons/:id", handlers.GetLesson)
		api.GET("/lessons/:id/qr", handlers.GetQRImage)
		api.GET("/lessons/:id/token", handlers.GetQRToken)
		api.GET("/lessons/:id/attendance", handlers.GetAttendance)
		api.POST("/lessons/:id/attend", handlers.MarkAttendance)

		// Teacher routes (auth required)
		teacher := api.Group("/", handlers.TeacherAuth())
		{
			teacher.POST("/lessons", handlers.CreateLesson)
			teacher.PUT("/lessons/:id/toggle", handlers.ToggleLesson)
		}
	}

	r.GET("/ws/:id", handlers.WsHandler)

	r.Run(":8080")
}
