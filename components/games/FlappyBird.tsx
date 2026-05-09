"use client";

import { useState, useEffect, useCallback } from "react";
import { useGameScale } from "../../hooks/useGameScale";

const GRAVITY = 0.6;
const JUMP = -8;
const PIPE_SPEED = 3;
const PIPE_WIDTH = 50;
const PIPE_SPACING = 200;
const BIRD_SIZE = 30;
const GAME_HEIGHT = 560;
const GAME_WIDTH = 340;

export default function FlappyBird({ isActive }: { isActive: boolean }) {
  const [birdPos, setBirdPos] = useState(GAME_HEIGHT / 2);
  const [birdVelocity, setBirdVelocity] = useState(0);
  const [pipes, setPipes] = useState<{ x: number; topHeight: number }[]>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const resetGame = () => {
    setBirdPos(GAME_HEIGHT / 2);
    setBirdVelocity(0);
    setPipes([]);
    setScore(0);
    setGameOver(false);
    setIsPlaying(true);
  };

  const jump = () => {
    if (!isPlaying && !gameOver) {
      resetGame();
    } else if (isPlaying && !gameOver) {
      setBirdVelocity(JUMP);
    }
  };

  const updateGame = useCallback(() => {
    if (!isPlaying || gameOver) return;

    setBirdPos((prev) => {
      const newPos = prev + birdVelocity;
      if (newPos >= GAME_HEIGHT - BIRD_SIZE || newPos <= 0) {
        setGameOver(true);
        setIsPlaying(false);
      }
      return newPos;
    });

    setBirdVelocity((prev) => prev + GRAVITY);

    setPipes((prevPipes) => {
      let newPipes = prevPipes.map((pipe) => ({ ...pipe, x: pipe.x - PIPE_SPEED }));

      // Remove off-screen pipes
      if (newPipes.length > 0 && newPipes[0].x < -PIPE_WIDTH) {
        newPipes.shift();
        setScore((s) => s + 1);
      }

      // Add new pipes
      if (newPipes.length === 0 || newPipes[newPipes.length - 1].x < GAME_WIDTH - PIPE_SPACING) {
        const minPipeHeight = 50;
        const maxPipeHeight = GAME_HEIGHT - 150 - minPipeHeight;
        const topHeight = Math.floor(Math.random() * (maxPipeHeight - minPipeHeight + 1)) + minPipeHeight;
        newPipes.push({ x: GAME_WIDTH, topHeight });
      }

      // Check collision
      const birdRect = { x: 50, y: birdPos, width: BIRD_SIZE, height: BIRD_SIZE };
      for (const pipe of newPipes) {
        const topPipeRect = { x: pipe.x, y: 0, width: PIPE_WIDTH, height: pipe.topHeight };
        const bottomPipeRect = { x: pipe.x, y: pipe.topHeight + 150, width: PIPE_WIDTH, height: GAME_HEIGHT - pipe.topHeight - 150 };

        if (
          birdRect.x < topPipeRect.x + topPipeRect.width &&
          birdRect.x + birdRect.width > topPipeRect.x &&
          birdRect.y < topPipeRect.y + topPipeRect.height &&
          birdRect.y + birdRect.height > topPipeRect.y
        ) {
          setGameOver(true);
          setIsPlaying(false);
        }

        if (
          birdRect.x < bottomPipeRect.x + bottomPipeRect.width &&
          birdRect.x + birdRect.width > bottomPipeRect.x &&
          birdRect.y < bottomPipeRect.y + bottomPipeRect.height &&
          birdRect.y + birdRect.height > bottomPipeRect.y
        ) {
          setGameOver(true);
          setIsPlaying(false);
        }
      }

      return newPipes;
    });
  }, [birdPos, birdVelocity, isPlaying, gameOver]);

  useEffect(() => {
    if (isActive && isPlaying && !gameOver) {
      const interval = setInterval(updateGame, 20);
      return () => clearInterval(interval);
    }
  }, [isActive, isPlaying, gameOver, updateGame]);

  const scale = useGameScale(GAME_WIDTH, GAME_HEIGHT, 250);

  if (!mounted) return null;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 pb-20 pt-10 px-4 overflow-hidden" onClick={jump}>
      <div 
        className="flex flex-col items-center transition-transform duration-300"
        style={{ transform: `scale(${scale})` }}
      >
        <div className="w-full max-w-[300px] flex justify-between items-center mb-4">
          <div className="text-white font-bold text-xl">SCORE: {score}</div>
          {!isPlaying && !gameOver && (
            <button onClick={(e) => { e.stopPropagation(); resetGame(); }} className="bg-white text-black px-4 py-1 rounded-full font-bold text-sm">
              PLAY
            </button>
          )}
        </div>

        <div 
          className="relative bg-sky-400 border-2 border-zinc-700 rounded-lg overflow-hidden"
          style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}
        >
          {/* Bird */}
          <div 
            className="absolute bg-yellow-400 rounded-full"
            style={{ 
              width: BIRD_SIZE, 
              height: BIRD_SIZE, 
              top: birdPos, 
              left: 50,
              transition: 'top 0.02s linear',
              transform: `rotate(${Math.min(birdVelocity * 3, 90)}deg)`
            }}
          >
            <div className="absolute right-1 top-2 w-2 h-2 bg-white rounded-full">
              <div className="absolute right-0 top-1 w-1 h-1 bg-black rounded-full" />
            </div>
            <div className="absolute -right-2 top-4 w-4 h-2 bg-orange-500 rounded-full" />
          </div>

          {/* Pipes */}
          {pipes.map((pipe, i) => (
            <div key={i}>
              <div 
                className="absolute bg-green-500 border-2 border-green-700"
                style={{
                  left: pipe.x,
                  top: 0,
                  width: PIPE_WIDTH,
                  height: pipe.topHeight,
                }}
              />
              <div 
                className="absolute bg-green-500 border-2 border-green-700"
                style={{
                  left: pipe.x,
                  top: pipe.topHeight + 150,
                  width: PIPE_WIDTH,
                  height: GAME_HEIGHT - pipe.topHeight - 150,
                }}
              />
            </div>
          ))}

          {/* Ground */}
          <div className="absolute bottom-0 w-full h-4 bg-green-800" />

          {gameOver && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-10">
              <h2 className="text-red-500 text-3xl font-bold mb-4">GAME OVER</h2>
              <button onClick={(e) => { e.stopPropagation(); resetGame(); }} className="bg-white text-black px-6 py-2 rounded-full font-bold">
                TRY AGAIN
              </button>
            </div>
          )}
          
          {!isPlaying && !gameOver && (
            <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center z-10">
              <span className="text-white font-bold text-xl animate-pulse">Tap to jump</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
