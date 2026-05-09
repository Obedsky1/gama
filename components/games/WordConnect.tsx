"use client";

import { useState, useEffect, useCallback } from "react";

const LEVELS = [
  { letters: "ACT", words: ["ACT", "CAT"] },
  { letters: "DOG", words: ["DOG", "GOD"] },
  { letters: "EARTH", words: ["EARTH", "HEART", "HATER"] },
  { letters: "LISTEN", words: ["LISTEN", "SILENT", "ENLIST", "TINSEL"] },
];

export default function WordConnect({ isActive }: { isActive: boolean }) {
  const [levelIndex, setLevelIndex] = useState(0);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [currentSelection, setCurrentSelection] = useState<number[]>([]);
  const [isSelecting, setIsSelecting] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const currentLevel = LEVELS[levelIndex];

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const resetGame = useCallback(() => {
    setFoundWords([]);
    setCurrentSelection([]);
    setGameOver(false);
  }, []);

  const handlePointerDown = (index: number) => {
    if (gameOver || !isActive) return;
    setIsSelecting(true);
    setCurrentSelection([index]);
  };

  const handlePointerEnter = (index: number) => {
    if (!isSelecting || !isActive || currentSelection.includes(index)) return;
    setCurrentSelection(prev => [...prev, index]);
  };

  const handlePointerUp = () => {
    if (!isSelecting || !isActive) return;
    setIsSelecting(false);
    
    const word = currentSelection.map(i => currentLevel.letters[i]).join("");
    if (currentLevel.words.includes(word) && !foundWords.includes(word)) {
      const newFoundWords = [...foundWords, word];
      setFoundWords(newFoundWords);
      if (newFoundWords.length === currentLevel.words.length) {
        if (levelIndex < LEVELS.length - 1) {
          setTimeout(() => {
            setLevelIndex(prev => prev + 1);
            setFoundWords([]);
          }, 1000);
        } else {
          setGameOver(true);
        }
      }
    }
    setCurrentSelection([]);
  };

  if (!mounted) return null;

  return (
    <div 
      className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 pb-20 pt-10 px-4 touch-none select-none"
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <div className="w-full max-w-[400px] flex justify-between items-center mb-8">
        <div className="text-white font-bold text-xl">LEVEL {levelIndex + 1}</div>
        <button onClick={resetGame} className="bg-white text-black px-4 py-1 rounded-full font-bold text-sm">
          RESET
        </button>
      </div>

      <div className="flex flex-col gap-4 mb-12 items-center min-h-[100px] justify-center">
        <div className="flex flex-wrap gap-4 justify-center">
          {currentLevel.words.map(word => (
            <div key={word} className="flex gap-1">
              {word.split("").map((char, i) => (
                <div 
                  key={i} 
                  className={`w-8 h-8 border-2 rounded flex items-center justify-center font-bold text-lg ${
                    foundWords.includes(word) ? 'bg-green-500 border-green-600 text-white' : 'border-zinc-700 text-transparent'
                  }`}
                >
                  {foundWords.includes(word) ? char : ""}
                </div>
              ))}
            </div>
          ))}
        </div>
        
        <div className="h-8 text-white font-bold text-2xl tracking-widest">
          {currentSelection.map(i => currentLevel.letters[i]).join("")}
        </div>
      </div>

      {/* Letter Circle */}
      <div className="relative w-64 h-64 rounded-full bg-zinc-800 flex items-center justify-center">
        {currentLevel.letters.split("").map((letter, i) => {
          const angle = (i / currentLevel.letters.length) * 2 * Math.PI - Math.PI / 2;
          const x = Math.cos(angle) * 90;
          const y = Math.sin(angle) * 90;
          
          return (
            <div
              key={i}
              onPointerDown={() => handlePointerDown(i)}
              onPointerEnter={() => handlePointerEnter(i)}
              className={`absolute w-12 h-12 rounded-full flex items-center justify-center font-bold text-2xl cursor-pointer transition-colors ${
                currentSelection.includes(i) ? 'bg-blue-500 text-white' : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'
              }`}
              style={{ transform: `translate(${x}px, ${y}px)` }}
            >
              {letter}
            </div>
          );
        })}
        
        {/* Selection Lines (SVG) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
          {currentSelection.length > 1 && currentSelection.map((index, i) => {
            if (i === 0) return null;
            const prevIndex = currentSelection[i - 1];
            
            const angle1 = (prevIndex / currentLevel.letters.length) * 2 * Math.PI - Math.PI / 2;
            const x1 = 128 + Math.cos(angle1) * 90;
            const y1 = 128 + Math.sin(angle1) * 90;
            
            const angle2 = (index / currentLevel.letters.length) * 2 * Math.PI - Math.PI / 2;
            const x2 = 128 + Math.cos(angle2) * 90;
            const y2 = 128 + Math.sin(angle2) * 90;
            
            return (
              <line 
                key={i} 
                x1={x1} y1={y1} x2={x2} y2={y2} 
                stroke="#3b82f6" strokeWidth="8" strokeLinecap="round" 
              />
            );
          })}
        </svg>
      </div>

      {gameOver && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50">
          <h2 className="text-green-500 text-4xl font-bold mb-6">MASTER!</h2>
          <button 
            onClick={() => { setLevelIndex(0); resetGame(); }} 
            className="bg-white text-black px-8 py-3 rounded-full font-bold text-lg"
          >
            PLAY AGAIN
          </button>
        </div>
      )}
    </div>
  );
}
