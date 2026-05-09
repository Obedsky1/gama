"use client";

import { useState, useEffect, useCallback } from "react";

const EMOJIS = ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼"];

export default function MemoryGame({ isActive }: { isActive: boolean }) {
  const [cards, setCards] = useState<{ id: number; emoji: string; isFlipped: boolean; isMatched: boolean }[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [mounted, setMounted] = useState(false);

  const resetGame = useCallback(() => {
    const shuffledCards = [...EMOJIS, ...EMOJIS]
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({
        id: index,
        emoji,
        isFlipped: false,
        isMatched: false,
      }));
    setCards(shuffledCards);
    setFlippedIndices([]);
    setScore(0);
    setMoves(0);
    setGameOver(false);
  }, []);

  useEffect(() => {
    setMounted(true);
    resetGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCardClick = (index: number) => {
    if (flippedIndices.length === 2 || cards[index].isFlipped || cards[index].isMatched) return;

    const newCards = [...cards];
    newCards[index].isFlipped = true;
    setCards(newCards);

    const newFlippedIndices = [...flippedIndices, index];
    setFlippedIndices(newFlippedIndices);

    if (newFlippedIndices.length === 2) {
      setMoves((m) => m + 1);
      const [firstIndex, secondIndex] = newFlippedIndices;
      if (newCards[firstIndex].emoji === newCards[secondIndex].emoji) {
        setTimeout(() => {
          const matchedCards = [...newCards];
          matchedCards[firstIndex].isMatched = true;
          matchedCards[secondIndex].isMatched = true;
          setCards(matchedCards);
          setFlippedIndices([]);
          setScore((s) => s + 10);
          
          if (matchedCards.every((card) => card.isMatched)) {
            setGameOver(true);
          }
        }, 500);
      } else {
        setTimeout(() => {
          const resetCards = [...newCards];
          resetCards[firstIndex].isFlipped = false;
          resetCards[secondIndex].isFlipped = false;
          setCards(resetCards);
          setFlippedIndices([]);
        }, 1000);
      }
    }
  };

  if (!mounted) return null;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 pb-20 pt-10 px-4">
      <div className="w-full max-w-[400px] flex justify-between items-center mb-6">
        <div className="flex flex-col">
          <div className="text-white font-bold text-xl">SCORE: {score}</div>
          <div className="text-zinc-400 text-sm">MOVES: {moves}</div>
        </div>
        <button onClick={resetGame} className="bg-white text-black px-4 py-1 rounded-full font-bold text-sm">
          RESTART
        </button>
      </div>

      <div className="relative bg-zinc-800 border-2 border-zinc-700 rounded-xl p-4 w-full max-w-[400px] aspect-square">
        <div className="grid grid-cols-4 gap-2 w-full h-full">
          {cards.map((card, index) => (
            <div
              key={card.id}
              onClick={() => handleCardClick(index)}
              className={`relative w-full h-full rounded-lg cursor-pointer transition-all duration-300 transform-style-3d ${
                card.isFlipped || card.isMatched ? "rotate-y-180" : ""
              }`}
              style={{ transformStyle: "preserve-3d" }}
            >
              <div 
                className={`absolute inset-0 w-full h-full flex items-center justify-center rounded-lg text-4xl bg-zinc-700 shadow-md backface-hidden ${
                  card.isFlipped || card.isMatched ? "opacity-0" : "opacity-100"
                }`}
                style={{ backfaceVisibility: "hidden" }}
              >
                ❓
              </div>
              <div 
                className={`absolute inset-0 w-full h-full flex items-center justify-center rounded-lg text-4xl bg-white shadow-md backface-hidden transform rotate-y-180 ${
                  card.isMatched ? "bg-green-200" : ""
                } ${card.isFlipped || card.isMatched ? "opacity-100" : "opacity-0"}`}
                style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
              >
                {card.emoji}
              </div>
            </div>
          ))}
        </div>

        {gameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center rounded-xl z-10">
            <h2 className="text-green-400 text-3xl font-bold mb-2">YOU WIN!</h2>
            <p className="text-white mb-6">Score: {score} | Moves: {moves}</p>
            <button onClick={resetGame} className="bg-white text-black px-6 py-2 rounded-full font-bold">
              PLAY AGAIN
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
