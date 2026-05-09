"use client";

import { useState, useEffect, useRef } from "react";
import { useGameScale } from "../../hooks/useGameScale";

const GRID_SIZE = 8;
const GAME_WIDTH = 360;
const GAME_HEIGHT = 550;
const EMPTY = 0;

const SHAPES = [
  [[1]], // Dot
  [[1, 1]], // H-line 2
  [[1], [1]], // V-line 2
  [[1, 1, 1]], // H-line 3
  [[1], [1], [1]], // V-line 3
  [[1, 1], [1, 1]], // Square
  [[1, 1, 1], [1, 0, 0], [1, 0, 0]], // L-shape
  [[1, 1, 1], [0, 0, 1], [0, 0, 1]], // J-shape
];

const COLORS = [
  "transparent",
  "bg-blue-500",
  "bg-green-500",
  "bg-red-500",
  "bg-yellow-400",
  "bg-purple-500",
  "bg-pink-500",
  "bg-cyan-500",
  "bg-orange-500",
];

type Block = {
  id: string;
  shape: number[][];
  color: number;
};

export default function BlockBlast({ isActive }: { isActive: boolean }) {
  const [grid, setGrid] = useState<number[][]>(Array(GRID_SIZE).fill(Array(GRID_SIZE).fill(EMPTY)));
  const [tray, setTray] = useState<(Block | null)[]>(Array(3).fill(null));
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [selectedBlock, setSelectedBlock] = useState<{block: Block, index: number} | null>(null);
  const [mounted, setMounted] = useState(false);
  const idCounter = useRef(0);

  const getNextId = () => {
    idCounter.current += 1;
    return idCounter.current.toString();
  };

  const generateTray = () => {
    return Array(3).fill(null).map(() => {
      const typeId = Math.floor(Math.random() * SHAPES.length);
      return {
        id: getNextId(),
        shape: SHAPES[typeId],
        color: typeId + 1,
      };
    });
  };

  useEffect(() => {
    setMounted(true);
    setTray(generateTray());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetGame = () => {
    setGrid(Array(GRID_SIZE).fill(Array(GRID_SIZE).fill(EMPTY)));
    setTray(generateTray());
    setScore(0);
    setGameOver(false);
    setSelectedBlock(null);
  };

  const canPlace = (shape: number[][], startR: number, startC: number) => {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c] !== 0) {
          const gridR = startR + r;
          const gridC = startC + c;
          if (gridR >= GRID_SIZE || gridC >= GRID_SIZE || grid[gridR][gridC] !== EMPTY) {
            return false;
          }
        }
      }
    }
    return true;
  };

  const checkGameOver = (currentGrid: number[][], currentTray: (Block | null)[]) => {
    const availableBlocks = currentTray.filter(b => b !== null) as Block[];
    if (availableBlocks.length === 0) return false;

    for (const block of availableBlocks) {
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          let canFit = true;
          for (let br = 0; br < block.shape.length; br++) {
            for (let bc = 0; bc < block.shape[br].length; bc++) {
              if (block.shape[br][bc] !== 0) {
                const gr = r + br;
                const gc = c + bc;
                if (gr >= GRID_SIZE || gc >= GRID_SIZE || currentGrid[gr][gc] !== EMPTY) {
                  canFit = false;
                  break;
                }
              }
            }
            if (!canFit) break;
          }
          if (canFit) return false;
        }
      }
    }
    return true;
  };

  const placeBlock = (r: number, c: number) => {
    if (!selectedBlock || gameOver) return;

    if (canPlace(selectedBlock.block.shape, r, c)) {
      const newGrid = grid.map(row => [...row]);
      let blocksPlaced = 0;
      
      selectedBlock.block.shape.forEach((row, br) => {
        row.forEach((val, bc) => {
          if (val !== 0) {
            newGrid[r + br][c + bc] = selectedBlock.block.color;
            blocksPlaced++;
          }
        });
      });

      // Check for completed lines
      const rowsToClear: number[] = [];
      const colsToClear: number[] = [];

      for (let i = 0; i < GRID_SIZE; i++) {
        if (newGrid[i].every(cell => cell !== EMPTY)) rowsToClear.push(i);
        if (newGrid.every(row => row[i] !== EMPTY)) colsToClear.push(i);
      }

      rowsToClear.forEach(row => {
        for (let i = 0; i < GRID_SIZE; i++) newGrid[row][i] = EMPTY;
      });
      colsToClear.forEach(col => {
        for (let i = 0; i < GRID_SIZE; i++) newGrid[i][col] = EMPTY;
      });

      const linesCleared = rowsToClear.length + colsToClear.length;
      setScore(prev => prev + blocksPlaced + (linesCleared * 10));
      setGrid(newGrid);

      const newTray = [...tray];
      newTray[selectedBlock.index] = null;
      
      if (newTray.every(b => b === null)) {
        const nextTray = generateTray();
        setTray(nextTray);
        if (checkGameOver(newGrid, nextTray)) setGameOver(true);
      } else {
        setTray(newTray);
        if (checkGameOver(newGrid, newTray)) setGameOver(true);
      }
      
      setSelectedBlock(null);
    }
  };

  const scale = useGameScale(GAME_WIDTH, GAME_HEIGHT, 250);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 pb-20 pt-10 px-4 overflow-hidden">
      <div 
        className="flex flex-col items-center transition-transform duration-300"
        style={{ transform: `scale(${scale})` }}
      >
        <div className="w-full max-w-[320px] flex justify-between items-center mb-6">
          <div className="text-white font-bold text-2xl">SCORE: {score}</div>
          <button onClick={resetGame} className="bg-white text-black px-4 py-1 rounded-full font-bold text-sm">
            RESTART
          </button>
        </div>

        <div className="relative bg-black border-2 border-zinc-700 rounded-lg p-2 mb-8">
          <div 
            className="grid gap-1 bg-zinc-800" 
            style={{ 
              gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
              width: 360,
              height: 360
            }}
          >
            {grid.map((row, r) => 
              row.map((cell, c) => (
                <div 
                  key={`${r}-${c}`} 
                  onClick={() => placeBlock(r, c)}
                  className={`w-full h-full rounded-sm ${COLORS[cell]} ${cell === EMPTY ? 'bg-zinc-900 cursor-pointer hover:bg-zinc-800' : 'shadow-[inset_0_0_8px_rgba(0,0,0,0.3)]'}`}
                />
              ))
            )}
          </div>

          {gameOver && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center rounded-lg z-10">
              <h2 className="text-red-500 text-3xl font-bold mb-4">GAME OVER</h2>
              <button onClick={resetGame} className="bg-white text-black px-6 py-2 rounded-full font-bold">
                TRY AGAIN
              </button>
            </div>
          )}
        </div>

        {/* Tray */}
        <div className="flex gap-4 h-24 items-center justify-center w-full max-w-[320px]">
          {mounted && tray.map((block, index) => (
            <div 
              key={index} 
              className={`w-24 h-24 flex items-center justify-center rounded-lg transition-all ${selectedBlock?.index === index ? 'bg-white/20 scale-110' : 'bg-zinc-800'}`}
              onClick={() => block && setSelectedBlock({ block, index })}
            >
              {block && (
                <div 
                  className="grid gap-[2px]"
                  style={{
                    gridTemplateColumns: `repeat(${block.shape[0].length}, 16px)`,
                    gridTemplateRows: `repeat(${block.shape.length}, 16px)`
                  }}
                >
                  {block.shape.map((row, r) => 
                    row.map((val, c) => (
                      <div 
                        key={`${r}-${c}`}
                        className={`w-4 h-4 rounded-[2px] ${val ? COLORS[block.color] : 'transparent'}`}
                      />
                    ))
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="text-zinc-500 text-sm mt-4 text-center">
          Select a block below, then tap the grid to place it.
        </div>
      </div>
    </div>
  );
}
