import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router";
import "./index.css";
import App from "./App.tsx";
// import Login from "./Login.tsx";
import Connect4 from "./Connect4.tsx";
import TicTacToe from "./TicTacToe.tsx";
import Battleship from "./Battleship.tsx";
import Checkers from "./Checkers.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route index element={<App />} />
        <Route path="connect4" element={<Connect4 />} />
        <Route path="tic-tac-toe" element={<TicTacToe />} />
        <Route path="battleship" element={<Battleship />} />
        <Route path="checkers" element={<Checkers />} />

        {/* <Route element={<AuthLayout />}> */}
        {/* <Route path="login" element={<Login />} /> */}
        {/* <Route path="register" element={<Register />} /> */}
        {/* </Route> */}
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
