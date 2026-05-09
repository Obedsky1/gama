"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useGameScale } from "../../hooks/useGameScale";

const LOG_SIZE = 180;
const KNIFE_WIDTH = 12;
const KNIFE_HEIGHT = 60;

export default function KnifeHit({ isActive }: { isActive: boolean }) {
  const [score, setScore] = useState(0);
  const [knivesLeft, setKnivesLeft] = useState(7);
  const [rotation, setRotation] = useState(0);
  const [knivesInLog, setKnivesInLog] = useState<number[]>([]);
  const [flyingKnives, setFlyingKnives] = useState<{ id: number; y: number }[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [logSpeed, setLogSpeed] = useState(2);
  const [isVibrating, setIsVibrating] = useState(false);
  const idCounter = useRef(0);

  const getNextId = () => {
    idCounter.current += 1;
    return idCounter.current;
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const resetGame = useCallback(() => {
    setScore(0);
    setKnivesLeft(7);
    setKnivesInLog([]);
    setFlyingKnives([]);
    setGameOver(false);
    setLogSpeed(2);
  }, []);

  const throwKnife = () => {
    if (gameOver || knivesLeft <= 0 || !isActive) return;
    const newId = getNextId();
    setFlyingKnives(prev => [...prev, { id: newId, y: 300 }]);
    setKnivesLeft(prev => prev - 1);
  };

  const updateGame = useCallback(() => {
    if (gameOver) return;

    // Rotate log
    setRotation(prev => (prev + logSpeed) % 360);

    // Update flying knives
    setFlyingKnives(prev => {
      const next = prev.map(k => ({ ...k, y: k.y - 20 }));
      
      const hitting = next.filter(k => k.y <= LOG_SIZE / 2 + 20);
      const stillFlying = next.filter(k => k.y > LOG_SIZE / 2 + 20);

      if (hitting.length > 0) {
        hitting.forEach(k => {
          // Calculate relative angle to log
          // Since the log is rotating, we need to store the angle it hit at
          // relative to the log's current rotation
          const hitAngle = (360 - rotation + 90) % 360;
          
          // Check collision with existing knives
          const collision = knivesInLog.some(angle => {
            const diff = Math.abs(angle - hitAngle);
            return diff < 15 || diff > 345;
          });

          if (collision) {
            setGameOver(true);
            setIsVibrating(true);
            setTimeout(() => setIsVibrating(false), 500);
          } else {
            setKnivesInLog(prevKnives => [...prevKnives, hitAngle]);
            setScore(s => s + 1);
            if (knivesLeft === 0 && stillFlying.length === 0) {
              // Level up?
              setTimeout(() => {
                setKnivesInLog([]);
                setKnivesLeft(7 + Math.floor(score / 10));
                setLogSpeed(prev => prev + 0.5);
              }, 500);
            }
          }
        });
      }

      return stillFlying;
    });
  }, [gameOver, logSpeed, rotation, knivesInLog, knivesLeft, score]);

  useEffect(() => {
    if (isActive && !gameOver) {
      const interval = setInterval(updateGame, 16);
      return () => clearInterval(interval);
    }
  }, [isActive, gameOver, updateGame]);

  const scale = useGameScale(300, 450, 250);

  if (!mounted) return null;

  return (
    <div 
      className={`w-full h-full flex flex-col items-center justify-center bg-zinc-900 pb-20 pt-10 px-4 touch-none select-none overflow-hidden ${isVibrating ? 'animate-shake' : ''}`}
      onClick={throwKnife}
    >
      <div 
        className="flex flex-col items-center transition-transform duration-300"
        style={{ transform: `scale(${scale})` }}
      >
        <div className="w-full max-w-[300px] flex justify-between items-center mb-12">
          <div className="text-white font-bold text-2xl">SCORE: {score}</div>
          <div className="flex flex-col items-end">
            <div className="text-zinc-400 text-xs mb-1">KNIVES</div>
            <div className="flex gap-1">
              {Array.from({ length: knivesLeft }).map((_, i) => (
                <div key={i} className="w-2 h-6 bg-white rounded-full" />
              ))}
            </div>
          </div>
        </div>

        <div className="relative flex flex-col items-center justify-center w-full h-[450px]">
        {/* Log */}
        <div 
          className="relative w-[180px] h-[180px] bg-amber-900 rounded-full border-8 border-amber-950 flex items-center justify-center shadow-2xl z-20"
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          <div className="w-full h-full rounded-full border-4 border-amber-800/50 flex items-center justify-center">
             <div className="w-4 h-4 bg-amber-950 rounded-full" />
          </div>
          
          {/* Knives in log */}
          {knivesInLog.map((angle, i) => (
            <div 
              key={i}
              className="absolute bg-zinc-300 w-[10px] h-[60px] rounded-b-lg border-x border-zinc-400"
              style={{ 
                transform: `rotate(${angle}deg) translateY(85px)`,
                transformOrigin: 'top center'
              }}
            >
              <div className="absolute top-0 w-full h-1/3 bg-zinc-500 rounded-t-sm" />
            </div>
          ))}
        </div>

        {/* Flying Knives */}
        <AnimatePresence>
          {flyingKnives.map(knife => (
            <motion.div
              key={knife.id}
              initial={{ y: 300, opacity: 1 }}
              animate={{ y: knife.y }}
              exit={{ opacity: 0 }}
              className="absolute bg-zinc-300 w-[10px] h-[50px] rounded-t-lg border-x border-zinc-400 z-10"
            >
               <div className="absolute bottom-0 w-full h-1/3 bg-zinc-500 rounded-b-sm" />
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Ready Knife */}
        {!gameOver && knivesLeft > 0 && flyingKnives.length === 0 && (
          <div className="absolute bottom-10 bg-zinc-300 w-[10px] h-[50px] rounded-t-lg border-x border-zinc-400 opacity-50">
             <div className="absolute bottom-0 w-full h-1/3 bg-zinc-500 rounded-b-sm" />
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50 rounded-2xl">
            <h2 className="text-red-500 text-4xl font-bold mb-6">CRASHED!</h2>
            <button 
              onClick={(e) => { e.stopPropagation(); resetGame(); }} 
              className="bg-white text-black px-8 py-3 rounded-full font-bold text-lg hover:scale-105 transition-transform"
            >
              RETRY
            </button>
          </div>
        )}
      </div>

      <div className="mt-8 text-zinc-500 font-medium animate-pulse">
        TAP TO THROW
      </div>
      </div>

      <style jsx global>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.1s ease-in-out 0s 5;
        }
      `}</style>
    </div>
  );
}
