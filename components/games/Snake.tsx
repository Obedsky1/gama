"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown } from "lucide-react";
import { useGameScale } from "../../hooks/useGameScale";

const GRID_SIZE = 15;
const GAME_WIDTH = 360;
const GAME_HEIGHT = 550;
const INITIAL_SNAKE = [
  { x: 7, y: 7 },
  { x: 7, y: 8 },
  { x: 7, y: 9 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };

export default function Snake({ isActive }: { isActive: boolean }) {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 3, y: 3 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const directionRef = useRef(INITIAL_DIRECTION);

  const generateFood = useCallback((currentSnake: {x: number, y: number}[]) => {
    let newFood: {x: number, y: number};
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setFood(generateFood(INITIAL_SNAKE));
    setScore(0);
    setGameOver(false);
    setIsPlaying(true);
  };

  const moveSnake = useCallback(() => {
    if (gameOver || !isPlaying) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = {
        x: head.x + directionRef.current.x,
        y: head.y + directionRef.current.y,
      };

      // Check collision with walls
      if (
        newHead.x < 0 ||
        newHead.x >= GRID_SIZE ||
        newHead.y < 0 ||
        newHead.y >= GRID_SIZE
      ) {
        setGameOver(true);
        setIsPlaying(false);
        return prevSnake;
      }

      // Check collision with self
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        setIsPlaying(false);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [gameOver, isPlaying, food, generateFood]);

  useEffect(() => {
    if (isActive && isPlaying && !gameOver) {
      const interval = setInterval(moveSnake, 150);
      return () => clearInterval(interval);
    }
  }, [isActive, isPlaying, gameOver, moveSnake]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isActive || !isPlaying || gameOver) return;
      
      switch (e.key) {
        case "ArrowUp":
          if (directionRef.current.y !== 1) directionRef.current = { x: 0, y: -1 };
          break;
        case "ArrowDown":
          if (directionRef.current.y !== -1) directionRef.current = { x: 0, y: 1 };
          break;
        case "ArrowLeft":
          if (directionRef.current.x !== 1) directionRef.current = { x: -1, y: 0 };
          break;
        case "ArrowRight":
          if (directionRef.current.x !== -1) directionRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isActive, isPlaying, gameOver]);

  const changeDirection = (newDir: {x: number, y: number}) => {
    if (
      (newDir.x !== 0 && directionRef.current.x === -newDir.x) ||
      (newDir.y !== 0 && directionRef.current.y === -newDir.y)
    ) {
      return;
    }
    directionRef.current = newDir;
  };

  const scale = useGameScale(GAME_WIDTH, GAME_HEIGHT, 250);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 pb-20 pt-10 px-4 overflow-hidden">
      <div 
        className="flex flex-col items-center transition-transform duration-300"
        style={{ transform: `scale(${scale})` }}
      >
        <div className="w-full max-w-[300px] flex justify-between items-center mb-6">
          <div className="text-white font-bold text-2xl">SCORE: {score}</div>
          {!isPlaying && !gameOver && (
            <button onClick={resetGame} className="bg-white text-black px-4 py-1 rounded-full font-bold text-sm">
              PLAY
            </button>
          )}
        </div>

        <div className="relative bg-black border-2 border-zinc-700 rounded-lg p-2 mb-8">
          <div 
            className="grid gap-[1px] bg-zinc-800" 
            style={{ 
              gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
              width: 360,
              height: 360
            }}
          >
            {Array(GRID_SIZE).fill(0).map((_, y) => 
              Array(GRID_SIZE).fill(0).map((_, x) => {
                const isSnake = snake.some(segment => segment.x === x && segment.y === y);
                const isHead = snake[0].x === x && snake[0].y === y;
                const isFood = food.x === x && food.y === y;
                
                return (
                  <div 
                    key={`${x}-${y}`} 
                    className={`w-full h-full rounded-sm ${
                      isHead ? 'bg-green-400' : 
                      isSnake ? 'bg-green-500' : 
                      isFood ? 'bg-red-500 rounded-full scale-75' : 
                      'bg-zinc-900'
                    }`}
                  />
                );
              })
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

        {/* Mobile Controls */}
        <div className="w-full max-w-[200px] grid grid-cols-3 gap-2 mt-2">
          <div />
          <button onClick={() => changeDirection({x: 0, y: -1})} className="bg-zinc-800 active:bg-zinc-700 p-4 rounded-xl flex items-center justify-center touch-manipulation">
            <ArrowUp className="text-white" />
          </button>
          <div />
          <button onClick={() => changeDirection({x: -1, y: 0})} className="bg-zinc-800 active:bg-zinc-700 p-4 rounded-xl flex items-center justify-center touch-manipulation">
            <ArrowLeft className="text-white" />
          </button>
          <button onClick={() => changeDirection({x: 0, y: 1})} className="bg-zinc-800 active:bg-zinc-700 p-4 rounded-xl flex items-center justify-center touch-manipulation">
            <ArrowDown className="text-white" />
          </button>
          <button onClick={() => changeDirection({x: 1, y: 0})} className="bg-zinc-800 active:bg-zinc-700 p-4 rounded-xl flex items-center justify-center touch-manipulation">
            <ArrowRight className="text-white" />
          </button>
        </div>
      </div>
    </div>
  );
}
