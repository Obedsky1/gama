"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useGameScale } from "../../hooks/useGameScale";

const GAME_WIDTH = 320;
const GAME_HEIGHT = 480;
const BALL_RADIUS = 5;
const BRICK_SIZE = 40;
const ROWS = 8;
const COLS = 8;

type Brick = {
  id: number;
  x: number;
  y: number;
  value: number;
  type: 'normal' | 'extra_ball';
};

export default function ShootingBall({ isActive }: { isActive: boolean }) {
  const [score, setScore] = useState(0);
  const [ballCount, setBallCount] = useState(1);
  const [bricks, setBricks] = useState<Brick[]>([]);
  const [balls, setBalls] = useState<{ x: number; y: number; dx: number; dy: number; id: number }[]>([]);
  const [isShooting, setIsShooting] = useState(false);
  const [aimAngle, setAimAngle] = useState(Math.PI / 2);
  const [gameOver, setGameOver] = useState(false);
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const idCounter = useRef(0);

  const getNextId = () => {
    idCounter.current += 1;
    return idCounter.current;
  };

  const spawnRow = useCallback((rowY: number) => {
    const newBricks: Brick[] = [];
    for (let c = 0; c < COLS; c++) {
      if (Math.random() < 0.4) {
        newBricks.push({
          id: getNextId(),
          x: c * BRICK_SIZE,
          y: rowY,
          value: Math.floor(Math.random() * 5) + 1 + Math.floor(score / 10),
          type: 'normal'
        });
      } else if (Math.random() < 0.1) {
        newBricks.push({
          id: getNextId(),
          x: c * BRICK_SIZE + BRICK_SIZE / 2,
          y: rowY + BRICK_SIZE / 2,
          value: 1,
          type: 'extra_ball'
        });
      }
    }
    return newBricks;
  }, [score]);

  const initGame = useCallback(() => {
    setBricks(spawnRow(0));
    setScore(0);
    setBallCount(1);
    setBalls([]);
    setIsShooting(false);
    setGameOver(false);
  }, [spawnRow]);

  useEffect(() => {
    setMounted(true);
    initGame();
  }, [initGame]);

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isShooting || gameOver || !isActive) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const dx = x - GAME_WIDTH / 2;
    const dy = y - (GAME_HEIGHT - 20);
    setAimAngle(Math.atan2(dy, dx));
  };

  const handlePointerUp = () => {
    if (isShooting || gameOver || !isActive) return;
    setIsShooting(true);
    
    const dx = Math.cos(aimAngle) * 8;
    const dy = Math.sin(aimAngle) * 8;
    
    // Shoot balls with delay
    let i = 0;
    const interval = setInterval(() => {
      if (i >= ballCount) {
        clearInterval(interval);
        return;
      }
      const newId = getNextId();
      setBalls(prev => [...prev, {
        x: GAME_WIDTH / 2,
        y: GAME_HEIGHT - 20,
        dx,
        dy,
        id: newId
      }]);
      i++;
    }, 100);
  };

  const updateGame = useCallback(() => {
    if (!isShooting || gameOver) return;

    setBalls(prev => {
      const nextBalls = prev.map(b => {
        let { x, y, dx, dy } = b;
        x += dx;
        y += dy;

        // Wall collisions
        if (x < BALL_RADIUS || x > GAME_WIDTH - BALL_RADIUS) dx = -dx;
        if (y < BALL_RADIUS) dy = -dy;
        
        // Brick collisions
        setBricks(currBricks => {
          let hit = false;
          const updated = currBricks.map(brick => {
            if (brick.type === 'normal') {
              if (x > brick.x && x < brick.x + BRICK_SIZE && y > brick.y && y < brick.y + BRICK_SIZE) {
                if (!hit) {
                  hit = true;
                  // Simple collision response
                  if (x < brick.x || x > brick.x + BRICK_SIZE) dx = -dx;
                  else dy = -dy;
                  return { ...brick, value: brick.value - 1 };
                }
              }
            } else if (brick.type === 'extra_ball') {
              const dist = Math.sqrt(Math.pow(x - brick.x, 2) + Math.pow(y - brick.y, 2));
              if (dist < BALL_RADIUS + 10) {
                setBallCount(c => c + 1);
                return { ...brick, value: 0 };
              }
            }
            return brick;
          }).filter(b => b.value > 0);
          return updated;
        });

        return { ...b, x, y, dx, dy };
      }).filter(b => b.y < GAME_HEIGHT);

      if (nextBalls.length === 0 && prev.length > 0) {
        // Round over
        setIsShooting(false);
        setScore(s => s + 1);
        const newRow = spawnRow(0);
        setBricks(curr => {
          const moved = curr.map(b => ({ ...b, y: b.y + BRICK_SIZE }));
          if (moved.some(b => b.y >= GAME_HEIGHT - 60)) {
            setGameOver(true);
            return moved;
          }
          return [...moved, ...newRow];
        });
      }

      return nextBalls;
    });
  }, [isShooting, gameOver, spawnRow]);

  useEffect(() => {
    if (isActive && isShooting && !gameOver) {
      const interval = setInterval(updateGame, 16);
      return () => clearInterval(interval);
    }
  }, [isActive, isShooting, gameOver, updateGame]);

  const scale = useGameScale(GAME_WIDTH, GAME_HEIGHT, 200);

  if (!mounted) return null;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 pb-20 pt-10 px-4 overflow-hidden">
      <div 
        className="flex flex-col items-center transition-transform duration-300"
        style={{ transform: `scale(${scale})` }}
      >
        <div className="w-full max-w-[320px] flex justify-between items-center mb-4">
          <div className="text-white font-bold text-xl">SCORE: {score}</div>
          <div className="text-zinc-400 text-sm">BALLS: {ballCount}</div>
        </div>

        <div 
          ref={containerRef}
          className="relative bg-zinc-950 border-2 border-zinc-700 rounded-lg overflow-hidden touch-none cursor-crosshair"
          style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
        {/* Bricks */}
        {bricks.map(brick => (
          <div 
            key={brick.id}
            className={`absolute flex items-center justify-center font-bold text-xs transition-all ${brick.type === 'extra_ball' ? 'rounded-full bg-white text-black w-5 h-5' : 'rounded-sm bg-indigo-600 text-white'}`}
            style={{ 
              left: brick.x, 
              top: brick.y, 
              width: brick.type === 'extra_ball' ? 20 : BRICK_SIZE - 2, 
              height: brick.type === 'extra_ball' ? 20 : BRICK_SIZE - 2,
              transform: brick.type === 'extra_ball' ? 'translate(10px, 10px)' : 'none'
            }}
          >
            {brick.type === 'normal' ? brick.value : '+'}
          </div>
        ))}

        {/* Balls */}
        {balls.map(ball => (
          <div 
            key={ball.id}
            className="absolute bg-white rounded-full"
            style={{ 
              left: ball.x - BALL_RADIUS, 
              top: ball.y - BALL_RADIUS, 
              width: BALL_RADIUS * 2, 
              height: BALL_RADIUS * 2 
            }}
          />
        ))}

        {/* Aim Line */}
        {!isShooting && !gameOver && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <line 
              x1={GAME_WIDTH / 2} 
              y1={GAME_HEIGHT - 20} 
              x2={GAME_WIDTH / 2 + Math.cos(aimAngle) * 100} 
              y2={GAME_HEIGHT - 20 + Math.sin(aimAngle) * 100} 
              stroke="white" 
              strokeWidth="2" 
              strokeDasharray="4 4"
              opacity="0.5"
            />
          </svg>
        )}

        {/* Shooter */}
        <div 
          className="absolute bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rounded-full"
        />

        {gameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-10">
            <h2 className="text-red-500 text-3xl font-bold mb-4">GAME OVER</h2>
            <button onClick={initGame} className="bg-white text-black px-6 py-2 rounded-full font-bold">
              TRY AGAIN
            </button>
          </div>
        )}
      </div>
      <div className="text-zinc-500 text-xs mt-4 text-center">
        Drag to aim, release to shoot!
      </div>
      </div>
    </div>
  );
}
