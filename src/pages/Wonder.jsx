import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Mascot from '../components/ui/Mascot.jsx';
import { useGame } from '../context/GameContext.jsx';
import { useAudio } from '../context/AudioContext.jsx';
import { narrate, stopNarration } from '../utils/audio.js';
import { wonderNarration } from '../utils/narration.js';

export default function Wonder() {
  const navigate   = useNavigate();
  const { markDone } = useGame();
  const { audioEnabled } = useAudio();

  // Play wonder narration once on mount — stop any running audio first
  useEffect(() => {
    stopNarration();
    if (audioEnabled) narrate(wonderNarration(), true);
    return () => stopNarration();
  }, [audioEnabled]);

  const handleInvestigate = () => {
    stopNarration();          // stop before navigating — no overlap
    markDone('wonder');
    navigate('/story');
  };

  return (
    <div className="page-bg relative z-10" style={{ minHeight:'100vh', display:'flex', flexDirection:'column' }}>

      <div style={{
        flex:1, display:'flex', flexDirection:'column',
        alignItems:'center', justifyContent:'center',
        padding:'76px 16px 24px', maxWidth:'640px', margin:'0 auto', width:'100%',
      }}>
        {/* Mascot + bubble */}
        <motion.div initial={{ opacity:0, y:-16 }} animate={{ opacity:1, y:0 }}
          className="mascot-bubble" style={{ marginBottom:'20px' }}>
          <div className="anim-float"><Mascot size={60} mood="wonder" /></div>
          <div className="bubble-text" style={{ fontSize:'16px', fontWeight:800, padding:'10px 20px' }}>
            Hmm... I wonder... 🤔
          </div>
        </motion.div>

        {/* Wonder card */}
        <motion.div initial={{ opacity:0, scale:0.94 }} animate={{ opacity:1, scale:1 }}
          transition={{ delay:0.15 }}
          style={{
            background:'rgba(93,63,211,0.28)', border:'2px solid rgba(167,139,250,0.5)',
            boxShadow:'0 12px 40px rgba(0,0,0,0.3)',
            borderRadius:'24px', padding:'clamp(22px, 4vw, 36px) clamp(16px, 4vw, 32px)', width:'100%', textAlign:'center',
          }}>
          {/* Question mark circle */}
          <div style={{
            width:'72px', height:'72px', borderRadius:'50%',
            background:'linear-gradient(135deg, rgba(167,139,250,0.4), rgba(124,58,237,0.6))',
            border:'2px solid rgba(255,255,255,0.4)',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:'36px', margin:'0 auto 18px', boxShadow:'0 0 20px rgba(167,139,250,0.4)'
          }}>❓</div>

          <h2 style={{ fontSize:'clamp(20px, 4vw, 26px)', fontWeight:900, color:'white', lineHeight:1.35, marginBottom:'12px' }}>
            Emma has a <span style={{ color:'#f5a623', fontSize:'clamp(22px, 4.2vw, 28px)', fontWeight:900 }}>1 m 50 cm</span> ribbon and uses <span style={{ color:'#22c55e', fontSize:'clamp(22px, 4.2vw, 28px)', fontWeight:900 }}>85 cm</span>.<br />
            How much ribbon is left?
          </h2>
          <p style={{ fontSize:'16px', color:'rgba(255,255,255,0.7)', fontWeight:700, fontStyle:'italic', marginBottom:'24px' }}>
            What if the numbers aren't in the same unit?
          </p>

          {/* Hint strip */}
          <div style={{
            background:'rgba(245,166,35,0.15)', border:'2px solid rgba(245,166,35,0.5)',
            borderRadius:'14px', padding:'14px 20px', marginBottom:'28px'
          }}>
            <p style={{ fontSize:'16px', fontWeight:900, color:'#f5a623', margin:0, letterSpacing:'0.02em' }}>
              ✨ Key Rule: Convert to the same unit first! ✨
            </p>
          </div>

          <button className="btn-yellow" style={{ fontSize:'19px', padding:'16px 42px', fontWeight:900 }}
            onClick={handleInvestigate}>
            🔍 Let's Investigate!
          </button>
        </motion.div>
      </div>
    </div>
  );
}

