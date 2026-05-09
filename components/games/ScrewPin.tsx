"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

const HOLE_RADIUS = 15;
const SCREW_RADIUS = 12;

type Plate = {
  id: number;
  holes: { r: number; c: number }[];
  color: string;
  isCleared: boolean;
};

export default function ScrewPin({ isActive }: { isActive: boolean }) {
  const [screws, setScrews] = useState<{ r: number; c: number }[]>([]);
  const [plates, setPlates] = useState<Plate[]>([]);
  const [selectedScrew, setSelectedScrew] = useState<{ r: number; c: number } | null>(null);
  const [mounted, setMounted] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const ROWS = 6;
  const COLS = 5;

  const initGame = useCallback(() => {
    // Initial screws
    const initialScrews = [
      { r: 1, c: 1 }, { r: 1, c: 3 },
      { r: 3, c: 1 }, { r: 3, c: 3 },
      { r: 5, c: 2 }
    ];

    // Initial plates
    const initialPlates: Plate[] = [
      {
        id: 1,
        holes: [{ r: 1, c: 1 }, { r: 3, c: 1 }],
        color: "rgba(239, 68, 68, 0.8)", // red
        isCleared: false
      },
      {
        id: 2,
        holes: [{ r: 1, c: 3 }, { r: 3, c: 3 }],
        color: "rgba(59, 130, 246, 0.8)", // blue
        isCleared: false
      },
      {
        id: 3,
        holes: [{ r: 3, c: 1 }, { r: 3, c: 3 }, { r: 5, c: 2 }],
        color: "rgba(34, 197, 94, 0.8)", // green
        isCleared: false
      }
    ];

    setScrews(initialScrews);
    setPlates(initialPlates);
    setSelectedScrew(null);
    setGameOver(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    initGame();
  }, [initGame]);

  const handleHoleClick = (r: number, c: number) => {
    if (gameOver || !isActive) return;

    const hasScrew = screws.some(s => s.r === r && s.c === c);

    if (selectedScrew === null) {
      if (hasScrew) {
        setSelectedScrew({ r, c });
      }
    } else {
      if (hasScrew) {
        setSelectedScrew({ r, c });
      } else {
        // Move screw to empty hole
        const newScrews = screws.map(s => 
          (s.r === selectedScrew.r && s.c === selectedScrew.c) ? { r, c } : s
        );
        setScrews(newScrews);
        setSelectedScrew(null);

        // Check plates
        setPlates(currPlates => {
          const updated = currPlates.map(plate => {
            if (plate.isCleared) return plate;
            const isHeld = plate.holes.some(hole => 
              newScrews.some(s => s.r === hole.r && s.c === hole.c)
            );
            return { ...plate, isCleared: !isHeld };
          });
          
          if (updated.every(p => p.isCleared)) {
            setGameOver(true);
          }
          return updated;
        });
      }
    }
  };

  if (!mounted) return null;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 pb-20 pt-10 px-4">
      <div className="w-full max-w-[400px] flex justify-between items-center mb-8">
        <div className="text-white font-bold text-xl">SCREW PUZZLE</div>
        <button onClick={initGame} className="bg-white text-black px-4 py-1 rounded-full font-bold text-sm">
          RESET
        </button>
      </div>

      <div className="relative bg-zinc-800 p-8 rounded-3xl border-4 border-zinc-700 shadow-2xl">
        {/* Plates */}
        <AnimatePresence>
          {plates.map(plate => !plate.isCleared && (
            <motion.div
              key={plate.id}
              exit={{ y: 500, rotate: 20, opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeIn" }}
              className="absolute pointer-events-none z-10"
              style={{
                backgroundColor: plate.color,
                borderRadius: "20px",
                // Calculate bounding box for the plate
                left: Math.min(...plate.holes.map(h => h.c)) * 48 + 32,
                top: Math.min(...plate.holes.map(h => h.r)) * 48 + 32,
                width: (Math.max(...plate.holes.map(h => h.c)) - Math.min(...plate.holes.map(h => h.c))) * 48 + 32,
                height: (Math.max(...plate.holes.map(h => h.r)) - Math.min(...plate.holes.map(h => h.r))) * 48 + 32,
              }}
            />
          ))}
        </AnimatePresence>

        {/* Holes and Screws */}
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${COLS}, 32px)` }}>
          {Array.from({ length: ROWS }).map((_, r) => (
            Array.from({ length: COLS }).map((_, c) => {
              const hasScrew = screws.some(s => s.r === r && s.c === c);
              const isSelected = selectedScrew?.r === r && selectedScrew?.c === c;
              
              return (
                <div 
                  key={`${r}-${c}`}
                  onClick={() => handleHoleClick(r, c)}
                  className="w-8 h-8 rounded-full bg-zinc-950 border-2 border-zinc-900 flex items-center justify-center cursor-pointer relative z-20"
                >
                  {hasScrew && (
                    <motion.div 
                      layoutId={`screw-${screws.findIndex(s => s.r === r && s.c === c)}`}
                      className={`w-6 h-6 rounded-full bg-gradient-to-br from-zinc-300 to-zinc-500 border-2 ${isSelected ? 'border-yellow-400 scale-125 shadow-[0_0_10px_rgba(250,204,21,0.5)]' : 'border-zinc-600'} flex items-center justify-center`}
                    >
                      <div className="w-4 h-[2px] bg-zinc-600 rotate-45" />
                      <div className="absolute w-4 h-[2px] bg-zinc-600 -rotate-45" />
                    </motion.div>
                  )}
                </div>
              );
            })
          ))}
        </div>
      </div>

      {gameOver && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50">
          <h2 className="text-green-500 text-3xl font-bold mb-4">PUZZLE SOLVED!</h2>
          <button onClick={initGame} className="bg-white text-black px-6 py-2 rounded-full font-bold">
            PLAY AGAIN
          </button>
        </div>
      )}

      <div className="text-zinc-500 text-xs mt-12 text-center max-w-[280px]">
        Move screws to empty holes. Plates will fall when they have no screws holding them!
      </div>
    </div>
  );
}
