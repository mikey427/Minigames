package main

import (
	// "fmt"
	// "net/http"

	"github.com/labstack/echo/v4"
	"go.mongodb.org/mongo-driver/mongo"
)

type ExtendedEchoContext struct {
	echo.Context
	DBClient *mongo.Client
	WSHub    WSHub
}

func (c *ExtendedEchoContext) GetDBClient() *mongo.Client {
	return c.DBClient
}

func DBMiddleware(dbClient *mongo.Client, WSHub WSHub) echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c echo.Context) error {
			cc := &ExtendedEchoContext{
				Context:  c,
				DBClient: dbClient,
				WSHub:    WSHub,
			}
			return next(cc)
		}
	}
}
