package main

import (
	"fmt"
	"strconv"
)

func makeMove(Hub *WSHub, gameId string, colIndex string, playerNum int) {
	// fmt.Println(gameId)
	// fmt.Println("Hub:")
	// fmt.Println(Hub)
	// fmt.Println(Hub.Rooms)

	room, ok := Hub.Rooms[gameId]
	if !ok || room == nil {
		fmt.Println("makeMove error: room with gameId  not found")
		return
	}

	intColIndex, err := strconv.Atoi(colIndex)
	if err != nil {
		fmt.Println("Error converting string to integer:", err)
		return
	}

	// if !exists {
	// 	fmt.Println("Game not found")
	// }
	var firstEmptyIdx int
	emptyIdxFound := false

	col := Hub.Rooms[gameId].gameData.Board[intColIndex]

	for index, value := range col {
		if value == 0 {
			firstEmptyIdx = index
			emptyIdxFound = true
		} else if !emptyIdxFound && index == 0 {
			fmt.Println("Column full, returning")
			return
		}
	}

	if !emptyIdxFound {
		fmt.Println("Column full, returning")
		return
	}
	if playerNum == room.gameData.CurrentTurn {
		room.gameData.Board[intColIndex][firstEmptyIdx] = playerNum
		if playerNum == 1 {
			room.gameData.CurrentTurn = 2
		} else {
			room.gameData.CurrentTurn = 1
		}

		message := WSMessage{
			GameId:   gameId,
			GameData: Hub.Rooms[gameId].gameData,
		}

		room.SendMessage(gameId, message)
	}

}

type Connect4State struct {
	GameCode    string    `json:"gameCode"`
	NumTurns    int       `json:"numTurns"`
	CurrentTurn int       `json:"currentTurn"`
	Board       [7][6]int `json:"board"`
	TurnHistory []int     `json:"turnHistory"`
}

func InitializeConnect4GameState(gameCode string) Connect4State {
	initialGameState := Connect4State{
		GameCode:    gameCode,
		NumTurns:    0,
		CurrentTurn: 1,
		TurnHistory: make([]int, 0),
		Board: [7][6]int{
			{0, 0, 0, 0, 0, 0},
			{0, 0, 0, 0, 0, 0},
			{0, 0, 0, 0, 0, 0},
			{0, 0, 0, 0, 0, 0},
			{0, 0, 0, 0, 0, 0},
			{0, 0, 0, 0, 0, 0},
			{0, 0, 0, 0, 0, 0},
		},
	}
	// fmt.Println(initialGameState)
	return initialGameState
}
