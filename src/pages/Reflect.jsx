import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Mascot from '../components/ui/Mascot.jsx';

import { useGame } from '../context/GameContext.jsx';
import { useAudio } from '../context/AudioContext.jsx';
import { narrate, stopNarration } from '../utils/audio.js';
import { reflectNarration } from '../utils/narration.js';

const CONCEPT_CARDS = [
  { icon:'📏', color:'#f5a623', title:'Rulers & mm',   formula:'10 mm = 1 cm',            fact:'Start from 0! Big marks = cm, small marks = mm.' },
  { icon:'📐', color:'#22c55e', title:'Metres & cm',   formula:'1 m = 100 cm',             fact:'Use metres for rooms, trees, and tall objects.' },
  { icon:'🤚', color:'#a78bfa', title:'Estimation',    formula:'Finger ≈ 1 cm',            fact:'Use body benchmarks to guess before measuring.' },
  { icon:'🔄', color:'#3b82f6', title:'Conversion',    formula:'m × 100 = cm',             fact:'Multiply by 100 for m→cm. Divide for cm→m.' },
  { icon:'⚖️', color:'#f43f5e', title:'Comparing',     formula:'Same unit → compare',      fact:'Convert to the same unit before comparing lengths!' },
  { icon:'➕', color:'#ec4899', title:'Word Problems', formula:'Read → Convert → Solve',  fact:'Find total distance or remaining length step by step.' },
];

function getRank(pct) {
  if (pct >= 90) return { rank:'🥇 Length Legend!',    color:'#f5a623', bg:'rgba(245,166,35,0.25)', border:'#f5a623' };
  if (pct >= 75) return { rank:'🥈 Measurement Master', color:'#60a5fa', bg:'rgba(96,165,250,0.25)', border:'#60a5fa' };
  if (pct >= 60) return { rank:'🥉 Unit Explorer',      color:'#34d399', bg:'rgba(52,211,153,0.25)', border:'#34d399' };
  return             { rank:'📏 Keep Practising!',      color:'#a78bfa', bg:'rgba(167,139,250,0.25)', border:'#a78bfa' };
}

export default function Reflect() {
  const navigate = useNavigate();
  const { markDone, worldScores, playCorrect, playTotal, totalStars, totalXP, resetGame } = useGame();
  const { audioEnabled } = useAudio();

  useEffect(() => {
    stopNarration();
    if (audioEnabled) narrate(reflectNarration(), true);
    markDone('reflect');
    return () => stopNarration();
  }, [audioEnabled]);

  const pct  = playTotal > 0 ? Math.round((playCorrect / playTotal) * 100) : 0;
  const rank = getRank(pct);

  const handlePlayAgain = () => {
    stopNarration();
    resetGame();
    navigate('/');
  };

  return (
    <div className="page-bg relative z-10" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        maxWidth: '740px', margin: '0 auto', width: '100%',
        padding: '74px 16px 28px',
        gap: '12px',
      }}>

        {/* ── Header & Learning Objective ── */}
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0, gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div className="anim-float"><Mascot size={52} mood="excited" /></div>
            <div>
              <h2 style={{ fontSize: 'clamp(22px, 4vw, 30px)', fontWeight: 900, color: '#ffffff', margin: 0, letterSpacing: '-0.01em' }}>
                🎯 Reflect & Celebrate!
              </h2>
              <p style={{ fontSize: '14px', color: '#f5a623', fontWeight: 900, margin: 0 }}>
                MeasureQuest · Key Learning Summary & Quest Results
              </p>
            </div>
          </div>
          <div className="hidden md:block" style={{
            background: 'rgba(245,166,35,0.18)', border: '2px solid #f5a623',
            borderRadius: '12px', padding: '6px 14px', textAlign: 'right'
          }}>
            <p style={{ fontSize: '11px', color: '#f5a623', fontWeight: 900, margin: 0, textTransform: 'uppercase' }}>Learning Objective</p>
            <p style={{ fontSize: '12px', color: '#ffffff', fontWeight: 900, margin: 0 }}>Review Length Concepts & Units</p>
          </div>
        </motion.div>

        {/* ── Main Quest Scoreboard ── */}
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}
          style={{
            background: 'rgba(26,16,64,0.85)', border: `2.5px solid ${rank.border}`,
            borderRadius: '18px', padding: '14px 20px', flexShrink: 0, boxShadow: '0 8px 32px rgba(0,0,0,0.4)'
          }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <span style={{ fontSize: '11px', fontWeight: 900, color: rank.color, textTransform: 'uppercase', letterSpacing: '0.1em' }}>YOUR ACHIEVEMENT RANK</span>
              <p style={{ fontSize: '24px', fontWeight: 900, color: '#ffffff', margin: 0 }}>{rank.rank}</p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', padding: '8px 16px' }}>
              {[
                { icon: '✅', val: `${playCorrect}/${playTotal}`, label: 'CORRECT' },
                { icon: '🎯', val: `${pct}%`, label: 'ACCURACY' },
                { icon: '⭐', val: totalStars, label: 'STARS' },
                { icon: '⚡', val: totalXP, label: 'XP' },
              ].map(s => (
                <div key={s.label} style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '18px', fontWeight: 900, color: '#ffffff', margin: 0 }}>{s.val} {s.icon}</p>
                  <p style={{ fontSize: '10px', color: '#f5a623', fontWeight: 900, margin: 0 }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Overall progress bar */}
          <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: '999px', height: '10px', overflow: 'hidden' }}>
            <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1.4, ease: 'easeOut' }}
              style={{ height: '10px', background: `linear-gradient(90deg, ${rank.color}, #22c55e)`, borderRadius: '999px' }} />
          </div>
        </motion.div>

        {/* ── Per-world scoreboard breakdown ── */}
        {worldScores.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            style={{
              background: 'rgba(26,16,64,0.7)', border: '1.5px solid rgba(255,255,255,0.18)',
              borderRadius: '14px', padding: '10px 14px', flexShrink: 0
            }}>
            <p style={{ fontSize: '11px', fontWeight: 900, color: '#f5a623', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 6px 0' }}>
              🏆 World Breakdown:
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '6px' }}>
              {worldScores.map(ws => {
                const wp = Math.round((ws.correct / ws.total) * 100);
                return (
                  <div key={ws.worldId} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', padding: '6px 10px' }}>
                    <p style={{ fontSize: '11px', fontWeight: 900, color: '#ffffff', margin: '0 0 2px 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {ws.worldName}
                    </p>
                    <p style={{ fontSize: '15px', fontWeight: 900, color: wp >= 80 ? '#22c55e' : wp >= 60 ? '#f5a623' : '#ef4444', margin: 0 }}>
                      {ws.correct}/{ws.total} · {wp}%
                    </p>
                    <p style={{ fontSize: '11px', color: '#f5a623', fontWeight: 900, margin: 0 }}>⭐ {ws.stars} Stars</p>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* ── Core Concept Cards (Grid layout - High Contrast Extra Bold) ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
          {CONCEPT_CARDS.map((card, i) => (
            <motion.div key={card.title}
              initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + i * 0.05, type: 'spring', stiffness: 200 }}
              style={{
                background: 'rgba(26,16,64,0.8)', border: `2px solid ${card.color}`,
                borderRadius: '16px', padding: '10px 14px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                boxShadow: '0 4px 16px rgba(0,0,0,0.2)'
              }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '24px' }}>{card.icon}</span>
                  <p style={{ fontSize: '16px', fontWeight: 900, color: card.color, margin: 0 }}>{card.title}</p>
                </div>
                <p style={{ fontSize: '13px', color: '#ffffff', fontWeight: 800, lineHeight: 1.35, margin: 0 }}>{card.fact}</p>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.3)', border: `1.5px solid ${card.color}`, borderRadius: '10px', padding: '6px 10px', marginTop: '6px' }}>
                <p style={{ fontSize: '13px', fontWeight: 900, color: card.color, margin: 0, textAlign: 'center' }}>
                  🔑 {card.formula}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── Bottom Action Navigation ── */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
          style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap', flexShrink: 0, paddingTop: '6px' }}>
          <button className="btn-ghost" style={{ fontSize: '15px', padding: '12px 26px', fontWeight: 900 }}
            onClick={() => navigate('/play')}>
            🏆 Practice Worlds
          </button>
          <button className="btn-yellow" style={{ fontSize: '16px', padding: '14px 36px', fontWeight: 900 }}
            onClick={handlePlayAgain}>
            🔄 Start Quest Again!
          </button>
        </motion.div>
      </div>
    </div>
  );
}

