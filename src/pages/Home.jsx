import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Mascot from '../components/ui/Mascot.jsx';
import { useGame } from '../context/GameContext.jsx';
import { useAudio } from '../context/AudioContext.jsx';
import { narrate, stopNarration } from '../utils/audio.js';
import { homeNarration } from '../utils/narration.js';

export default function Home() {
  const navigate = useNavigate();
  const { resetGame } = useGame();
  const { audioEnabled } = useAudio();

  useEffect(() => {
    resetGame();
    stopNarration();
  }, [resetGame]);

  const handleStartJourney = () => {
    resetGame();
    navigate('/wonder');
  };

  return (
    <div className="page-bg" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 16px', position: 'relative', zIndex: 10 }}>

      <div style={{ maxWidth: '640px', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '12px' }}>

        {/* ── 1. Curriculum & Objective Badges ── */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <div style={{
            background: 'rgba(245,166,35,0.18)', border: '1.5px solid #f5a623',
            borderRadius: '999px', padding: '5px 16px',
            fontSize: '12px', fontWeight: 900, color: '#f5a623',
            letterSpacing: '0.04em', textTransform: 'uppercase'
          }}>
            ✨ Grade 3 Mathematics · Length Adventures
          </div>
          <div style={{
            background: 'rgba(34,197,94,0.18)', border: '1.5px solid #22c55e',
            borderRadius: '999px', padding: '5px 16px',
            fontSize: '12px', fontWeight: 900, color: '#22c55e',
            letterSpacing: '0.04em', textTransform: 'uppercase'
          }}>
            🎯 Objective: Master mm, cm & m!
          </div>
        </motion.div>

        {/* ── 2. Title ── */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h1 style={{ fontSize: 'clamp(30px, 6vw, 48px)', fontWeight: 900, lineHeight: 1.08, color: '#ffffff', margin: 0, letterSpacing: '-0.02em' }}>
            MeasureQuest:
          </h1>
          <h2 style={{ fontSize: 'clamp(30px, 6vw, 48px)', fontWeight: 900, lineHeight: 1.08, color: '#f5a623', margin: 0, letterSpacing: '-0.02em' }}>
            Length Adventures
          </h2>
        </motion.div>

        {/* ── 3. Mascot Guidance ── */}
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}
          style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '4px 0' }}>
          <div className="anim-float">
            <Mascot size={46} mood="excited" />
          </div>
          <div style={{
            background: 'rgba(255,255,255,0.14)', border: '1.5px solid rgba(255,255,255,0.3)',
            borderRadius: '0 16px 16px 16px', padding: '10px 18px',
            fontSize: '15px', fontWeight: 900, color: '#ffffff',
            boxShadow: '0 4px 16px rgba(0,0,0,0.2)'
          }}>
            Ready to master measurement? Let's go! 📏
          </div>
        </motion.div>

        {/* ── 4. High-Contrast Description ── */}
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          style={{ fontSize: '16px', color: 'rgba(255,255,255,0.95)', fontWeight: 800, lineHeight: 1.5, margin: 0, maxWidth: '520px' }}>
          Join Sam the Ruler and discover how <strong style={{ color: '#f5a623', fontWeight: 900 }}>centimetres (cm)</strong>, <strong style={{ color: '#38bdf8', fontWeight: 900 }}>metres (m)</strong>, and <strong style={{ color: '#22c55e', fontWeight: 900 }}>millimetres (mm)</strong> unlock the treasure!
        </motion.p>

        {/* ── 5. Learning Journey Card ── */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          style={{
            background: 'rgba(26,16,64,0.7)', border: '2px solid rgba(167,139,250,0.4)',
            borderRadius: '18px', padding: '12px 20px', width: '100%', maxWidth: '540px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
          }}>
          <p style={{
            fontSize: '11px', fontWeight: 900, letterSpacing: '0.12em',
            color: '#f5a623', margin: '0 0 8px 0', textTransform: 'uppercase'
          }}>
            🌟 5-Step Learning Journey
          </p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', flexWrap: 'wrap' }}>
            {[
              { num: '01', icon: '🔮', label: 'Wonder' },
              { num: '02', icon: '📖', label: 'Story' },
              { num: '03', icon: '✏️', label: 'Simulate' },
              { num: '04', icon: '🎮', label: 'Practice' },
              { num: '05', icon: '📝', label: 'Reflect' },
            ].map((s, i, arr) => (
              <React.Fragment key={s.label}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '5px',
                  background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '999px', padding: '5px 12px', fontSize: '13px', fontWeight: 900,
                  color: '#ffffff'
                }}>
                  <span style={{ color: '#f5a623', fontSize: '11px' }}>{s.num}</span>
                  <span>{s.icon}</span>
                  <span>{s.label}</span>
                </div>
                {i < arr.length - 1 && (
                  <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px', fontWeight: 900 }}>→</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </motion.div>

        {/* ── 6. Primary CTA ── */}
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6, type: 'spring' }}>
          <button className="btn-yellow" style={{ fontSize: '18px', padding: '14px 36px', fontWeight: 900, boxShadow: '0 8px 24px rgba(245,166,35,0.4)' }}
            onClick={handleStartJourney}>
            🚀 Begin Your Journey!
          </button>
        </motion.div>

        {/* ── 7. Feature Badges ── */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
          style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {[
            { icon: '📏', label: 'Rulers & Units', sub: 'mm, cm, m labs' },
            { icon: '✏️', label: '4 Simulations', sub: 'Interactive tools' },
            { icon: '🏆', label: '10 Game Worlds', sub: 'Earn XP & Stars' },
          ].map(f => (
            <div key={f.label} style={{
              background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '12px', padding: '8px 14px', textAlign: 'center', minWidth: '120px'
            }}>
              <span style={{ fontSize: '18px', marginRight: '6px' }}>{f.icon}</span>
              <span style={{ fontSize: '12px', fontWeight: 900, color: '#ffffff' }}>{f.label}</span>
              <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.6)', fontWeight: 800, margin: '2px 0 0 0' }}>{f.sub}</p>
            </div>
          ))}
        </motion.div>

      </div>
    </div>
  );
}

