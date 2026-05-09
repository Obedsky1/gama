import { useState, useEffect } from "react";

export function useGameScale(gameWidth: number, gameHeight: number, padding = 200) {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      const availableWidth = window.innerWidth - 32;
      const availableHeight = window.innerHeight - padding;
      const s = Math.min(availableWidth / gameWidth, availableHeight / gameHeight);
      setScale(Math.min(1.5, Math.max(0.5, s)));
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, [gameWidth, gameHeight, padding]);

  return scale;
}
