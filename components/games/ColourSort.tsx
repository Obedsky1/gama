"use client";

import { useState, useEffect, useCallback } from "react";

const COLORS = ["bg-red-500", "bg-blue-500", "bg-green-500", "bg-yellow-500"];
const TUBE_CAPACITY = 4;

export default function ColourSort({ isActive }: { isActive: boolean }) {
  const [tubes, setTubes] = useState<string[][]>([]);
  const [selectedTube, setSelectedTube] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [mounted, setMounted] = useState(false);

  const initGame = useCallback(() => {
    const allColors: string[] = [];
    COLORS.forEach(c => {
      for (let i = 0; i < TUBE_CAPACITY; i++) allColors.push(c);
    });
    allColors.sort(() => Math.random() - 0.5);

    const newTubes: string[][] = [[], []];
    for (let i = 0; i < COLORS.length; i++) {
      newTubes.unshift(allColors.splice(0, TUBE_CAPACITY));
    }
    setTubes(newTubes);
    setSelectedTube(null);
    setMoves(0);
    setGameOver(false);
  }, []);

  useEffect(() => {
    setMounted(true);
    initGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkWin = (currentTubes: string[][]) => {
    for (const tube of currentTubes) {
      if (tube.length > 0) {
        if (tube.length !== TUBE_CAPACITY) return false;
        const firstColor = tube[0];
        if (!tube.every(c => c === firstColor)) return false;
      }
    }
    return true;
  };

  const handleTubeClick = (index: number) => {
    if (gameOver || !isActive) return;

    if (selectedTube === null) {
      if (tubes[index].length > 0) {
        setSelectedTube(index);
      }
    } else {
      if (selectedTube === index) {
        setSelectedTube(null);
        return;
      }

      const sourceTube = [...tubes[selectedTube]];
      const targetTube = [...tubes[index]];

      if (targetTube.length === TUBE_CAPACITY) {
        setSelectedTube(null);
        return;
      }

      const colorToMove = sourceTube[sourceTube.length - 1];
      
      if (targetTube.length === 0 || targetTube[targetTube.length - 1] === colorToMove) {
        let countToMove = 0;
        for (let i = sourceTube.length - 1; i >= 0; i--) {
          if (sourceTube[i] === colorToMove) countToMove++;
          else break;
        }

        const spaceInTarget = TUBE_CAPACITY - targetTube.length;
        const actualMoveCount = Math.min(countToMove, spaceInTarget);

        for (let i = 0; i < actualMoveCount; i++) {
          const popped = sourceTube.pop();
          if (popped) targetTube.push(popped);
        }

        const newTubes = [...tubes];
        newTubes[selectedTube] = sourceTube;
        newTubes[index] = targetTube;

        setTubes(newTubes);
        setMoves(m => m + 1);
        setSelectedTube(null);

        if (checkWin(newTubes)) {
          setGameOver(true);
        }
      } else {
        setSelectedTube(null);
      }
    }
  };

  if (!mounted) return null;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 pb-20 pt-10 px-4">
      <div className="w-full max-w-[400px] flex justify-between items-center mb-6">
        <div className="text-white font-bold text-xl">MOVES: {moves}</div>
        <button onClick={initGame} className="bg-white text-black px-4 py-1 rounded-full font-bold text-sm">
          RESTART
        </button>
      </div>

      <div className="grid grid-cols-3 gap-6 w-full max-w-[400px] justify-items-center">
        {tubes.map((tube, i) => (
          <div 
            key={i}
            onClick={() => handleTubeClick(i)}
            className={`relative w-16 h-48 border-4 rounded-b-full rounded-t-lg flex flex-col-reverse p-1 cursor-pointer transition-transform ${
              selectedTube === i ? 'border-white -translate-y-4' : 'border-zinc-600'
            } bg-zinc-800/50`}
          >
            {tube.map((color, j) => (
              <div 
                key={j} 
                className={`w-full h-1/4 ${color} ${j === 0 ? 'rounded-b-full' : ''} ${j === TUBE_CAPACITY - 1 ? 'rounded-t-sm' : ''} border-b border-black/20`}
              />
            ))}
          </div>
        ))}
      </div>

      {gameOver && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-10">
          <h2 className="text-green-500 text-3xl font-bold mb-4">LEVEL CLEARED!</h2>
          <button onClick={initGame} className="bg-white text-black px-6 py-2 rounded-full font-bold">
            NEXT LEVEL
          </button>
        </div>
      )}
    </div>
  );
}
