import React from "react";
import { useState } from "react";
import CreateGameModal from "./components/ui/CreateGameModal";
import { createPortal } from "react-dom";

export default function Home() {
  const [showGameCreationModalOpen, setShowGameCreationModal] = useState(false);
  const [gameSelected, setGameSelected] = useState("");

  // Rework this later for joining share links
  async function handleSubmit(event) {
    const url = "http://localhost:8080/api/generate-invite-link";
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }
      const json = await response.json();
      console.log(json);
    } catch (error) {
      let errorMessage;
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      console.error(errorMessage);
    }
  }

  function handleModal() {
    setShowGameCreationModal(!showGameCreationModalOpen);
  }

  return (
    <div className="w-screen h-screen bg-gray-900">
      <div className=" bg-gray-900 py-24 sm:py-32 flex flex-col justify-center">
        <h1 className="text-white text-3xl mx-auto mb-6">Select a game!</h1>
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="-mx-6 grid grid-cols-2 gap-0.5 overflow-hidden sm:mx-0 sm:rounded-2xl md:grid-cols-2">
            <div
              className="bg-white/5 p-6 sm:p-10"
              onClick={() => {
                setGameSelected("Checkers");
                setShowGameCreationModal(true);
              }}
            >
              <img
                alt="Checkers"
                src="./CheckersLogo.svg"
                width={158}
                height={48}
                className="max-h-12 h-24 w-full object-contain"
              />
            </div>
            <div
              className="bg-white/5 p-6 sm:p-10"
              onClick={() => {
                setGameSelected("Tic Tac Toe");
                setShowGameCreationModal(true);
              }}
            >
              <img
                alt="Tic Tac Toe"
                src="./TicTacToeLogo.svg"
                width={158}
                height={48}
                className="max-h-12 w-full object-contain fill-current text-white"
              />
            </div>
            <div
              className="bg-white/5 p-6 sm:p-10"
              onClick={() => {
                setGameSelected("Battleship");
                setShowGameCreationModal(true);
              }}
            >
              <img
                alt="Battleship"
                src="./BattleshipLogo.webp"
                width={158}
                height={48}
                className="max-h-12 w-full object-contain"
              />
            </div>
            <div
              className="bg-white/5 p-6 sm:p-10"
              onClick={() => {
                setGameSelected("connect4");
                setShowGameCreationModal(true);
              }}
            >
              <img
                alt="Connect 4"
                src="./Connect4Logo.png"
                width={158}
                height={48}
                className="max-h-12 w-full object-contain"
              />
            </div>
          </div>
          <div className="mt-3">
            <label
              htmlFor="query"
              className="block text-sm/6 font-medium text-white"
            >
              Have an invite code?
            </label>
            <div className="mt-2 flex">
              <div className="-mr-px grid grow grid-cols-1 focus-within:relative">
                <input
                  id="query"
                  name="query"
                  type="text"
                  placeholder="3X8ZA39"
                  className="col-start-1 row-start-1 block w-full rounded-l-md bg-white py-1.5 pr-3 pl-10 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:pl-9 sm:text-sm/6"
                />
              </div>
              <button
                type="button"
                className="flex shrink-0 items-center gap-x-1.5 rounded-r-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 outline-1 -outline-offset-1 outline-gray-300 hover:bg-gray-50 focus:relative focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600"
                onClick={() => {
                  setShowGameCreationModal(true);
                }}
              >
                Search
              </button>
            </div>
          </div>
        </div>
      </div>
      {showGameCreationModalOpen ? (
        createPortal(
          <CreateGameModal gameType={gameSelected} handleModal={handleModal} />,
          document.body
        )
      ) : (
        <></>
      )}
    </div>
  );
}
