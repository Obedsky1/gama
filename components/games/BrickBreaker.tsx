"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useGameScale } from "../../hooks/useGameScale";

const GAME_WIDTH = 360;
const GAME_HEIGHT = 500;
const PADDLE_WIDTH = 100;
const PADDLE_HEIGHT = 12;
const BALL_SIZE = 12;
const BRICK_ROWS = 6;
const BRICK_COLS = 7;
const BRICK_WIDTH = 45;
const BRICK_HEIGHT = 22;
const BRICK_PADDING = 5;
const BRICK_OFFSET_TOP = 40;
const BRICK_OFFSET_LEFT = 5;

export default function BrickBreaker({ isActive }: { isActive: boolean }) {
  const [paddleX, setPaddleX] = useState((GAME_WIDTH - PADDLE_WIDTH) / 2);
  const [ball, setBall] = useState({ x: GAME_WIDTH / 2, y: GAME_HEIGHT - 30, dx: 3, dy: -3 });
  const [bricks, setBricks] = useState<{ x: number, y: number, status: number }[]>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const initBricks = useCallback(() => {
    const newBricks = [];
    for (let c = 0; c < BRICK_COLS; c++) {
      for (let r = 0; r < BRICK_ROWS; r++) {
        newBricks.push({
          x: (c * (BRICK_WIDTH + BRICK_PADDING)) + BRICK_OFFSET_LEFT,
          y: (r * (BRICK_HEIGHT + BRICK_PADDING)) + BRICK_OFFSET_TOP,
          status: 1
        });
      }
    }
    return newBricks;
  }, []);

  useEffect(() => {
    setMounted(true);
    setBricks(initBricks());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetGame = () => {
    setPaddleX((GAME_WIDTH - PADDLE_WIDTH) / 2);
    setBall({ x: GAME_WIDTH / 2, y: GAME_HEIGHT - 30, dx: 3, dy: -3 });
    setBricks(initBricks());
    setScore(0);
    setGameOver(false);
    setIsPlaying(true);
  };

  const updateGame = useCallback(() => {
    if (!isPlaying || gameOver) return;

    setBall(prev => {
      let { x, y, dx, dy } = prev;
      let newScore = score;
      const currentBricks = [...bricks];

      // Wall collision
      if (x + dx > GAME_WIDTH - BALL_SIZE || x + dx < 0) dx = -dx;
      if (y + dy < 0) dy = -dy;
      else if (y + dy > GAME_HEIGHT - BALL_SIZE) {
        if (x > paddleX && x < paddleX + PADDLE_WIDTH) {
          dy = -dy;
          dx = 4 * ((x - (paddleX + PADDLE_WIDTH / 2)) / PADDLE_WIDTH);
        } else {
          setGameOver(true);
          setIsPlaying(false);
          return prev;
        }
      }

      // Brick collision
      for (let i = 0; i < currentBricks.length; i++) {
        const b = currentBricks[i];
        if (b.status === 1) {
          if (x > b.x && x < b.x + BRICK_WIDTH && y > b.y && y < b.y + BRICK_HEIGHT) {
            dy = -dy;
            b.status = 0;
            newScore++;
            setScore(newScore);
            if (newScore === BRICK_ROWS * BRICK_COLS) {
              setGameOver(true);
              setIsPlaying(false);
            }
          }
        }
      }
      setBricks(currentBricks);

      return { x: x + dx, y: y + dy, dx, dy };
    });
  }, [isPlaying, gameOver, paddleX, bricks, score]);

  useEffect(() => {
    if (isActive && isPlaying && !gameOver) {
      const interval = setInterval(updateGame, 20);
      return () => clearInterval(interval);
    }
  }, [isActive, isPlaying, gameOver, updateGame]);

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!containerRef.current || !isPlaying || gameOver) return;
    const rect = containerRef.current.getBoundingClientRect();
    const touchX = e.touches[0].clientX - rect.left;
    let newPaddleX = touchX - PADDLE_WIDTH / 2;
    if (newPaddleX < 0) newPaddleX = 0;
    if (newPaddleX > GAME_WIDTH - PADDLE_WIDTH) newPaddleX = GAME_WIDTH - PADDLE_WIDTH;
    setPaddleX(newPaddleX);
  };

  const scale = useGameScale(GAME_WIDTH, GAME_HEIGHT, 250);

  if (!mounted) return null;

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

        <div 
          ref={containerRef}
          className="relative bg-zinc-950 border-2 border-zinc-700 rounded-lg overflow-hidden touch-none"
          style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}
          onTouchMove={handleTouchMove}
        >
        {bricks.map((b, i) => b.status === 1 && (
          <div 
            key={i}
            className="absolute bg-gradient-to-b from-blue-400 to-blue-600 rounded-sm border border-blue-800"
            style={{ left: b.x, top: b.y, width: BRICK_WIDTH, height: BRICK_HEIGHT }}
          />
        ))}
        <div 
          className="absolute bg-white rounded-full"
          style={{ left: paddleX, top: GAME_HEIGHT - PADDLE_HEIGHT - 10, width: PADDLE_WIDTH, height: PADDLE_HEIGHT }}
        />
        <div 
          className="absolute bg-red-500 rounded-full"
          style={{ left: ball.x, top: ball.y, width: BALL_SIZE, height: BALL_SIZE }}
        />
        {gameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-10">
            <h2 className={score === BRICK_ROWS * BRICK_COLS ? "text-green-500 text-3xl font-bold mb-4" : "text-red-500 text-3xl font-bold mb-4"}>
              {score === BRICK_ROWS * BRICK_COLS ? "YOU WIN!" : "GAME OVER"}
            </h2>
            <button onClick={resetGame} className="bg-white text-black px-6 py-2 rounded-full font-bold">
              TRY AGAIN
            </button>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
