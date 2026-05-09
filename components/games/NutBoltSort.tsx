"use client";

import { useState, useEffect, useCallback, useRef } from "react";

const BOLT_CAPACITY = 4;
const COLORS = ["#ef4444", "#3b82f6", "#22c55e", "#eab308"];

export default function NutBoltSort({ isActive }: { isActive: boolean }) {
  const [bolts, setBolts] = useState<string[][]>([]);
  const [selectedBolt, setSelectedBolt] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [mounted, setMounted] = useState(false);

  const initGame = useCallback(() => {
    const allNuts: string[] = [];
    COLORS.forEach(c => {
      for (let i = 0; i < BOLT_CAPACITY; i++) allNuts.push(c);
    });
    
    // Shuffle
    for (let i = allNuts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allNuts[i], allNuts[j]] = [allNuts[j], allNuts[i]];
    }

    const newBolts: string[][] = [];
    for (let i = 0; i < COLORS.length; i++) {
      newBolts.push(allNuts.splice(0, BOLT_CAPACITY));
    }
    // Add 2 empty bolts
    newBolts.push([], []);
    
    setBolts(newBolts);
    setSelectedBolt(null);
    setMoves(0);
    setGameOver(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    initGame();
  }, [initGame]);

  const checkWin = (currentBolts: string[][]) => {
    for (const bolt of currentBolts) {
      if (bolt.length > 0) {
        if (bolt.length !== BOLT_CAPACITY) return false;
        const firstColor = bolt[0];
        if (!bolt.every(c => c === firstColor)) return false;
      }
    }
    return true;
  };

  const handleBoltClick = (index: number) => {
    if (gameOver || !isActive) return;

    if (selectedBolt === null) {
      if (bolts[index].length > 0) {
        setSelectedBolt(index);
      }
    } else {
      if (selectedBolt === index) {
        setSelectedBolt(null);
        return;
      }

      const sourceBolt = [...bolts[selectedBolt]];
      const targetBolt = [...bolts[index]];

      if (targetBolt.length === BOLT_CAPACITY) {
        setSelectedBolt(null);
        return;
      }

      const nutToMove = sourceBolt[sourceBolt.length - 1];
      
      if (targetBolt.length === 0 || targetBolt[targetBolt.length - 1] === nutToMove) {
        // Move all nuts of the same color that are on top
        let countToMove = 0;
        for (let i = sourceBolt.length - 1; i >= 0; i--) {
          if (sourceBolt[i] === nutToMove) countToMove++;
          else break;
        }

        const spaceInTarget = BOLT_CAPACITY - targetBolt.length;
        const actualMoveCount = Math.min(countToMove, spaceInTarget);

        for (let i = 0; i < actualMoveCount; i++) {
          targetBolt.push(sourceBolt.pop()!);
        }

        const newBolts = [...bolts];
        newBolts[selectedBolt] = sourceBolt;
        newBolts[index] = targetBolt;

        setBolts(newBolts);
        setMoves(m => m + 1);
        setSelectedBolt(null);

        if (checkWin(newBolts)) {
          setGameOver(true);
        }
      } else {
        setSelectedBolt(null);
      }
    }
  };

  if (!mounted) return null;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 pb-20 pt-10 px-4">
      <div className="w-full max-w-[400px] flex justify-between items-center mb-8">
        <div className="text-white font-bold text-xl">MOVES: {moves}</div>
        <button onClick={initGame} className="bg-white text-black px-4 py-1 rounded-full font-bold text-sm">
          RESTART
        </button>
      </div>

      <div className="grid grid-cols-3 gap-y-12 gap-x-4 w-full max-w-[400px] justify-items-center">
        {bolts.map((bolt, i) => (
          <div 
            key={i}
            onClick={() => handleBoltClick(i)}
            className={`relative w-12 h-40 flex flex-col-reverse items-center cursor-pointer transition-transform ${
              selectedBolt === i ? '-translate-y-4' : ''
            }`}
          >
            {/* Bolt Stem */}
            <div className="absolute bottom-0 w-3 h-full bg-gradient-to-r from-zinc-600 to-zinc-400 rounded-t-full border-x border-zinc-700" />
            
            {/* Bolt Base */}
            <div className="absolute -bottom-2 w-16 h-4 bg-zinc-800 rounded-lg border-b-4 border-zinc-950" />

            {/* Nuts */}
            <div className="flex flex-col-reverse items-center w-full z-10">
              {bolt.map((color, j) => (
                <div 
                  key={j} 
                  className="w-12 h-8 rounded-md border-y-2 border-black/20 shadow-lg relative flex items-center justify-center"
                  style={{ backgroundColor: color }}
                >
                  <div className="w-4 h-4 bg-zinc-900/30 rounded-full border border-white/10" />
                  {/* Nut threading effect */}
                  <div className="absolute inset-x-0 top-1/2 h-[1px] bg-white/10" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {gameOver && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50">
          <h2 className="text-green-500 text-3xl font-bold mb-4">SORTED!</h2>
          <button onClick={initGame} className="bg-white text-black px-6 py-2 rounded-full font-bold">
            NEXT LEVEL
          </button>
        </div>
      )}
      
      <div className="text-zinc-500 text-xs mt-12 text-center">
        Tap a bolt to select its top nut, then tap another bolt to move it.
      </div>
    </div>
  );
}
