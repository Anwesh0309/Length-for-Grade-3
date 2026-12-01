import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';

const GameContext = createContext(null);

export const STEPS = ['wonder', 'story', 'simulate', 'play', 'reflect'];

export function GameProvider({ children }) {
  const [completed, setCompleted]       = useState(new Set());
  const [worldUnlocked, setWorldUnlocked] = useState(1);
  const [totalXP, setTotalXP]           = useState(0);
  const [totalStars, setTotalStars]     = useState(0);

  // ── Play-phase test-mode scoreboard ──────────────────────────────
  // Array of { worldId, worldName, correct, total, stars }
  const [worldScores, setWorldScores]   = useState([]);

  const markDone    = useCallback((step) => setCompleted(prev => new Set([...prev, step])), []);
  const addXP       = useCallback((n)    => setTotalXP(p => p + n), []);
  const addStars    = useCallback((n)    => setTotalStars(p => p + n), []);
  const unlockWorld = useCallback((n)    => setWorldUnlocked(prev => Math.max(prev, n)), []);

  const recordWorldScore = useCallback(({ worldId, worldName, correct, total, stars }) => {
    setWorldScores(prev => {
      const existing = prev.findIndex(s => s.worldId === worldId);
      const entry = { worldId, worldName, correct, total, stars };
      if (existing >= 0) {
        const next = [...prev]; next[existing] = entry; return next;
      }
      return [...prev, entry];
    });
  }, []);

  // Derive totals from worldScores so retrying a world keeps accuracy & totals in sync
  const playCorrect = useMemo(() => worldScores.reduce((sum, s) => sum + s.correct, 0), [worldScores]);
  const playTotal   = useMemo(() => worldScores.reduce((sum, s) => sum + s.total, 0), [worldScores]);

  const resetGame = useCallback(() => {
    setCompleted(new Set());
    setWorldUnlocked(1);
    setTotalXP(0);
    setTotalStars(0);
    setWorldScores([]);
  }, []);

  return (
    <GameContext.Provider value={{
      completed, markDone,
      worldUnlocked, unlockWorld,
      totalXP, addXP,
      totalStars, addStars,
      worldScores, recordWorldScore,
      playCorrect, playTotal,
      resetGame,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be inside GameProvider');
  return ctx;
}
