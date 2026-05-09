"use client";

import { useState } from "react";

export default function TicTacToe({ isActive }: { isActive: boolean }) {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [winner, setWinner] = useState<string | null>(null);

  const calculateWinner = (squares: string[]) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
      [0, 4, 8], [2, 4, 6] // diagonals
    ];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    return null;
  };

  const handleClick = (i: number) => {
    if (board[i] || winner || !isActive) return;
    const newBoard = [...board];
    newBoard[i] = xIsNext ? "X" : "O";
    setBoard(newBoard);
    setXIsNext(!xIsNext);
    setWinner(calculateWinner(newBoard));
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setXIsNext(true);
    setWinner(null);
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 pb-20 pt-10 px-4">
      <div className="w-full max-w-[400px] flex justify-between items-center mb-6">
        <div className="text-white font-bold text-xl truncate pr-2">
          {winner ? `Winner: ${winner}` : board.every(Boolean) ? "Draw!" : `Next: ${xIsNext ? "X" : "O"}`}
        </div>
        <button onClick={resetGame} className="bg-white text-black px-4 py-1 rounded-full font-bold text-sm shrink-0">
          RESTART
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 bg-zinc-800 p-2 rounded-xl w-full max-w-[400px] aspect-square">
        {board.map((cell, i) => (
          <button
            key={i}
            onClick={() => handleClick(i)}
            className="bg-zinc-900 rounded-lg text-6xl font-bold flex items-center justify-center text-white hover:bg-zinc-700 transition-colors"
          >
            <span className={cell === "X" ? "text-blue-500" : "text-red-500"}>{cell}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
