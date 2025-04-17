import React from "react";

export default function Home() {
  return (
    <div className="w-screen h-screen bg-gray-900">
      
      <div className=" bg-gray-900 py-24 sm:py-32 flex flex-col justify-center">
        <h1 className="text-white text-3xl mx-auto mb-6">Select a game!</h1>
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="-mx-6 grid grid-cols-2 gap-0.5 overflow-hidden sm:mx-0 sm:rounded-2xl md:grid-cols-2">
            <a className="bg-white/5 p-6 sm:p-10" href="checkers">
              <img
                alt="Checkers"
                src="./CheckersLogo.svg"
                width={158}
                height={48}
                className="max-h-12 h-24 w-full object-contain"
              />
            </a>
            <a className="bg-white/5 p-6 sm:p-10" href="/tic-tac-toe">
              <img
                alt="Tic Tac Toe"
                src="./TicTacToeLogo.svg"
                width={158}
                height={48}
                className="max-h-12 w-full object-contain fill-current text-white"
              />
            </a>
            <a className="bg-white/5 p-6 sm:p-10" href="/battleship">
              <img
                alt="Battleship"
                src="./BattleshipLogo.webp"
                width={158}
                height={48}
                className="max-h-12 w-full object-contain"
              />
            </a>
            <a className="bg-white/5 p-6 sm:p-10" href="/connect4">
              <img
                alt="Connect 4"
                src="./Connect4Logo.png"
                width={158}
                height={48}
                className="max-h-12 w-full object-contain"
              />
            </a>
          </div>
        </div>
        d
      </div>
    </div>
  );
}
