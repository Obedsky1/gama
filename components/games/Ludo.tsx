"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";

const BOARD_SIZE = 15;
const CELL_SIZE = 20;

type Piece = {
  id: number;
  pos: number; // -1 for home, 0-51 for track, 52-57 for home stretch
  color: string;
};

export default function Ludo({ isActive }: { isActive: boolean }) {
  const [dice, setDice] = useState(1);
  const [isRolling, setIsRolling] = useState(false);
  const [turn, setTurn] = useState<"red" | "blue">("red");
  const [pieces, setPieces] = useState<Record<string, Piece[]>>({
    red: [{ id: 1, pos: -1, color: "red" }, { id: 2, pos: -1, color: "red" }],
    blue: [{ id: 3, pos: -1, color: "blue" }, { id: 4, pos: -1, color: "blue" }],
  });
  const [mounted, setMounted] = useState(false);
  const [message, setMessage] = useState("Red's Turn");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const rollDice = () => {
    if (isRolling || !isActive) return;
    setIsRolling(true);
    setTimeout(() => {
      const val = Math.floor(Math.random() * 6) + 1;
      setDice(val);
      setIsRolling(false);
      
      // Check if any move is possible
      const possibleMoves = pieces[turn].filter(p => {
        if (p.pos === -1) return val === 6;
        return p.pos + val <= 57;
      });

      if (possibleMoves.length === 0) {
        setMessage(`No moves for ${turn}!`);
        setTimeout(() => {
          const nextTurn = turn === "red" ? "blue" : "red";
          setTurn(nextTurn);
          setMessage(`${nextTurn.charAt(0).toUpperCase() + nextTurn.slice(1)}'s Turn`);
        }, 1000);
      } else {
        setMessage("Select a piece to move");
      }
    }, 600);
  };

  const movePiece = (pieceId: number) => {
    if (isRolling || message === "Select a piece to move" === false) return;
    
    const piece = pieces[turn].find(p => p.id === pieceId);
    if (!piece) return;

    if (piece.pos === -1 && dice !== 6) return;
    if (piece.pos !== -1 && piece.pos + dice > 57) return;

    setPieces(prev => {
      const next = { ...prev };
      next[turn] = next[turn].map(p => {
        if (p.id === pieceId) {
          const newPos = p.pos === -1 ? 0 : p.pos + dice;
          return { ...p, pos: newPos };
        }
        return p;
      });
      return next;
    });

    const nextTurn = turn === "red" ? "blue" : "red";
    setTurn(nextTurn);
    setMessage(`${nextTurn.charAt(0).toUpperCase() + nextTurn.slice(1)}'s Turn`);
  };

  if (!mounted) return null;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 pb-20 pt-10 px-4">
      <div className="w-full max-w-[400px] flex justify-between items-center mb-6">
        <div className="text-white font-bold text-xl">{message}</div>
        <div 
          onClick={rollDice}
          className={`w-12 h-12 bg-white rounded-lg flex items-center justify-center text-black font-bold text-2xl cursor-pointer shadow-lg ${isRolling ? 'animate-bounce' : ''}`}
        >
          {dice}
        </div>
      </div>

      <div className="relative bg-white p-2 rounded-lg shadow-2xl border-4 border-zinc-800">
        <div className="grid gap-0 border border-zinc-300" style={{ gridTemplateColumns: 'repeat(15, minmax(0, 1fr))', gridTemplateRows: 'repeat(15, minmax(0, 1fr))' }}>
          {Array.from({ length: 15 * 15 }).map((_, i) => {
            const r = Math.floor(i / 15);
            const c = i % 15;
            
            let bgColor = "bg-white";
            if (r < 6 && c < 6) bgColor = "bg-red-500";
            if (r < 6 && c > 8) bgColor = "bg-blue-500";
            if (r > 8 && c < 6) bgColor = "bg-green-500";
            if (r > 8 && c > 8) bgColor = "bg-yellow-500";
            
            // Paths
            if ((r === 7 && c > 0 && c < 7)) bgColor = "bg-red-200";
            if ((r === 7 && c > 7 && c < 14)) bgColor = "bg-blue-200";
            if ((c === 7 && r > 0 && r < 7)) bgColor = "bg-blue-200"; // Simplified colors
            
            return (
              <div 
                key={i} 
                className={`w-5 h-5 border-[0.5px] border-zinc-200 ${bgColor}`}
              />
            );
          })}
        </div>

        {/* Pieces */}
        {Object.entries(pieces).map(([color, pList]) => (
          pList.map(p => {
            // Simplified positioning for demo
            let top = 0;
            let left = 0;
            if (p.pos === -1) {
              top = color === "red" ? 40 : 40;
              left = color === "red" ? 40 : 220;
              if (p.id % 2 === 0) left += 30;
            } else {
              // Track positioning is complex, using a simple offset for demo
              top = 150;
              left = 20 + p.pos * 5;
            }

            return (
              <motion.div
                key={p.id}
                onClick={() => movePiece(p.id)}
                animate={{ top, left }}
                className={`absolute w-6 h-6 rounded-full border-2 border-white shadow-md cursor-pointer z-30 ${color === "red" ? 'bg-red-600' : 'bg-blue-600'}`}
              />
            );
          })
        ))}
      </div>

      <div className="mt-8 text-zinc-500 text-xs text-center max-w-[280px]">
        Simplified Ludo: Roll a 6 to start. First to reach the end wins! (Visuals simplified for performance)
      </div>
    </div>
  );
}
