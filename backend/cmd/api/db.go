package main

import (
	"context"
	"crypto/tls"
	"log"

	"github.com/joho/godotenv"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

func initializeDBClient() (*mongo.Client, error) {

	err := godotenv.Load("../.env.local")
	if err != nil {
		log.Fatal("Error loading .env file")
	}
	// MongoPW := os.Getenv("MONGO_DB_PASSWORD")
	// fmt.Println("MongoPW: " + MongoPW)
	// Use the SetServerAPIOptions() method to set the version of the Stable API on the client
	serverAPI := options.ServerAPI(options.ServerAPIVersion1)
	opts := options.Client().ApplyURI("mongodb+srv://mrbaez427:9gTCGg6ECxcD49oA@go-minigames.090smis.mongodb.net/?appName=Go-Minigames").SetServerAPIOptions(serverAPI).SetTLSConfig(&tls.Config{})

	// Create a new client and connect to the server
	Client, err := mongo.Connect(context.TODO(), opts)
	if err != nil {
		panic(err)
	}
	// defer func() {
	// 	if err = Client.Disconnect(context.TODO()); err != nil {
	// 		panic(err)
	// 	}
	// }()
	return Client, nil
}
