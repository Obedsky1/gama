"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useGameScale } from "../../hooks/useGameScale";

const GAME_WIDTH = 300;
const GAME_HEIGHT = 500;
const BALL_RADIUS = 10;
const HOLE_RADIUS = 20;

type Ball = {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
  isPocketed: boolean;
};

export default function PoolShoot({ isActive }: { isActive: boolean }) {
  const [balls, setBalls] = useState<Ball[]>([]);
  const [cueBall, setCueBall] = useState<Ball>({ id: 0, x: 150, y: 400, dx: 0, dy: 0, color: "white", isPocketed: false });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [dragEnd, setDragEnd] = useState({ x: 0, y: 0 });
  const [mounted, setMounted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const initGame = useCallback(() => {
    const initialBalls: Ball[] = [
      { id: 1, x: 150, y: 150, dx: 0, dy: 0, color: "red", isPocketed: false },
      { id: 2, x: 135, y: 130, dx: 0, dy: 0, color: "yellow", isPocketed: false },
      { id: 3, x: 165, y: 130, dx: 0, dy: 0, color: "blue", isPocketed: false },
      { id: 4, x: 120, y: 110, dx: 0, dy: 0, color: "green", isPocketed: false },
      { id: 5, x: 150, y: 110, dx: 0, dy: 0, color: "purple", isPocketed: false },
      { id: 6, x: 180, y: 110, dx: 0, dy: 0, color: "orange", isPocketed: false },
    ];
    setBalls(initialBalls);
    setCueBall({ id: 0, x: 150, y: 400, dx: 0, dy: 0, color: "white", isPocketed: false });
    setGameOver(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    initGame();
  }, [initGame]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (gameOver || !isActive || cueBall.dx !== 0 || cueBall.dy !== 0) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const dist = Math.sqrt(Math.pow(x - cueBall.x, 2) + Math.pow(y - cueBall.y, 2));
    if (dist < BALL_RADIUS * 2) {
      setIsDragging(true);
      setDragStart({ x: cueBall.x, y: cueBall.y });
      setDragEnd({ x, y });
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setDragEnd({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    
    const dx = (dragStart.x - dragEnd.x) * 0.15;
    const dy = (dragStart.y - dragEnd.y) * 0.15;
    
    setCueBall(prev => ({ ...prev, dx, dy }));
  };

  const updateGame = useCallback(() => {
    if (gameOver) return;

    const allBalls = [cueBall, ...balls.filter(b => !b.isPocketed)];
    let anyMoving = false;

    const nextBalls = allBalls.map(b => {
      let { x, y, dx, dy } = b;
      if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) {
        dx = 0;
        dy = 0;
      } else {
        anyMoving = true;
        x += dx;
        y += dy;
        dx *= 0.98; // Friction
        dy *= 0.98;

        // Wall collisions
        if (x < BALL_RADIUS || x > GAME_WIDTH - BALL_RADIUS) dx = -dx;
        if (y < BALL_RADIUS || y > GAME_HEIGHT - BALL_RADIUS) dy = -dy;

        // Pocket check
        const pockets = [
          { x: 0, y: 0 }, { x: GAME_WIDTH, y: 0 },
          { x: 0, y: GAME_HEIGHT / 2 }, { x: GAME_WIDTH, y: GAME_HEIGHT / 2 },
          { x: 0, y: GAME_HEIGHT }, { x: GAME_WIDTH, y: GAME_HEIGHT }
        ];
        for (const p of pockets) {
          const dist = Math.sqrt(Math.pow(x - p.x, 2) + Math.pow(y - p.y, 2));
          if (dist < HOLE_RADIUS) {
            if (b.id === 0) {
              // Cue ball pocketed - reset
              return { ...b, x: 150, y: 400, dx: 0, dy: 0, isPocketed: false };
            }
            return { ...b, isPocketed: true };
          }
        }
      }
      return { ...b, x, y, dx, dy };
    });

    // Ball-to-ball collisions
    for (let i = 0; i < nextBalls.length; i++) {
      for (let j = i + 1; j < nextBalls.length; j++) {
        const b1 = nextBalls[i];
        const b2 = nextBalls[j];
        if (b1.isPocketed || b2.isPocketed) continue;

        const dist = Math.sqrt(Math.pow(b1.x - b2.x, 2) + Math.pow(b1.y - b2.y, 2));
        if (dist < BALL_RADIUS * 2) {
          // Simple elastic collision
          const tempDx = b1.dx;
          const tempDy = b1.dy;
          nextBalls[i].dx = b2.dx;
          nextBalls[i].dy = b2.dy;
          nextBalls[j].dx = tempDx;
          nextBalls[j].dy = tempDy;
          
          // Separate balls to prevent sticking
          const overlap = BALL_RADIUS * 2 - dist;
          const angle = Math.atan2(b2.y - b1.y, b2.x - b1.x);
          nextBalls[i].x -= Math.cos(angle) * overlap / 2;
          nextBalls[i].y -= Math.sin(angle) * overlap / 2;
          nextBalls[j].x += Math.cos(angle) * overlap / 2;
          nextBalls[j].y += Math.sin(angle) * overlap / 2;
        }
      }
    }

    const newCueBall = nextBalls.find(b => b.id === 0)!;
    const newOtherBalls = nextBalls.filter(b => b.id !== 0);
    
    setCueBall(newCueBall);
    setBalls(prev => {
      const updated = prev.map(pb => {
        const nb = newOtherBalls.find(b => b.id === pb.id);
        return nb || pb;
      });
      if (updated.every(b => b.isPocketed)) {
        setGameOver(true);
      }
      return updated;
    });
  }, [cueBall, balls, gameOver]);

  useEffect(() => {
    if (isActive && !gameOver) {
      const interval = setInterval(updateGame, 16);
      return () => clearInterval(interval);
    }
  }, [isActive, gameOver, updateGame]);

  const scale = useGameScale(GAME_WIDTH, GAME_HEIGHT, 250);

  if (!mounted) return null;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 pb-20 pt-10 px-4 overflow-hidden">
      <div 
        className="flex flex-col items-center transition-transform duration-300"
        style={{ transform: `scale(${scale})` }}
      >
        <div className="w-full max-w-[300px] flex justify-between items-center mb-4">
          <div className="text-white font-bold text-xl">POOL SHOOT</div>
          <button onClick={initGame} className="bg-white text-black px-4 py-1 rounded-full font-bold text-sm">
            RESTART
          </button>
        </div>

        <div 
          ref={containerRef}
          className="relative bg-emerald-800 border-8 border-amber-900 rounded-lg overflow-hidden touch-none cursor-crosshair"
          style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
        {/* Pockets */}
        {[
          { x: 0, y: 0 }, { x: GAME_WIDTH, y: 0 },
          { x: 0, y: GAME_HEIGHT / 2 }, { x: GAME_WIDTH, y: GAME_HEIGHT / 2 },
          { x: 0, y: GAME_HEIGHT }, { x: GAME_WIDTH, y: GAME_HEIGHT }
        ].map((p, i) => (
          <div 
            key={i}
            className="absolute bg-zinc-950 rounded-full"
            style={{ 
              left: p.x - HOLE_RADIUS, 
              top: p.y - HOLE_RADIUS, 
              width: HOLE_RADIUS * 2, 
              height: HOLE_RADIUS * 2 
            }}
          />
        ))}

        {/* Balls */}
        {balls.map(b => !b.isPocketed && (
          <div 
            key={b.id}
            className="absolute rounded-full border border-black/20 shadow-md"
            style={{ 
              left: b.x - BALL_RADIUS, 
              top: b.y - BALL_RADIUS, 
              width: BALL_RADIUS * 2, 
              height: BALL_RADIUS * 2,
              backgroundColor: b.color
            }}
          >
            <div className="absolute top-1 left-1 w-2 h-2 bg-white/30 rounded-full" />
          </div>
        ))}

        {/* Cue Ball */}
        <div 
          className="absolute bg-white rounded-full border border-black/20 shadow-md"
          style={{ 
            left: cueBall.x - BALL_RADIUS, 
            top: cueBall.y - BALL_RADIUS, 
            width: BALL_RADIUS * 2, 
            height: BALL_RADIUS * 2 
          }}
        >
          <div className="absolute top-1 left-1 w-2 h-2 bg-black/10 rounded-full" />
        </div>

        {/* Drag Line */}
        {isDragging && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <line 
              x1={dragStart.x} 
              y1={dragStart.y} 
              x2={dragEnd.x} 
              y2={dragEnd.y} 
              stroke="white" 
              strokeWidth="2" 
              strokeDasharray="4 4"
            />
          </svg>
        )}

        {gameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-10">
            <h2 className="text-green-500 text-3xl font-bold mb-4">TABLE CLEARED!</h2>
            <button onClick={initGame} className="bg-white text-black px-6 py-2 rounded-full font-bold">
              PLAY AGAIN
            </button>
          </div>
        )}
      </div>
      <div className="text-zinc-500 text-xs mt-4 text-center">
        Drag back from the white ball to aim and shoot!
      </div>
      </div>
    </div>
  );
}
