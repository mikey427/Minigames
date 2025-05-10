package main

import "fmt"

func makeMove(WSHub WSHub, gameId string, colIndex string, playerNum int) {
	currGameData, exists := WSHub.Rooms[gameId].gameData
	if !exists {
		fmt.Println("Game not found")
	}
	chosenCol := currGameData.board[colIndex]
	for _, boardPos := range chosenCol {
		fmt.Println(boardPos)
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
	return initialGameState
}
