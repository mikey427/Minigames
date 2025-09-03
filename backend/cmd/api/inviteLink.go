package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
	"strconv"

	// "os"

	"github.com/golang-jwt/jwt/v5"
	"github.com/joho/godotenv"
	"github.com/labstack/echo/v4"
	"go.mongodb.org/mongo-driver/bson/primitive"
	// "github.com/gorilla/websocket"
	// "github.com/labstack/echo/v4/middleware"
)

// handler
func generateInviteLink(c echo.Context) error {
	// gameType := c.QueryParam("game")
	err := godotenv.Load("../.env.local")
	if err != nil {
		log.Fatal("Error loading .env file")
	}

	// cc := c.(*ExtendedEchoContext)
	// dbClient := cc.GetDBClient()
	jwtKey := os.Getenv("JWT_KEY")
	token := jwt.New(jwt.SigningMethodHS256)
	signedToken, err := token.SignedString([]byte(jwtKey))
	if err != nil {
		log.Fatal("Error signing token: " + err.Error())
	}

	// coll := dbClient.Database("Minigames").Collection("Game Instances")

	// result, err := coll.InsertOne(
	// 	context.TODO(),
	// 	bson.D{

	// 		{Key: "shareCode", Value: signedToken},
	// 		{Key: "gameType", Value: gameType},
	// 	},
	// )
	// if err != nil {
	// 	fmt.Println("Error inserting into DB")
	// }

	// fmt.Println(result)

	return c.String(http.StatusOK, signedToken)
}

func createGameRoom(c echo.Context) error {
	gameId := c.QueryParam("id")
	cc := c.(*ExtendedEchoContext)
	cc.WSHub.createRoom(c, gameId)
	return nil
}

type ObjectID []uint8
type GameInfo struct {
	ID        primitive.ObjectID `bson:"_id"`
	ShareCode string             `bson:"shareCode"`
	GameType  string             `bson:"gameType"`
}

// func joinInviteLink(c echo.Context) error {
// 	gameCode := c.QueryParam("id")
// 	playerNumStr := c.QueryParam("player")
// 	playerNum, err := strconv.Atoi(playerNumStr)
// 	if err != nil {
// 		fmt.Println("Error converting string to integer:", err)
// 		return err
// 	}
// 	fmt.Println("gameCode: " + gameCode)
// 	fmt.Println("player: " + strconv.Itoa(playerNum))
// 	cc := c.(*ExtendedEchoContext)
// 	// dbClient := cc.GetDBClient()
// 	// coll := dbClient.Database("Minigames").Collection("Game Instances")
// 	// filter := bson.D{{Key: "shareCode", Value: gameCode}}
// 	// var result GameInfo
// 	// err := coll.FindOne(context.TODO(), filter).Decode(&result)
// 	// if err != nil {
// 	// 	if err == mongo.ErrNoDocuments {
// 	// 		fmt.Println("No document found with that shareCode")
// 	// 		return c.JSON(http.StatusNotFound, map[string]string{"error": "Game not found"})
// 	// 	}
// 	// 	fmt.Printf("Unexpected error during FindOne: %v\n", err)
// 	// 	return c.JSON(http.StatusInternalServerError, map[string]string{"error": "Internal server error"})
// 	// }

// 	// fmt.Printf("%+v\n", result)
// 	// fmt.Println("initializing")
// 	// if playerNum == "1" {
// 	// 	cc.WSHub.createRoom(c, gameCode)
// 	// } else if playerNum == "2" {
// 	// 	cc.WSHub.p2JoinRoom(c, gameCode)
// 	// } else {
// 	// 	fmt.Println("Error initializing websocket connection")
// 	// 	return c.String(http.StatusBadRequest, "Error initializing websocket connection")
// 	// }
// 	var roomCreated bool
// 	value, ok := cc.WSHub.Rooms[gameCode]
// 	if ok {
// 		roomCreated = true
// 	} else {
// 		roomCreated = false
// 	}
// 	fmt.Println(value)
// 	var gameState Connect4State
// 	if !roomCreated && playerNum == 1 {
// 		createGameRoom(c)
// 		gameState = InitializeConnect4GameState(gameCode)
// 	} else if roomCreated && playerNum == 2 {
// 		cc.WSHub.p2JoinRoom(c, gameCode)
// 		existingGameState := cc.WSHub.Rooms[gameCode].gameData
// 		gameState = existingGameState
// 	} else if roomCreated && playerNum == 1 {
// 		cc.WSHub.p1Reconnect(c, gameCode)
// 		return nil
// 	} else {
// 		fmt.Println("Room not found, failed to join.")
// 	}

// 	// if playerNum == 1 {
// 	// 	createGameRoom(c)
// 	// 	gameState = InitializeConnect4GameState(gameCode)

// 	// } else if playerNum == 2 {
// 	// 	cc.WSHub.p2JoinRoom(c, gameCode)
// 	// 	existingGameState := cc.WSHub.Rooms[gameCode].gameData
// 	// 	gameState = existingGameState
// 	// } else {
// 	// 	fmt.Println("Error initializing websocket connection")
// 	// 	return c.String(http.StatusBadRequest, "Error initializing websocket connection")
// 	// }
// 	message := WSMessage{
// 		GameId:   gameCode,
// 		GameData: gameState,
// 	}
// 	err = cc.WSHub.Rooms[gameCode].SendMessage(gameCode, message)
// 	if err != nil {
// 		c.Logger().Error(err)
// 	}

// 	return nil

// }

func joinInviteLink(c echo.Context) error {
	gameCode := c.QueryParam("id")
	playerNum, err := strconv.Atoi(c.QueryParam("player"))
	if err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "Invalid player number"})
	}

	cc, ok := c.(*ExtendedEchoContext)
	if !ok {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": "Invalid context type"})
	}

	room, roomExists := cc.WSHub.Rooms[gameCode]
	var gameState Connect4State
	var sendMessage bool
	switch {
	case !roomExists && playerNum == 1:
		createGameRoom(c)
		gameState = InitializeConnect4GameState(gameCode)
		if createdRoom, ok := cc.WSHub.Rooms[gameCode]; ok {
			createdRoom.gameData = gameState
		}
		sendMessage = true
	case roomExists && playerNum == 2:
		fmt.Println("room exists, trying to create")
		cc.WSHub.p2JoinRoom(c, gameCode)
		gameState = room.gameData
		sendMessage = true
	case roomExists && playerNum == 1:
		// fmt.Println("p1Reconnect")
		cc.WSHub.p1Reconnect(c, gameCode)
		return nil
	default:
		return c.String(http.StatusBadRequest, "Room not found or invalid player")
	}
	fmt.Println(gameState.CurrentTurn)
	if room, ok := cc.WSHub.Rooms[gameCode]; ok {
		if sendMessage {
			msg := WSMessage{
				GameId:   gameCode,
				GameData: gameState,
			}
			if err := room.SendMessage(gameCode, msg); err != nil {
				c.Logger().Error(err)
			}
		}

	}

	return nil
}
