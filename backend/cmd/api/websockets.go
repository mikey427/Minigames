package main

import (
	"encoding/json"
	"fmt"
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
		// fmt.Println("Received WS message from front end")
		var msgReceived IncMessage
		// fmt.Printf("Raw message: %s", msg)
		err = json.Unmarshal(msg, &msgReceived)
		if err != nil {
			fmt.Println("Error unmarshaling JSON:", err)
			return
		}
		MessageHandler(msgReceived)
		// fmt.Printf("%s\n", msg)

		// Write
		// currGameState := cc.WSHub.Rooms[msgReceived.GameId]
		// jsonData, err := json.Marshal(map[string]string{
		// 	"message": "Hello Client from Backend!",
		// })
		// if err != nil {
		// 	fmt.Println("Error marshaling JSON:", err)
		// 	return
		// }

		// err = ws.WriteMessage(websocket.TextMessage, jsonData)
		// if err != nil {
		// 	fmt.Println("Error sending message:", err)
		// 	return
		// }
	}
}

type IncMessage struct {
	MsgType     string `json:"msgType"`
	ColumnIndex string `json:"columnIndex"`
	GameId      string `json:"gameId"`
	PlayerNum   int    `json:"playerNum"`
}

func MessageHandler(msg IncMessage) {
	// fmt.Println("In messageHandler")
	// fmt.Printf("Column Index: %s", msg.ColumnIndex)
	switch msg.MsgType {
	case "make_move":
		fmt.Println("case before make move")
		makeMove(Hub, msg.GameId, msg.ColumnIndex, msg.PlayerNum)
	case "retrieve_state":
		fmt.Println("Game State received")
		fmt.Println(Hub.Rooms[msg.GameId].gameData)
		message := WSMessage{
			GameId:   msg.GameId,
			GameData: Hub.Rooms[msg.GameId].gameData,
		}
		Hub.Rooms[msg.GameId].SendMessage(msg.GameId, message)
	}
}

type WSHub struct {
	Rooms map[string]*Room
}

type Room struct {
	Player1  *websocket.Conn
	Player2  *websocket.Conn
	gameData Connect4State
}

func (hub *WSHub) createRoom(c echo.Context, gameId string) {
	Player1WS, err := InitializeWebsocketServer(c)
	if err != nil {
		c.Logger().Error(err)
		return
	}
	// fmt.Println(hub.Rooms)

	hub.Rooms[gameId] = &Room{
		Player1: Player1WS,
	}
	room, ok := Hub.Rooms[gameId]
	if !ok || room == nil {
		fmt.Println("create room error")
		return
	}
	// fmt.Println("Room created with Player1:", hub.Rooms[gameId].Player1)

	go handleConnection(Player1WS, c.Logger())
}

func (hub *WSHub) p1Reconnect(c echo.Context, gameId string) {
	Player1WS, err := InitializeWebsocketServer(c)
	if err != nil {
		c.Logger().Error(err)
		return
	}

	room, ok := hub.Rooms[gameId]
	if !ok || room == nil {
		fmt.Println("P1 Reconnection error: room with gameId not found")
		return
	}

	room.Player1 = Player1WS
	message := WSMessage{
		GameId:   gameId,
		GameData: room.gameData,
	}

	jsonData, err := json.Marshal(message)
	if err == nil {

		_ = Player1WS.WriteMessage(websocket.TextMessage, jsonData)
	}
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
	var room *Room
	if _, exists := hub.Rooms[gameId]; !exists {
		fmt.Println("in p2join, room not found")
		c.Logger().Error("Error finding existing room")
		return
	} else {
		room = hub.Rooms[gameId]
	}

	hub.Rooms[gameId].Player2 = Player2WS
	message := WSMessage{
		GameId:   gameId,
		GameData: room.gameData,
	}

	jsonData, err := json.Marshal(message)
	if err == nil {
		_ = Player2WS.WriteMessage(websocket.TextMessage, jsonData)
	}
	// Start handling connection in a goroutine
	go handleConnection(Player2WS, c.Logger())
}

func InitializeWSHub() *WSHub {
	return &WSHub{
		Rooms: make(map[string]*Room),
	}
}

type WSMessage struct {
	GameId   string `json:"gameId"`
	GameData any    `json:"gameData"`
}

func (room *Room) SendMessage(gameId string, message WSMessage) error {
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
