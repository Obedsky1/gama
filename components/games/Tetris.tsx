"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ArrowLeft, ArrowRight, ArrowDown, RotateCw } from "lucide-react";
import { useGameScale } from "../../hooks/useGameScale";

// Tetris Constants
const COLS = 10;
const ROWS = 20;
const GAME_WIDTH = 300;
const GAME_HEIGHT = 600;
const EMPTY = 0;

const SHAPES = [
  [], // Empty
  [[1, 1, 1, 1]], // I
  [[1, 1], [1, 1]], // O
  [[0, 1, 0], [1, 1, 1]], // T
  [[1, 0, 0], [1, 1, 1]], // L
  [[0, 0, 1], [1, 1, 1]], // J
  [[0, 1, 1], [1, 1, 0]], // S
  [[1, 1, 0], [0, 1, 1]], // Z
];

const COLORS = [
  "transparent",
  "bg-cyan-500",
  "bg-yellow-400",
  "bg-purple-500",
  "bg-orange-500",
  "bg-blue-500",
  "bg-green-500",
  "bg-red-500",
];

export default function Tetris({ isActive }: { isActive: boolean }) {
  const [grid, setGrid] = useState<number[][]>(Array(ROWS).fill(Array(COLS).fill(EMPTY)));
  const [piece, setPiece] = useState<{shape: number[][], color: number, x: number, y: number}>({ shape: [], color: 0, x: 0, y: 0 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const dropInterval = 1000;

  const createPiece = useCallback(() => {
    const typeId = Math.floor(Math.random() * 7) + 1;
    const shape = SHAPES[typeId];
    return {
      shape,
      color: typeId,
      x: Math.floor(COLS / 2) - Math.floor(shape[0].length / 2),
      y: 0,
    };
  }, []);

  const resetGame = () => {
    setGrid(Array(ROWS).fill(Array(COLS).fill(EMPTY)));
    setPiece(createPiece());
    setScore(0);
    setGameOver(false);
    setIsPlaying(true);
  };

  const checkCollision = useCallback((x: number, y: number, shape: number[][]) => {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c] !== 0) {
          const newX = x + c;
          const newY = y + r;
          if (newX < 0 || newX >= COLS || newY >= ROWS || (newY >= 0 && grid[newY][newX] !== EMPTY)) {
            return true;
          }
        }
      }
    }
    return false;
  }, [grid]);

  const mergePiece = useCallback(() => {
    const newGrid = grid.map(row => [...row]);
    piece.shape.forEach((row, r) => {
      row.forEach((value, c) => {
        if (value !== 0) {
          if (piece.y + r >= 0) {
            newGrid[piece.y + r][piece.x + c] = piece.color;
          }
        }
      });
    });

    let linesCleared = 0;
    const filteredGrid = newGrid.filter(row => row.some(cell => cell === EMPTY));
    linesCleared = ROWS - filteredGrid.length;
    
    const newEmptyRows = Array(linesCleared).fill(Array(COLS).fill(EMPTY));
    setGrid([...newEmptyRows, ...filteredGrid]);
    
    if (linesCleared > 0) {
      setScore(prev => prev + [0, 100, 300, 500, 800][linesCleared]);
    }

    const newPiece = createPiece();
    if (checkCollision(newPiece.x, newPiece.y, newPiece.shape)) {
      setGameOver(true);
      setIsPlaying(false);
    } else {
      setPiece(newPiece);
    }
  }, [grid, piece, createPiece, checkCollision]);

  const moveDown = useCallback(() => {
    if (gameOver || !isPlaying) return;
    if (!checkCollision(piece.x, piece.y + 1, piece.shape)) {
      setPiece(prev => ({ ...prev, y: prev.y + 1 }));
    } else {
      mergePiece();
    }
  }, [piece, gameOver, isPlaying, checkCollision, mergePiece]);

  const moveLeft = useCallback(() => {
    if (!gameOver && isPlaying && !checkCollision(piece.x - 1, piece.y, piece.shape)) {
      setPiece(prev => ({ ...prev, x: prev.x - 1 }));
    }
  }, [piece, gameOver, isPlaying, checkCollision]);

  const moveRight = useCallback(() => {
    if (!gameOver && isPlaying && !checkCollision(piece.x + 1, piece.y, piece.shape)) {
      setPiece(prev => ({ ...prev, x: prev.x + 1 }));
    }
  }, [piece, gameOver, isPlaying, checkCollision]);

  const rotate = useCallback(() => {
    if (gameOver || !isPlaying) return;
    const rotated = piece.shape[0].map((_, i) => piece.shape.map(row => row[i]).reverse());
    if (!checkCollision(piece.x, piece.y, rotated)) {
      setPiece(prev => ({ ...prev, shape: rotated }));
    }
  }, [piece, gameOver, isPlaying, checkCollision]);

  useEffect(() => {
    if (isActive && isPlaying && !gameOver) {
      const interval = setInterval(() => {
        moveDown();
      }, dropInterval);
      return () => clearInterval(interval);
    }
  }, [isActive, isPlaying, gameOver, moveDown]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isActive || !isPlaying || gameOver) return;
      switch (e.key) {
        case "ArrowLeft": moveLeft(); break;
        case "ArrowRight": moveRight(); break;
        case "ArrowDown": moveDown(); break;
        case "ArrowUp": rotate(); break;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isActive, isPlaying, gameOver, moveLeft, moveRight, moveDown, rotate]);

  // Render grid with current piece
  const displayGrid = grid.map(row => [...row]);
  if (isPlaying && !gameOver) {
    piece.shape.forEach((row, r) => {
      row.forEach((value, c) => {
        if (value !== 0 && piece.y + r >= 0 && piece.y + r < ROWS) {
          displayGrid[piece.y + r][piece.x + c] = piece.color;
        }
      });
    });
  }

  const scale = useGameScale(GAME_WIDTH, GAME_HEIGHT, 250);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 pb-20 pt-10 px-4 overflow-hidden">
      <div 
        className="flex flex-col items-center transition-transform duration-300"
        style={{ transform: `scale(${scale})` }}
      >
        <div className="w-full max-w-[300px] flex justify-between items-center mb-4">
          <div className="text-white font-bold text-xl">SCORE: {score}</div>
          {!isPlaying && !gameOver && (
            <button onClick={resetGame} className="bg-white text-black px-4 py-1 rounded-full font-bold text-sm">
              PLAY
            </button>
          )}
        </div>

        <div className="relative bg-black border-2 border-zinc-700 rounded-lg p-1">
          <div 
            className="grid gap-[1px] bg-zinc-800" 
            style={{ 
              gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
              width: GAME_WIDTH,
              height: GAME_HEIGHT
            }}
          >
            {displayGrid.map((row, r) => 
              row.map((cell, c) => (
                <div 
                  key={`${r}-${c}`} 
                  className={`w-full h-full rounded-[2px] ${COLORS[cell]} ${cell === EMPTY ? 'bg-zinc-900' : 'shadow-[inset_0_0_8px_rgba(0,0,0,0.3)]'}`}
                />
              ))
            )}
          </div>

          {gameOver && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center rounded-lg">
              <h2 className="text-red-500 text-3xl font-bold mb-4">GAME OVER</h2>
              <button onClick={resetGame} className="bg-white text-black px-6 py-2 rounded-full font-bold">
                TRY AGAIN
              </button>
            </div>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="w-full max-w-[300px] grid grid-cols-4 gap-2 mt-6">
          <button onClick={moveLeft} className="bg-zinc-800 active:bg-zinc-700 p-4 rounded-xl flex items-center justify-center touch-manipulation">
            <ArrowLeft className="text-white" />
          </button>
          <button onClick={moveDown} className="bg-zinc-800 active:bg-zinc-700 p-4 rounded-xl flex items-center justify-center touch-manipulation">
            <ArrowDown className="text-white" />
          </button>
          <button onClick={rotate} className="bg-zinc-800 active:bg-zinc-700 p-4 rounded-xl flex items-center justify-center touch-manipulation">
            <RotateCw className="text-white" />
          </button>
          <button onClick={moveRight} className="bg-zinc-800 active:bg-zinc-700 p-4 rounded-xl flex items-center justify-center touch-manipulation">
            <ArrowRight className="text-white" />
          </button>
        </div>
      </div>
    </div>
  );
}
