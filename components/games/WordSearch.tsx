"use client";

import { useState, useEffect, useCallback } from "react";

const GRID_SIZE = 10;
const WORDS = ["REACT", "NEXTJS", "TIKTOK", "GAME", "CODE", "WEB"];

export default function WordSearch({ isActive }: { isActive: boolean }) {
  const [grid, setGrid] = useState<string[][]>([]);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [selection, setSelection] = useState<{r: number, c: number}[]>([]);
  const [isSelecting, setIsSelecting] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const initGame = useCallback(() => {
    const newGrid = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(""));
    
    for (const word of WORDS) {
      let placed = false;
      while (!placed) {
        const dir = Math.floor(Math.random() * 3);
        const r = Math.floor(Math.random() * GRID_SIZE);
        const c = Math.floor(Math.random() * GRID_SIZE);
        
        let canPlace = true;
        for (let i = 0; i < word.length; i++) {
          const nr = r + (dir === 1 || dir === 2 ? i : 0);
          const nc = c + (dir === 0 || dir === 2 ? i : 0);
          if (nr >= GRID_SIZE || nc >= GRID_SIZE || (newGrid[nr][nc] !== "" && newGrid[nr][nc] !== word[i])) {
            canPlace = false;
            break;
          }
        }
        
        if (canPlace) {
          for (let i = 0; i < word.length; i++) {
            const nr = r + (dir === 1 || dir === 2 ? i : 0);
            const nc = c + (dir === 0 || dir === 2 ? i : 0);
            newGrid[nr][nc] = word[i];
          }
          placed = true;
        }
      }
    }

    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (newGrid[r][c] === "") {
          newGrid[r][c] = letters[Math.floor(Math.random() * letters.length)];
        }
      }
    }

    setGrid(newGrid);
    setFoundWords([]);
    setSelection([]);
    setGameOver(false);
  }, []);

  useEffect(() => {
    setMounted(true);
    initGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePointerDown = (r: number, c: number) => {
    if (gameOver || !isActive) return;
    setIsSelecting(true);
    setSelection([{r, c}]);
  };

  const handlePointerEnter = (r: number, c: number) => {
    if (!isSelecting || !isActive) return;
    const start = selection[0];
    const dr = r - start.r;
    const dc = c - start.c;
    
    if (dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc)) {
      const steps = Math.max(Math.abs(dr), Math.abs(dc));
      const newSelection = [];
      for (let i = 0; i <= steps; i++) {
        newSelection.push({
          r: start.r + (dr === 0 ? 0 : (dr > 0 ? i : -i)),
          c: start.c + (dc === 0 ? 0 : (dc > 0 ? i : -i))
        });
      }
      setSelection(newSelection);
    }
  };

  const handlePointerUp = () => {
    if (!isSelecting || !isActive) return;
    setIsSelecting(false);
    
    const word1 = selection.map(s => grid[s.r][s.c]).join("");
    const word2 = selection.map(s => grid[s.r][s.c]).reverse().join("");
    
    const matchedWord = WORDS.find(w => w === word1 || w === word2);
    
    if (matchedWord && !foundWords.includes(matchedWord)) {
      const newFoundWords = [...foundWords, matchedWord];
      setFoundWords(newFoundWords);
      if (newFoundWords.length === WORDS.length) {
        setGameOver(true);
      }
    }
    
    setSelection([]);
  };

  if (!mounted) return null;

  return (
    <div 
      className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 pb-20 pt-10 px-4 touch-none"
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <div className="w-full max-w-[400px] flex justify-between items-center mb-4">
        <div className="text-white font-bold text-xl">WORDS: {foundWords.length}/{WORDS.length}</div>
        <button onClick={initGame} className="bg-white text-black px-4 py-1 rounded-full font-bold text-sm">
          RESTART
        </button>
      </div>
      <div className="grid gap-1 bg-zinc-800 p-2 rounded-xl w-full max-w-[400px] aspect-square" style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}>
        {grid.map((row, r) => 
          row.map((letter, c) => (
            <div
              key={`${r}-${c}`}
              onPointerDown={() => handlePointerDown(r, c)}
              onPointerEnter={() => handlePointerEnter(r, c)}
              className={`flex items-center justify-center font-bold text-lg rounded select-none ${
                selection.some(s => s.r === r && s.c === c) ? 'bg-blue-500 text-white' : 'bg-zinc-900 text-zinc-300'
              }`}
            >
              {letter}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
