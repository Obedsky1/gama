"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useGameScale } from "../../hooks/useGameScale";

const GAME_WIDTH = 340;
const GAME_HEIGHT = 520;
const BUBBLE_RADIUS = 18;
const COLORS = ["#ef4444", "#3b82f6", "#22c55e", "#eab308", "#a855f7"];

export default function ZumbaPop({ isActive }: { isActive: boolean }) {
  const [score, setScore] = useState(0);
  const [bubbles, setBubbles] = useState<{ x: number; y: number; color: string; id: number }[]>([]);
  const [cannonColor, setCannonColor] = useState(COLORS[0]);
  const [nextColor, setNextColor] = useState(COLORS[1]);
  const [flyingBubbles, setFlyingBubbles] = useState<{ x: number; y: number; dx: number; dy: number; color: string; id: number }[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const idCounter = useRef(0);

  const getNextId = () => {
    idCounter.current += 1;
    return idCounter.current;
  };

  const initBubbles = useCallback(() => {
    const newBubbles = [];
    const rows = 5;
    const cols = Math.floor(GAME_WIDTH / (BUBBLE_RADIUS * 2));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        newBubbles.push({
          x: c * BUBBLE_RADIUS * 2 + BUBBLE_RADIUS + (r % 2 === 0 ? 0 : BUBBLE_RADIUS),
          y: r * BUBBLE_RADIUS * 1.8 + BUBBLE_RADIUS,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          id: getNextId()
        });
      }
    }
    setBubbles(newBubbles);
    setGameOver(false);
    setScore(0);
    setCannonColor(COLORS[Math.floor(Math.random() * COLORS.length)]);
    setNextColor(COLORS[Math.floor(Math.random() * COLORS.length)]);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    initBubbles();
  }, [initBubbles]);

  const shoot = (e: React.MouseEvent | React.TouchEvent) => {
    if (gameOver || !isActive || flyingBubbles.length > 0) return;
    
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const targetX = clientX - rect.left;
    const targetY = clientY - rect.top;
    
    const dx = targetX - GAME_WIDTH / 2;
    const dy = targetY - (GAME_HEIGHT - 30);
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    const speed = 15;
    setFlyingBubbles([{
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT - 30,
      dx: (dx / dist) * speed,
      dy: (dy / dist) * speed,
      color: cannonColor,
      id: getNextId()
    }]);
    
    setCannonColor(nextColor);
    setNextColor(COLORS[Math.floor(Math.random() * COLORS.length)]);
  };

  const updateGame = useCallback(() => {
    if (gameOver) return;

    setFlyingBubbles(prev => {
      if (prev.length === 0) return prev;
      const b = { ...prev[0] };
      b.x += b.dx;
      b.y += b.dy;

      // Wall bounce
      if (b.x < BUBBLE_RADIUS || b.x > GAME_WIDTH - BUBBLE_RADIUS) b.dx = -b.dx;
      if (b.y < BUBBLE_RADIUS) {
        // Hit top
        return [];
      }

      // Collision with other bubbles
      let collided = false;
      for (const target of bubbles) {
        const dist = Math.sqrt(Math.pow(b.x - target.x, 2) + Math.pow(b.y - target.y, 2));
        if (dist < BUBBLE_RADIUS * 1.8) {
          collided = true;
          break;
        }
      }

      if (collided) {
        const newBubble = { x: b.x, y: b.y, color: b.color, id: b.id };
        setBubbles(curr => {
          const next = [...curr, newBubble];
          
          // Simple match logic: find neighbors with same color
          const matches = [newBubble];
          let checked = 0;
          while (checked < matches.length) {
            const current = matches[checked];
            next.forEach(other => {
              if (!matches.includes(other) && other.color === current.color) {
                const d = Math.sqrt(Math.pow(current.x - other.x, 2) + Math.pow(current.y - other.y, 2));
                if (d < BUBBLE_RADIUS * 2.5) {
                  matches.push(other);
                }
              }
            });
            checked++;
          }

          if (matches.length >= 3) {
            setScore(s => s + matches.length * 10);
            const filtered = next.filter(bubble => !matches.includes(bubble));
            if (filtered.length === 0) {
               setTimeout(initBubbles, 1000);
            }
            return filtered;
          }
          
          if (newBubble.y > GAME_HEIGHT - 80) {
            setGameOver(true);
          }
          
          return next;
        });
        return [];
      }

      return [b];
    });
  }, [bubbles, gameOver, initBubbles]);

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
          <div className="text-white font-bold text-xl">SCORE: {score}</div>
          <button onClick={initBubbles} className="bg-white text-black px-4 py-1 rounded-full font-bold text-sm">
            RESTART
          </button>
        </div>

        <div 
          ref={containerRef}
          className="relative bg-zinc-950 border-2 border-zinc-700 rounded-lg overflow-hidden touch-none cursor-crosshair"
          style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}
          onMouseDown={shoot}
        >
        {/* Bubbles */}
        {bubbles.map(b => (
          <div 
            key={b.id}
            className="absolute rounded-full border border-black/20 shadow-inner"
            style={{ 
              left: b.x - BUBBLE_RADIUS, 
              top: b.y - BUBBLE_RADIUS, 
              width: BUBBLE_RADIUS * 2, 
              height: BUBBLE_RADIUS * 2,
              backgroundColor: b.color
            }}
          >
            <div className="absolute top-1 left-1 w-2 h-2 bg-white/30 rounded-full" />
          </div>
        ))}

        {/* Flying Bubbles */}
        {flyingBubbles.map(b => (
          <div 
            key={b.id}
            className="absolute rounded-full border border-black/20 shadow-inner"
            style={{ 
              left: b.x - BUBBLE_RADIUS, 
              top: b.y - BUBBLE_RADIUS, 
              width: BUBBLE_RADIUS * 2, 
              height: BUBBLE_RADIUS * 2,
              backgroundColor: b.color
            }}
          >
            <div className="absolute top-1 left-1 w-2 h-2 bg-white/30 rounded-full" />
          </div>
        ))}

        {/* Cannon */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-20 h-20 bg-zinc-800 rounded-t-full flex items-center justify-center">
          <div 
            className="w-10 h-10 rounded-full border-4 border-white/20 shadow-lg"
            style={{ backgroundColor: cannonColor }}
          />
          <div 
            className="absolute -right-4 bottom-4 w-6 h-6 rounded-full border-2 border-white/10 opacity-50"
            style={{ backgroundColor: nextColor }}
          />
        </div>

        {gameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-10">
            <h2 className="text-red-500 text-3xl font-bold mb-4">GAME OVER</h2>
            <button onClick={initBubbles} className="bg-white text-black px-6 py-2 rounded-full font-bold">
              TRY AGAIN
            </button>
          </div>
        )}
      </div>
      <div className="text-zinc-500 text-xs mt-4 text-center">
        Tap to shoot bubbles. Match 3 or more of the same color!
      </div>
      </div>
    </div>
  );
}
