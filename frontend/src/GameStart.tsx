import React from "react";

export default function GameStart() {
  return (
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
        </div>
      </div>
    </div>
  );
}
