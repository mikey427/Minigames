package main

import (
	"github.com/labstack/echo/v4"
	"github.com/labstack/echo/v4/middleware"
	"go.mongodb.org/mongo-driver/mongo"
)

func InitializeRoutes(dbClient *mongo.Client, Hub WSHub) {
	e := echo.New()
	e.Use(DBMiddleware(dbClient, Hub))
	e.Use(middleware.CORSWithConfig(middleware.CORSConfig{
		AllowOrigins: []string{"http://localhost:5173"},
		AllowHeaders: []string{echo.HeaderOrigin, echo.HeaderContentType, echo.HeaderAccept},
	}))
	e.GET("/api/generate-invite-link", generateInviteLink)
	e.GET("/api/join", joinInviteLink)
	e.Logger.Fatal(e.Start(":8080"))

}
