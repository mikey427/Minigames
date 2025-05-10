import { React, useState, useEffect } from "react";
import { useSearchParams } from "react-router";

export default function Battleship() {
  const [gameState, setGameState] = useState("");
  const [searchParams] = useSearchParams();
  const shareCode = searchParams.get("id") || "";
  // Initiailizing, Pregame, Game, Game Over

  useEffect(() => {
    joinGame();
  }, []);

  function createGrid() {
    const gridX = [];
    const gridY = [];
    for (let i = 0; i < 10; i++) {
      gridX.push("O");
      gridY.push("O");
    }
  }
  //   function drawGrid(cells)
  // {
  //     $(".grid").empty();
  //     for(var i=0 ; i<cells ; i++)
  //     {
  //         var row = $("<div class='rowa'></div>");
  //         for(var j=0 ; j<cells ; j++)
  //         {
  //             row.append("<div class='cella'>&nbsp;</div>");
  //         }
  //         $(".grid").append(row);
  //     }
  // }

  async function joinGame() {
    console.log(shareCode);
    const url = `ws://localhost:8080/api/join?id=${shareCode}`;
    try {
      console.log(url);
      const ws = new WebSocket(url);
      console.log(ws);
      console.log("Request being made");
      // if (!response.ok) {
      //   throw new Error(`Response status: ${response.status}`);
      // }

      // console.log(response);
      // console.log(response.body);
    } catch (error) {
      let errorMessage;
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      console.error(errorMessage);
    }
  }
  return <div>Battleship</div>;
}
