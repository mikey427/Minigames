package main

import (
	// "fmt"
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"

	"github.com/joho/godotenv"
	// "github.com/mikey427/Go-Minigames/cmd/api"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

// CompileDaemon -directory=Documents/Minigames/backend/

func main() {
	// fmt.Println(os.Environ())
	// fmt.Println("TEST")
	r := gin.Default()
	r.GET("/ping", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"message": "pong",
		})
	})
	go func() {
		r.Run()
	}()

	err := godotenv.Load("../.env.local")
	if err != nil {
		log.Fatal("Error loading .env file")
	}
	MongoPW := os.Getenv("MONGO_DB_PASSWORD")
	fmt.Println("Mongo PW: " + MongoPW)

	// Use the SetServerAPIOptions() method to set the version of the Stable API on the client
	serverAPI := options.ServerAPI(options.ServerAPIVersion1)
	// opts := options.Client().ApplyURI("mongodb+srv://atlas-sample-dataset-load-67e320af04ae7a42fcd20e09:" + MongoPW + "@go-minigames.090smis.mongodb.net/?appName=Go-Minigames").SetServerAPIOptions(serverAPI)
	opts := options.Client().ApplyURI("mongodb+srv://mrbaez427:" + MongoPW + "@go-minigames.090smis.mongodb.net/?appName=Go-Minigames").SetServerAPIOptions(serverAPI)
	// Create a new client and connect to the server
	client, err := mongo.Connect(context.TODO(), opts)
	if err != nil {
		panic(err)
	}
	defer func() {
		if err = client.Disconnect(context.TODO()); err != nil {
			panic(err)
		}
	}()
	// Send a ping to confirm a successful connection
	if err := client.Database("admin").RunCommand(context.TODO(), bson.D{{Key: "ping", Value: 1}}).Err(); err != nil {
		panic(err)
	}
	fmt.Println("Pinged your deployment. You successfully connected to MongoDB!")

	// Create a channel to listen for OS signals
    quit := make(chan os.Signal, 1)
    
    // Listen for specific signals
    signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
    
    // Block until a signal is received
    <-quit

}
