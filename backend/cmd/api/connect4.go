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
		winnerFound := checkForWin(Hub, gameId)
		if winnerFound != 0 {
			room.gameData.WinFound = true
			room.gameData.WinningPlayer = winnerFound
		}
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
	} else {
		return
	}

}

type Connect4State struct {
	GameCode      string    `json:"gameCode"`
	NumTurns      int       `json:"numTurns"`
	CurrentTurn   int       `json:"currentTurn"`
	Board         [7][6]int `json:"board"`
	TurnHistory   []int     `json:"turnHistory"`
	WinFound      bool      `json:"winFound"`
	WinningPlayer int       `json:"winningPlayer"`
}

func InitializeConnect4GameState(gameCode string) Connect4State {
	initialGameState := Connect4State{
		GameCode:    gameCode,
		NumTurns:    0,
		CurrentTurn: 1,
		TurnHistory: make([]int, 0),
		Board: [7][6]int{
			{0, 0, 0, 0, 0, 0}, // left is the top, right is the bottom of the board
			{0, 0, 0, 0, 0, 0},
			{0, 0, 0, 0, 0, 0},
			{0, 0, 0, 0, 0, 0},
			{0, 0, 0, 0, 0, 0},
			{0, 0, 0, 0, 0, 0},
			{0, 0, 0, 0, 0, 0},
		},
		WinFound:      false,
		WinningPlayer: 0,
	}
	// fmt.Println(initialGameState)
	return initialGameState
}

// func checkForWin(Hub *WSHub, gameCode string) int {
// 	currentBoard := Hub.Rooms[gameCode].gameData.Board

// 	// Check each position on the board
// 	for col := 0; col < 7; col++ {
// 		for row := 0; row < 6; row++ {
// 			fmt.Println("col: " + strconv.Itoa(col))
// 			fmt.Println("row: " + strconv.Itoa(col))
// 			piece := currentBoard[col][row]

// 			if piece == 0 {
// 				continue
// 			}

// 			// Check horizontal (right direction only to avoid duplicates)
// 			if col <= 3 { // Can fit 4 pieces to the right
// 				if piece == currentBoard[col+1][row] &&
// 					piece == currentBoard[col+2][row] &&
// 					piece == currentBoard[col+3][row] {
// 					return piece
// 				}
// 			}

// 			// Check vertical (down direction only to avoid duplicates)
// 			if row <= 2 { // Can fit 4 pieces downward (since row 0 is top)
// 				if piece == currentBoard[col][row+1] &&
// 					piece == currentBoard[col][row+2] &&
// 					piece == currentBoard[col][row+3] {
// 					return piece
// 				}
// 			}

// 			// Check diagonal (down-right)
// 			if col <= 3 && row <= 2 {
// 				if piece == currentBoard[col+1][row+1] &&
// 					piece == currentBoard[col+2][row+2] &&
// 					piece == currentBoard[col+3][row+3] {
// 					return piece
// 				}
// 			}

// 			// Check diagonal (down-left)
// 			if col >= 3 && row <= 2 {
// 				if piece == currentBoard[col-1][row+1] &&
// 					piece == currentBoard[col-2][row+2] &&
// 					piece == currentBoard[col-3][row+3] {
// 					return piece
// 				}
// 			}
// 		}
// 	}

// 	return 0 // No winner found
// }

func checkForWin(Hub *WSHub, gameCode string) int {
	currentBoard := Hub.Rooms[gameCode].gameData.Board

	for col := range 7 {
		for row := range 6 {
			piece := currentBoard[col][row]

			if piece == 0 {
				continue
			}

			// Check horizontal (right direction only to avoid duplicates)
			if col <= 3 {
				if piece == currentBoard[col+1][row] &&
					piece == currentBoard[col+2][row] &&
					piece == currentBoard[col+3][row] {
					return piece
				}
			}

			// Check vertical (down direction only to avoid duplicates)
			if row <= 2 {
				if piece == currentBoard[col][row+1] &&
					piece == currentBoard[col][row+2] &&
					piece == currentBoard[col][row+3] {
					return piece
				}
			}

			// Check diagonal (down-right)
			if col <= 3 && row <= 2 {
				if piece == currentBoard[col+1][row+1] &&
					piece == currentBoard[col+2][row+2] &&
					piece == currentBoard[col+3][row+3] {
					return piece
				}
			}

			// Check diagonal (down-left)
			if col >= 3 && row <= 2 {
				if piece == currentBoard[col-1][row+1] &&
					piece == currentBoard[col-2][row+2] &&
					piece == currentBoard[col-3][row+3] {
					return piece
				}
			}
		}
	}

	return 0
}

// func checkForHorizontalWin(gameBoard [][]int, colIdx int, rowIdx int) bool {
// 	for indexCol, col := range gameBoard {
// 		for indexRow, value := range col {
// 			// if no piece, ignore and move on to the next one
// 			if value == 0 {
// 				continue
// 			} else {
// 				// check if horizontal win, only need to check in directions where 4 pieces can fit
// 				if indexCol+3 <= 5 {
// 					rightOne := gameBoard[indexCol+1][indexRow]
// 					rightTwo := gameBoard[indexCol+2][indexRow]
// 					rightThree := gameBoard[indexCol+3][indexRow]
// 				} else if indexCol-3 >= 0 {
// 					// Check if horizontal left win if can fit
// 					leftOne := gameBoard[indexCol-1][indexRow]
// 					leftTwo := gameBoard[indexCol-2][indexRow]
// 					leftThree := gameBoard[indexCol-3][indexRow]
// 				}

// 				// Check if vertical win, only need to check in direction if enough pieces to create 4

// 				// Check if diagonal win

// 			}
// 		}
// 	}
// }
