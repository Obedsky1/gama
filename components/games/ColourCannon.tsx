"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useGameScale } from "../../hooks/useGameScale";

const GAME_WIDTH = 320;
const GAME_HEIGHT = 480;
const CANNON_SIZE = 60;
const BALL_RADIUS = 10;
const TARGET_RADIUS = 20;
const COLORS = ["#ef4444", "#3b82f6", "#22c55e", "#eab308"];

export default function ColourCannon({ isActive }: { isActive: boolean }) {
  const [score, setScore] = useState(0);
  const [cannonColor, setCannonColor] = useState(COLORS[0]);
  const [targets, setTargets] = useState<{ x: number; y: number; color: string; id: number }[]>([]);
  const [balls, setBalls] = useState<{ x: number; y: number; dx: number; dy: number; color: string; id: number }[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const idCounter = useRef(0);

  const getNextId = () => {
    idCounter.current += 1;
    return idCounter.current;
  };

  const spawnTarget = useCallback(() => {
    return {
      x: Math.random() * (GAME_WIDTH - TARGET_RADIUS * 2) + TARGET_RADIUS,
      y: -TARGET_RADIUS,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      id: getNextId()
    };
  }, []);

  const initGame = useCallback(() => {
    setTargets([spawnTarget(), spawnTarget()]);
    setScore(0);
    setBalls([]);
    setCannonColor(COLORS[Math.floor(Math.random() * COLORS.length)]);
    setGameOver(false);
  }, [spawnTarget]);

  useEffect(() => {
    setMounted(true);
    initGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shoot = (e: React.MouseEvent | React.TouchEvent) => {
    if (gameOver || !isActive) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const targetX = clientX - rect.left;
    const targetY = clientY - rect.top;

    const dx = targetX - GAME_WIDTH / 2;
    const dy = targetY - (GAME_HEIGHT - 40);
    const dist = Math.sqrt(dx * dx + dy * dy);

    const speed = 12;
    setBalls(prev => [...prev, {
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT - 40,
      dx: (dx / dist) * speed,
      dy: (dy / dist) * speed,
      color: cannonColor,
      id: getNextId()
    }]);

    setCannonColor(COLORS[Math.floor(Math.random() * COLORS.length)]);
  };

  const updateGame = useCallback(() => {
    if (gameOver) return;

    // Update targets
    setTargets(prev => {
      const next = prev.map(t => ({ ...t, y: t.y + 1.5 }));
      if (next.some(t => t.y > GAME_HEIGHT)) {
        setGameOver(true);
      }
      return next;
    });

    if (Math.random() < 0.02) {
      setTargets(prev => {
        if (prev.length < 5) {
          return [...prev, spawnTarget()];
        }
        return prev;
      });
    }

    // Update balls
    setBalls(prev => {
      const next = prev.map(b => ({ ...b, x: b.x + b.dx, y: b.y + b.dy }));
      const stillIn = next.filter(b => b.x > 0 && b.x < GAME_WIDTH && b.y > 0 && b.y < GAME_HEIGHT);
      
      // Collision detection
      setTargets(currTargets => {
        const updated = currTargets.filter(t => {
          const hit = stillIn.find(b => {
            const dist = Math.sqrt(Math.pow(b.x - t.x, 2) + Math.pow(b.y - t.y, 2));
            return dist < BALL_RADIUS + TARGET_RADIUS && b.color === t.color;
          });
          if (hit) {
            setScore(s => s + 10);
            return false;
          }
          return true;
        });
        return updated;
      });

      return stillIn;
    });
  }, [gameOver, spawnTarget]);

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
        <div className="w-full max-w-[320px] flex justify-between items-center mb-4">
          <div className="text-white font-bold text-xl">SCORE: {score}</div>
          <button onClick={initGame} className="bg-white text-black px-4 py-1 rounded-full font-bold text-sm">
            RESTART
          </button>
        </div>

        <div 
          ref={containerRef}
          className="relative bg-zinc-950 border-2 border-zinc-700 rounded-lg overflow-hidden touch-none"
          style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}
          onMouseDown={shoot}
        >
        {/* Targets */}
        {targets.map(t => (
          <div 
            key={t.id}
            className="absolute rounded-full border-4 border-white/20 shadow-lg flex items-center justify-center"
            style={{ 
              left: t.x - TARGET_RADIUS, 
              top: t.y - TARGET_RADIUS, 
              width: TARGET_RADIUS * 2, 
              height: TARGET_RADIUS * 2,
              backgroundColor: t.color
            }}
          >
            <div className="w-4 h-4 rounded-full bg-white/20" />
          </div>
        ))}

        {/* Balls */}
        {balls.map(b => (
          <div 
            key={b.id}
            className="absolute rounded-full shadow-md"
            style={{ 
              left: b.x - BALL_RADIUS, 
              top: b.y - BALL_RADIUS, 
              width: BALL_RADIUS * 2, 
              height: BALL_RADIUS * 2,
              backgroundColor: b.color
            }}
          />
        ))}

        {/* Cannon */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-20 h-20 bg-zinc-800 rounded-t-full flex items-center justify-center">
          <div 
            className="w-12 h-12 rounded-full border-4 border-white/30 shadow-xl"
            style={{ backgroundColor: cannonColor }}
          />
        </div>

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
        Tap to shoot! Match ball color with target color.
      </div>
      </div>
    </div>
  );
}
