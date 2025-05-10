package main

import (
	// "fmt"

	"os"
	"os/signal"
	"syscall"
	// "github.com/mikey427/Go-Minigames/cmd/api"
)

// CompileDaemon -directory=Documents/Minigames/backend/

var Hub *WSHub

func main() {
	// fmt.Println(os.Environ())
	// fmt.Println("TEST")
	go func() {
		dbClient, err := initializeDBClient()
		if err != nil {
			panic(err)
		}
		// Hub = InitializeWSHub()
		Hub := InitializeWSHub()
		InitializeRoutes(dbClient, *Hub)

	}()

	// Create a channel to listen for OS signals
	quit := make(chan os.Signal, 1)

	// Listen for specific signals
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)

	// Block until a signal is received
	<-quit

}
