package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"

	"github.com/gorilla/websocket"
	"github.com/labstack/echo/v4"
)

var (
	upgrader = websocket.Upgrader{
		ReadBufferSize:  1024,
		WriteBufferSize: 1024,
		CheckOrigin: func(r *http.Request) bool {
			origin := r.Header.Get("Origin")
			return origin == "http://localhost:5173"
		},
	}
)

func InitializeWebsocketServer(c echo.Context) (*websocket.Conn, error) {
	ws, err := upgrader.Upgrade(c.Response(), c.Request(), nil)
	if err != nil {
		c.Logger().Error(err)
	}
	return ws, err
	// fmt.Println("Creating websocket instance")
	// defer ws.Close()
	// return ws, err

	// for {
	// 	// Write
	// 	err := ws.WriteMessage(websocket.TextMessage, []byte("Hello, Client!"))
	// 	if err != nil {
	// 		c.Logger().Error(err)
	// 	}

	// 	// Read
	// 	_, msg, err := ws.ReadMessage()
	// 	if err != nil {
	// 		c.Logger().Error(err)
	// 	}
	// 	fmt.Printf("%s\n", msg)
	// }
}

func handleConnection(ws *websocket.Conn, logger echo.Logger) {
	defer ws.Close()

	for {
		// Read
		_, msg, err := ws.ReadMessage()
		if err != nil {
			logger.Error(err)
			break // Exit the loop on error
		}
		var msgReceived IncMessage
		err = json.Unmarshal(msg, &msgReceived)
		if err != nil {
			log.Println("Error unmarshaling JSON:", err)
			return
		}
		MessageHandler(msgReceived)
		fmt.Printf("%s\n", msg)

		// Write
		jsonData, err := json.Marshal(map[string]string{
			"message": "Hello Client from Backend!",
		})
		if err != nil {
			log.Println("Error marshaling JSON:", err)
			return
		}

		err = ws.WriteMessage(websocket.TextMessage, jsonData)
		if err != nil {
			log.Println("Error sending message:", err)
			return
		}
	}
}

type IncMessage struct {
	MsgType     string `json:"msgType"`
	ColumnIndex string `json:"columnIndex"`
	GameId      string `json:"gameId"`
	PlayerNum   int    `json:"playerNum"`
}

func MessageHandler(msg IncMessage) {
	switch msg.MsgType {
	case "make_move":
		makeMove(Hub, msg.GameId, msg.ColumnIndex, msg.PlayerNum)
	}
}

type WSHub struct {
	Rooms map[string]*Room
}

type Room struct {
	Player1  *websocket.Conn
	Player2  *websocket.Conn
	gameData interface{}
}

func (hub *WSHub) createRoom(c echo.Context, gameId string) {
	Player1WS, err := InitializeWebsocketServer(c)
	if err != nil {
		c.Logger().Error(err)
		return
	}

	if hub.Rooms == nil {
		hub.Rooms = make(map[string]*Room)
	}

	hub.Rooms[gameId] = &Room{
		Player1: Player1WS,
	}

	// Start handling connection in a goroutine
	go handleConnection(Player1WS, c.Logger())
}

func (hub *WSHub) p2JoinRoom(c echo.Context, gameId string) {
	Player2WS, err := InitializeWebsocketServer(c)
	if err != nil {
		c.Logger().Error(err)
		return
	}

	// if hub.Rooms == nil {
	// 	hub.Rooms = make(map[string]*Room)
	// }

	if _, exists := hub.Rooms[gameId]; !exists {
		c.Logger().Error("Error finding existing room")
		return
	}

	hub.Rooms[gameId].Player2 = Player2WS

	// Start handling connection in a goroutine
	go handleConnection(Player2WS, c.Logger())
}

func InitializeWSHub() *WSHub {
	WSHub := WSHub{}
	return &WSHub
}

type WSMessage struct {
	GameId   string `json:"gameId"`
	GameData any    `json:"gameData"`
}

func (room *Room) SendMessage(c echo.Context, gameId string, message WSMessage) error {
	jsonData, err := json.Marshal(message)
	if err != nil {
		return err
	}
	if room.Player1 != nil {
		err = room.Player1.WriteMessage(websocket.TextMessage, jsonData)
		if err != nil {
			return err
		}
	}
	if room.Player2 != nil {
		err = room.Player2.WriteMessage(websocket.TextMessage, jsonData)
		if err != nil {
			return err
		}
	}

	return nil
}
