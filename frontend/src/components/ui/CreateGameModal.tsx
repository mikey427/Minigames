import { React, useState } from "react";

export default function CreateGameModal({
  gameType,
  handleModal,
}: {
  gameType: string;
  handleModal: () => void;
}) {
  // const [game, setGame] = useState(gameType || "");
  const [gameGenerated, setGameGenerated] = useState(false);
  const [shareCode, setShareCode] = useState("");

  async function handleGameCreation() {
    const url = `http://localhost:8080/api/generate-invite-link?game=${gameType}`; // Add game type to url params
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }
      const shareCode = await response.text();
      setShareCode(shareCode);
      setGameGenerated(true);
      return `http://localhost:5173/${gameType}?id=${shareCode}`;
      // console.log(response.body);
    } catch (error) {
      let errorMessage;
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      console.error(errorMessage);
    }
  }

  return (
    <div
      className="relative z-10"
      aria-labelledby="modal-title"
      role="dialog"
      aria-modal="true"
    >
      {/*
    Background backdrop, show/hide based on modal state.

    Entering: "ease-out duration-300"
From: "opacity-0"
To: "opacity-100"
    Leaving: "ease-in duration-200"
From: "opacity-100"
To: "opacity-0"
  */}
      <div
        className="fixed inset-0 bg-gray-500/75 transition-opacity"
        aria-hidden="true"
      />
      <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
        <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
          {/*
  Modal panel, show/hide based on modal state.

  Entering: "ease-out duration-300"
    From: "opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
    To: "opacity-100 translate-y-0 sm:scale-100"
  Leaving: "ease-in duration-200"
    From: "opacity-100 translate-y-0 sm:scale-100"
    To: "opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
*/}
          <div className="relative transform overflow-hidden rounded-lg bg-white px-4 pt-5 pb-4 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:p-6">
            <div className="sm:flex sm:items-start">
              <div className="mx-auto flex size-12 shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:size-10">
                <svg
                  className="size-6 text-red-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  aria-hidden="true"
                  data-slot="icon"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
                  />
                </svg>
              </div>
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                <h3
                  className="text-base font-semibold text-gray-900"
                  id="modal-title"
                >
                  Create Game Instance
                </h3>
                <div className="mt-2">
                  <p className="text-sm text-gray-500">
                    {!gameGenerated
                      ? `Are you sure you'd like to create a game instance? The game you selected is ${gameType}`
                      : `You game has been created! Below is the invite link, click it to copy it and give it to your friend to invite them! After you've done that click the continue button to be taken to the game you generated.`}
                  </p>
                  {gameGenerated ? (
                    <div className="flex flex-col">
                      <p className="">{`http://localhost:5173/${gameType}?id=${shareCode}&player=2`}</p>
                      <button
                        type="button"
                        className=""
                        onClick={() => {
                          navigator.clipboard.writeText(
                            `http://localhost:5173/${gameType}?id=${shareCode}&player=2`
                          );
                        }}
                      >
                        <img
                          alt="Copy Share Code"
                          src="./copy-symbol.png"
                          width={24}
                          height={24}
                          className=""
                        />
                      </button>
                    </div>
                  ) : (
                    <></>
                  )}
                </div>
              </div>
            </div>
            {!gameGenerated ? (
              <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  className="inline-flex w-full justify-center rounded-md bg-blue-400 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-red-500 sm:ml-3 sm:w-auto"
                  onClick={handleGameCreation}
                >
                  Create Game
                </button>
                <button
                  type="button"
                  className="mt-3 inline-flex w-full justify-center rounded-md  px-3 py-2 text-sm font-semibold text-white shadow-xs  sm:mt-0 sm:w-auto"
                  onClick={() => {
                    handleModal();
                  }}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                <a
                  type="button"
                  className="inline-flex w-full justify-center rounded-md bg-blue-400 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-red-500 sm:ml-3 sm:w-auto"
                  onClick={() => {
                    handleModal();
                  }}
                  href={`http://localhost:5173/${gameType}?id=${shareCode}&player=1`}
                >
                  Continue
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
