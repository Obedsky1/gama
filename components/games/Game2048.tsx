"use client";

import { useState, useEffect, useCallback } from "react";
import { useGameScale } from "../../hooks/useGameScale";

const GRID_SIZE = 4;
const GAME_WIDTH = 360;
const GAME_HEIGHT = 500;

const COLORS: Record<number, string> = {
  0: "bg-zinc-800 text-transparent",
  2: "bg-zinc-200 text-zinc-800",
  4: "bg-zinc-300 text-zinc-800",
  8: "bg-orange-300 text-white",
  16: "bg-orange-400 text-white",
  32: "bg-orange-500 text-white",
  64: "bg-red-500 text-white",
  128: "bg-yellow-400 text-white text-3xl",
  256: "bg-yellow-500 text-white text-3xl",
  512: "bg-yellow-600 text-white text-3xl",
  1024: "bg-yellow-700 text-white text-2xl",
  2048: "bg-yellow-800 text-white text-2xl shadow-[0_0_15px_rgba(234,179,8,0.8)]",
};

export default function Game2048({ isActive }: { isActive: boolean }) {
  const [grid, setGrid] = useState<number[][]>(Array(GRID_SIZE).fill(Array(GRID_SIZE).fill(0)));
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [touchStart, setTouchStart] = useState<{x: number, y: number} | null>(null);
  const [mounted, setMounted] = useState(false);

  const addRandomTile = (currentGrid: number[][]) => {
    const newGrid = currentGrid.map(row => [...row]);
    const emptyCells = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (newGrid[r][c] === 0) {
          emptyCells.push({ r, c });
        }
      }
    }
    if (emptyCells.length > 0) {
      const { r, c } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      newGrid[r][c] = Math.random() < 0.9 ? 2 : 4;
    }
    return newGrid;
  };

  const resetGame = useCallback(() => {
    let newGrid = Array(GRID_SIZE).fill(0).map(() => Array(GRID_SIZE).fill(0));
    newGrid = addRandomTile(newGrid);
    newGrid = addRandomTile(newGrid);
    setGrid(newGrid);
    setScore(0);
    setGameOver(false);
  }, []);

  useEffect(() => {
    setMounted(true);
    resetGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkGameOver = (currentGrid: number[][]) => {
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (currentGrid[r][c] === 0) return false;
        if (c < GRID_SIZE - 1 && currentGrid[r][c] === currentGrid[r][c + 1]) return false;
        if (r < GRID_SIZE - 1 && currentGrid[r][c] === currentGrid[r + 1][c]) return false;
      }
    }
    return true;
  };

  const move = useCallback((direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
    if (gameOver || !isActive) return;

    let newGrid = grid.map(row => [...row]);
    let moved = false;
    let newScore = score;

    const slide = (row: number[]) => {
      let arr = row.filter(val => val);
      for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] === arr[i + 1]) {
          arr[i] *= 2;
          newScore += arr[i];
          arr.splice(i + 1, 1);
        }
      }
      while (arr.length < GRID_SIZE) arr.push(0);
      return arr;
    };

    if (direction === 'LEFT' || direction === 'RIGHT') {
      for (let r = 0; r < GRID_SIZE; r++) {
        let row = newGrid[r];
        if (direction === 'RIGHT') row.reverse();
        const newRow = slide(row);
        if (direction === 'RIGHT') newRow.reverse();
        if (newGrid[r].join(',') !== newRow.join(',')) moved = true;
        newGrid[r] = newRow;
      }
    } else {
      for (let c = 0; c < GRID_SIZE; c++) {
        let col = [newGrid[0][c], newGrid[1][c], newGrid[2][c], newGrid[3][c]];
        if (direction === 'DOWN') col.reverse();
        const newCol = slide(col);
        if (direction === 'DOWN') newCol.reverse();
        for (let r = 0; r < GRID_SIZE; r++) {
          if (newGrid[r][c] !== newCol[r]) moved = true;
          newGrid[r][c] = newCol[r];
        }
      }
    }

    if (moved) {
      newGrid = addRandomTile(newGrid);
      setGrid(newGrid);
      setScore(newScore);
      if (checkGameOver(newGrid)) {
        setGameOver(true);
      }
    }
  }, [grid, score, gameOver, isActive]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isActive || gameOver) return;
      switch (e.key) {
        case "ArrowUp": move('UP'); break;
        case "ArrowDown": move('DOWN'); break;
        case "ArrowLeft": move('LEFT'); break;
        case "ArrowRight": move('RIGHT'); break;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isActive, gameOver, move]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart({
      x: e.touches[0].clientX,
      y: e.touches[0].clientY
    });
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart) return;
    
    const touchEnd = {
      x: e.changedTouches[0].clientX,
      y: e.changedTouches[0].clientY
    };

    const dx = touchEnd.x - touchStart.x;
    const dy = touchEnd.y - touchStart.y;
    
    if (Math.abs(dx) > Math.abs(dy)) {
      if (Math.abs(dx) > 30) {
        move(dx > 0 ? 'RIGHT' : 'LEFT');
      }
    } else {
      if (Math.abs(dy) > 30) {
        move(dy > 0 ? 'DOWN' : 'UP');
      }
    }
    setTouchStart(null);
  };

  const scale = useGameScale(GAME_WIDTH, GAME_HEIGHT, 250);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 pb-20 pt-10 px-4 overflow-hidden">
      <div 
        className="flex flex-col items-center transition-transform duration-300"
        style={{ transform: `scale(${scale})` }}
      >
        <div className="w-full max-w-[320px] flex justify-between items-center mb-6">
          <div className="text-white font-bold text-2xl">SCORE: {score}</div>
          <button onClick={resetGame} className="bg-white text-black px-4 py-1 rounded-full font-bold text-sm">
            RESTART
          </button>
        </div>

        <div 
          className="relative bg-[#bbada0] rounded-lg p-2 mb-8 touch-none"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div 
            className="grid gap-2" 
            style={{ 
              gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
              width: 360,
              height: 360
            }}
          >
            {mounted && grid.map((row, r) => 
              row.map((cell, c) => (
                <div 
                  key={`${r}-${c}`} 
                  className={`w-full h-full rounded-md flex items-center justify-center font-bold text-4xl transition-all duration-150 ${COLORS[cell > 2048 ? 2048 : cell] || COLORS[0]}`}
                >
                  {cell !== 0 ? cell : ""}
                </div>
              ))
            )}
          </div>

          {gameOver && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center rounded-lg z-10">
              <h2 className="text-red-500 text-3xl font-bold mb-4">GAME OVER</h2>
              <button onClick={resetGame} className="bg-white text-black px-6 py-2 rounded-full font-bold">
                TRY AGAIN
              </button>
            </div>
          )}
        </div>

        <div className="text-zinc-500 text-sm mt-4 text-center">
          Swipe on the grid to move tiles.
        </div>
      </div>
    </div>
  );
}
