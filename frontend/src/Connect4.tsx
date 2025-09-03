import { error } from "console";
import React, { useState, useEffect, MouseEvent } from "react";
import { v4 as uuidv4 } from "uuid";
import { useSearchParams } from "react-router-dom";

export default function Connect4() {
  const [gameState, setGameState] = useState({
    gameCode: "",
    numTurns: 0,
    currentTurn: 1, // 1 OR 2
    board: [
      // 0 = empty, 1 = player 1, 2 = player 2
      [0, 0, 0, 0, 0, 0], // Column 0
      [0, 0, 0, 0, 0, 0], // Column 1
      [0, 0, 0, 0, 0, 0], // Column 2
      [0, 0, 0, 0, 0, 0], // Column 3
      [0, 0, 0, 0, 0, 0], // Column 4
      [0, 0, 0, 0, 0, 0], // Column 5
      [0, 0, 0, 0, 0, 0], // Column 6
    ],
    turnHistory: [],
    winFound: false,
    winningPlayer: 0,
  });
  const [userId, setUserId] = useState(uuidv4());
  const [searchParams] = useSearchParams();
  const [WSConn, setWSConn] = useState<WebSocket | null>(null);
  // console.log(searchParams);
  const playerNum = Number(searchParams.get("player"));
  const gameCode = searchParams.get("id");

  useEffect(() => {
    establishWSConnection();
    updateGameState();
  }, []);

  useEffect(() => {
    console.log("WIN FOUND");
  }, [gameState.winFound]);

  async function establishWSConnection() {
    console.log("gameCode " + gameCode);

    // let loc = window.location;
    let uri = "ws://";

    // if (loc.protocol === "https:") {
    //   uri = "wss:";
    // }
    uri += "localhost:8080";
    uri += "/ws";
    // console.log(uri);
    let ws = new WebSocket(
      `ws://localhost:8080/api/join?id=${gameCode}&player=${Number(playerNum)}`
    );

    // console.log(ws);
    ws.onopen = function () {
      // console.log("Connected");
      // ws.send("Connected");
    };
    ws.onclose = function (evt) {
      console.log("I'm sorry. Bye!");
    };

    ws.onmessage = function (evt) {
      // console.log(`evt.data: ${evt.data}`);
      // console.log(`evt.data.gameData: ${evt.data.gameData}`);
      const parsedData = JSON.parse(evt.data);
      console.log(`parsedData: ${JSON.stringify(parsedData)}`);
      if (!parsedData?.gameData?.message) {
        console.log(
          `evt.data.gameData: ${JSON.stringify(parsedData.gameData)}`
        );
        if (parsedData.gameData) {
          console.log(parsedData.gameData);
          setGameState(parsedData.gameData);
        }
      }
    };

    ws.onerror = function (evt) {
      console.log("ERR: " + evt);
    };
    setWSConn(ws);
    // setInterval(function () {
    //   ws.send("Hello, Server!");
    // }, 1000);
  }

  async function updateGameState() {
    console.log("Requested state");
    WSConn?.send(
      JSON.stringify({
        msgType: "retrieve_state",
        gameId: gameCode,
      })
    );
  }

  async function makeMove(event: MouseEvent<Element>) {
    if (!WSConn || WSConn.readyState !== WebSocket.OPEN) {
      console.error("WebSocket not connected");
      return;
    }

    if (gameState.winFound) {
      console.log("Game already won");
      return;
    }

    if (playerNum !== gameState.currentTurn) {
      console.log("Not your turn");
      return;
    }

    const col = event.currentTarget.id;
    WSConn.send(
      JSON.stringify({
        msgType: "make_move",
        columnIndex: String(col),
        gameId: gameCode,
        playerNum: playerNum,
      })
    );
  }

  return (
    // <div className="flex flex-col items-center w-screen h-screen mt-20">
    //   {/* Game info */}
    //   <div className="text-xl font-bold mb-4">
    //     Current Player:{" "}
    //     <span className="text-red-500">Player {gameState.currentTurn}</span>
    //   </div>

    //   {/* Main board container */}
    //   <div className="bg-blue-600 p-4 rounded-lg shadow-lg">
    //     {/* Board */}
    //     <div className="flex">
    //       {/* Column 1 */}
    //       <section
    //         className="flex flex-col"
    //         id="col-1"
    //         onClick={(event) => {
    //           makeMove(event);
    //         }}
    //       >
    //         {/* Column hover effect */}
    //         <div
    //           className="h-6 w-12 mb-2 mx-1 bg-blue-500 rounded-full opacity-0 hover:opacity-50"
    //           id="col-1" // Move id to div below section
    //         ></div>
    //         {/* Cells */}
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[0][5] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[0][5] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[0][4] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[0][4] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[0][3] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[0][3] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[0][2] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[0][2] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[0][1] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[0][1] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[0][0] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[0][0] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //       </section>

    //       {/* Column 2 */}
    //       <section className="flex flex-col" onClick={() => {}}>
    //         <div
    //           className="h-6 w-12 mb-2 mx-1 bg-blue-500 rounded-full opacity-0 hover:opacity-50"
    //           id="col-2"
    //         ></div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[1][5] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[1][5] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[1][4] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[1][4] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[1][3] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[1][3] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[1][2] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[1][2] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[1][1] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[1][1] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[1][0] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[1][0] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //       </section>

    //       {/* Column 3 */}
    //       <section className="flex flex-col" onClick={() => {}}>
    //         <div
    //           className="h-6 w-12 mb-2 mx-1 bg-blue-500 rounded-full opacity-0 hover:opacity-50"
    //           id="col-3"
    //         ></div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[2][5] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[2][5] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[2][4] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[2][4] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[2][3] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[2][3] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[2][2] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[2][2] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[2][1] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[2][1] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[2][0] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[2][0] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //       </section>

    //       {/* Column 4 */}
    //       <section className="flex flex-col" onClick={() => {}}>
    //         <div
    //           className="h-6 w-12 mb-2 mx-1 bg-blue-500 rounded-full opacity-0 hover:opacity-50"
    //           id="col-4"
    //         ></div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[3][5] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[3][5] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[3][4] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[3][4] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[3][3] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[3][3] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[3][2] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[3][2] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[3][1] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[3][1] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[3][0] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[3][0] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //       </section>

    //       {/* Column 5 */}
    //       <section className="flex flex-col" onClick={() => {}}>
    //         <div
    //           className="h-6 w-12 mb-2 mx-1 bg-blue-500 rounded-full opacity-0 hover:opacity-50"
    //           id="col-5"
    //         ></div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[4][5] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[4][5] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[4][4] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[4][4] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[4][3] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[4][3] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[4][2] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[4][2] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[4][1] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[4][1] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[4][0] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[4][0] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //       </section>

    //       {/* Column 6 */}
    //       <section className="flex flex-col" onClick={() => {}}>
    //         <div
    //           className="h-6 w-12 mb-2 mx-1 bg-blue-500 rounded-full opacity-0 hover:opacity-50"
    //           id="col-6"
    //         ></div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[5][5] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[5][5] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[5][4] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[5][4] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[5][3] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[5][3] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[5][2] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[5][2] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[5][1] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[5][1] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[5][0] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[5][0] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //       </section>

    //       {/* Column 7 */}
    //       <section className="flex flex-col" onClick={() => {}}>
    //         <div
    //           className="h-6 w-12 mb-2 mx-1 bg-blue-500 rounded-full opacity-0 hover:opacity-50"
    //           id="col-7"
    //         ></div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[6][5] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[6][5] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[6][4] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[6][4] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[6][3] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[6][3] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[6][2] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[6][2] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[6][1] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[6][1] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //         <div className="h-12 w-12 bg-blue-500 border-2 border-blue-700 rounded-full m-1 flex items-center justify-center">
    //           {gameState.board[6][0] === 1 && (
    //             <div className="bg-red-500 rounded-full w-10 h-10"></div>
    //           )}
    //           {gameState.board[6][0] === 2 && (
    //             <div className="bg-yellow-400 rounded-full w-10 h-10"></div>
    //           )}
    //         </div>
    //       </section>
    //     </div>
    //   </div>

    //   {/* Game status */}
    //   <div className="mt-4 p-2 bg-gray-100 rounded-md shadow">
    //     <div className="text-center">Game in progress</div>
    //   </div>
    // </div>
    <div className="flex flex-col items-center justify-center w-screen h-screen bg-indigo-500">
      {/* Top Controls */}
      <div className="flex justify-between items-center w-full max-w-lg mb-8">
        <button className="bg-opacity-20 bg-black text-white px-6 py-2 rounded-full font-medium uppercase">
          Menu
        </button>

        <div className="grid grid-cols-2 grid-rows-2 gap-1">
          <div className="w-5 h-5 bg-red-400 rounded-full"></div>
          <div className="w-5 h-5 bg-yellow-300 rounded-full"></div>
          <div className="w-5 h-5 bg-yellow-300 rounded-full"></div>
          <div className="w-5 h-5 bg-red-400 rounded-full"></div>
        </div>

        <button className="bg-opacity-20 bg-black text-white px-6 py-2 rounded-full font-medium uppercase">
          Restart
        </button>
      </div>

      {/* Game Board and Scores */}
      <div className="flex justify-between items-center w-full max-w-4xl px-8">
        {/* Player 1 Score */}
        <div className="bg-white rounded-lg p-4 border-4 border-black shadow-lg flex flex-col items-center w-34">
          {/* <div className="w-10 h-10 bg-red-400 rounded-full flex items-center justify-center -mt-8 mb-1">
            <span className="text-lg">😊</span>
          </div> */}
          <div className="text-black font-bold">PLAYER 1</div>
          <div className="text-black text-5xl font-bold">0</div>
        </div>

        {/* Game Board */}
        <div className="bg-white rounded-3xl border-4 border-black p-4 shadow-lg">
          <div className="grid grid-cols-7 gap-2">
            {Array(7)
              .fill()
              .map((_, colIndex) => (
                <div
                  id={`${colIndex}`}
                  className="flex flex-col gap-2"
                  onClick={makeMove}
                >
                  {Array(6)
                    .fill(0)
                    .map((_, rowIndex) => {
                      const boardRowIndex = 5 - rowIndex;
                      return (
                        <div
                          key={rowIndex}
                          className="w-12 h-12 bg-indigo-500 rounded-full border-2 border-black flex items-center justify-center"
                        >
                          {gameState?.board[colIndex][boardRowIndex] === 1 && (
                            <div className="w-10 h-10 bg-red-400 rounded-full"></div>
                          )}
                          {gameState?.board[colIndex][boardRowIndex] === 2 && (
                            <div className="w-10 h-10 bg-yellow-300 rounded-full"></div>
                          )}
                        </div>
                      );
                    })}
                </div>
              ))}
          </div>
        </div>

        {/* Player 2 Score */}
        <div className="bg-white rounded-lg p-4 border-4 border-black shadow-lg flex flex-col items-center w-34">
          {/* <div className="w-10 h-10 bg-yellow-300 rounded-full flex items-center justify-center -mt-8 mb-1">
            <span className="text-lg">😊</span>
          </div> */}
          <div className="text-black font-bold">PLAYER 2</div>
          <div className="text-black text-5xl font-bold">0</div>
        </div>
      </div>

      {/* Turn Indicator */}
      <div className="mt-4 relative">
        <div className="bg-red-400 text-white p-4 rounded-xl border-4 border-black flex flex-col items-center shadow-lg">
          <div className="text-sm font-medium">
            Player {gameState?.currentTurn}'s TURN
          </div>
          {/* <div className="text-4xl font-bold">30s</div> */}
        </div>
      </div>
    </div>
  );
}
