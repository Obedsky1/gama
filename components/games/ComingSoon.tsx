"use client";

import { Construction } from "lucide-react";

export default function ComingSoon({ name }: { name: string }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 pb-20 pt-10 px-4">
      <div className="bg-zinc-800 p-8 rounded-2xl flex flex-col items-center text-center max-w-[400px]">
        <Construction size={64} className="text-yellow-500 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">{name}</h2>
        <p className="text-zinc-400">This game is currently under development. Check back later!</p>
      </div>
    </div>
  );
}
