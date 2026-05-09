"use client";

import { useState, useRef, useEffect } from "react";
import { Heart, MessageCircle, Share2, Music } from "lucide-react";
import Tetris from "./games/Tetris";
import BlockBlast from "./games/BlockBlast";
import Snake from "./games/Snake";
import Game2048 from "./games/Game2048";
import FlappyBird from "./games/FlappyBird";
import MemoryGame from "./games/MemoryGame";
import TicTacToe from "./games/TicTacToe";
import BrickBreaker from "./games/BrickBreaker";
import ColourSort from "./games/ColourSort";
import WordSearch from "./games/WordSearch";
import KnifeHit from "./games/KnifeHit";
import WordConnect from "./games/WordConnect";
import ZumbaPop from "./games/ZumbaPop";
import Ludo from "./games/Ludo";
import PoolShoot from "./games/PoolShoot";
import ScrewPin from "./games/ScrewPin";
import NutBoltSort from "./games/NutBoltSort";
import ColourCannon from "./games/ColourCannon";
import ShootingBall from "./games/ShootingBall";
import ComingSoon from "./games/ComingSoon";

const games = [
  { id: "tetris", component: Tetris, name: "Tetris", author: "@classic_games", song: "Original Tetris Theme", category: "Puzzle" },
  { id: "blockblast", component: BlockBlast, name: "Block Blast", author: "@puzzle_master", song: "Chill Lofi Beats", category: "Puzzle" },
  { id: "snake", component: Snake, name: "Snake", author: "@retro_vibes", song: "Nokia 3310 Ringtone", category: "Arcade" },
  { id: "2048", component: Game2048, name: "2048", author: "@math_genius", song: "Focus Music", category: "Puzzle" },
  { id: "flappy", component: FlappyBird, name: "Flappy Bird", author: "@bird_flyer", song: "8-bit Adventure", category: "Arcade" },
  { id: "memory", component: MemoryGame, name: "Memory Match", author: "@brain_train", song: "Calm Thinking", category: "Puzzle" },
  { id: "tictactoe", component: TicTacToe, name: "Tic Tac Toe", author: "@strategy_king", song: "X vs O Theme", category: "Strategy" },
  { id: "brickbreaker", component: BrickBreaker, name: "Brick Breaker", author: "@arcade_hero", song: "Retro Synthwave", category: "Arcade" },
  { id: "coloursort", component: ColourSort, name: "Colour Sort", author: "@color_master", song: "Relaxing Water", category: "Puzzle" },
  { id: "wordsearch", component: WordSearch, name: "Word Search", author: "@word_smith", song: "Library Ambience", category: "Puzzle" },
  { id: "knifehit", component: KnifeHit, name: "Knife Hit", author: "@ninja_skills", song: "Dojo Ambience", category: "Arcade" },
  { id: "wordconnect", component: WordConnect, name: "Word Connect", author: "@vocab_builder", song: "Coffee Shop Vibes", category: "Puzzle" },
  { id: "zumbapop", component: ZumbaPop, name: "Zumba Pop", author: "@bubble_shooter", song: "Jungle Rhythm", category: "Arcade" },
  { id: "ludo", component: Ludo, name: "Ludo", author: "@board_games", song: "Family Fun Time", category: "Strategy" },
  { id: "poolshoot", component: PoolShoot, name: "Pool Shoot", author: "@billiards_pro", song: "Lounge Jazz", category: "Sports" },
  { id: "screwpin", component: ScrewPin, name: "Screw Pin", author: "@mechanic_mind", song: "Workshop Sounds", category: "Puzzle" },
  { id: "nutbolt", component: NutBoltSort, name: "Nut & Bolt Sort", author: "@hardware_guy", song: "Metal Clinks", category: "Puzzle" },
  { id: "colourcannon", component: ColourCannon, name: "Colour Cannon", author: "@blast_master", song: "Action Theme", category: "Arcade" },
  { id: "shootingball", component: ShootingBall, name: "Shooting Ball", author: "@aim_bot", song: "Target Practice", category: "Arcade" },
];

const CATEGORIES = ["All", "Puzzle", "Arcade", "Strategy", "Sports"];

export default function TikTokContainer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredGames = games.filter(game => activeCategory === "All" || game.category === activeCategory);

  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    setActiveIndex(0);
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const { scrollTop, clientHeight } = containerRef.current;
      const index = Math.round(scrollTop / clientHeight);
      if (index !== activeIndex) {
        setActiveIndex(index);
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener("scroll", handleScroll);
      return () => container.removeEventListener("scroll", handleScroll);
    }
  }, [activeIndex]);

  return (
    <div className="relative h-full w-full bg-zinc-950">
      {/* Top Navigation / Categories */}
      <div className="absolute top-0 left-0 w-full z-50 p-4 flex justify-center gap-4 bg-gradient-to-b from-black/80 to-transparent pointer-events-auto">
        {CATEGORIES.map(category => (
          <button
            key={category}
            onClick={() => handleCategoryChange(category)}
            className={`text-lg font-bold transition-colors ${
              activeCategory === category ? "text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <div 
        ref={containerRef}
        className="h-full w-full overflow-y-scroll snap-y snap-mandatory scroll-smooth"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {filteredGames.map((game, index) => {
          const isActive = index === activeIndex;
          const GameComponent = game.component;
          
          return (
            <div 
              key={game.id} 
              className="h-full w-full snap-start relative flex items-center justify-center bg-zinc-950"
            >
            {/* Game Area */}
            <div className="w-full h-full relative flex flex-col">
              <GameComponent isActive={isActive} />
              
              {/* Overlay UI */}
              <div className="absolute bottom-0 left-0 w-full p-4 pb-10 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none flex justify-between items-end">
                <div className="flex flex-col gap-2 text-white max-w-[70%]">
                  <h3 className="font-bold text-lg">{game.author}</h3>
                  <p className="text-sm">{game.name} - Swipe up for more!</p>
                  <div className="flex items-center gap-2 text-sm">
                    <Music size={16} className="animate-[spin_3s_linear_infinite]" />
                    <span className="truncate">{game.song}</span>
                  </div>
                </div>
                
                <div className="flex flex-col gap-6 items-center pointer-events-auto">
                  <div className="flex flex-col items-center gap-1">
                    <button className="p-3 bg-white/10 rounded-full backdrop-blur-sm hover:bg-white/20 transition-colors">
                      <Heart size={28} className="text-white" />
                    </button>
                    <span className="text-xs font-medium text-white">1.2M</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <button className="p-3 bg-white/10 rounded-full backdrop-blur-sm hover:bg-white/20 transition-colors">
                      <MessageCircle size={28} className="text-white" />
                    </button>
                    <span className="text-xs font-medium text-white">45K</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <button className="p-3 bg-white/10 rounded-full backdrop-blur-sm hover:bg-white/20 transition-colors">
                      <Share2 size={28} className="text-white" />
                    </button>
                    <span className="text-xs font-medium text-white">Share</span>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-zinc-800 border-2 border-white overflow-hidden animate-[spin_4s_linear_infinite] mt-2">
                    <div className="w-full h-full bg-gradient-to-tr from-purple-500 to-pink-500" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
      </div>
    </div>
  );
}
