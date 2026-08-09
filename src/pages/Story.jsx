import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Mascot from '../components/ui/Mascot.jsx';
import StoryIllustration from '../components/illustrations/StoryIllustration.jsx';
import { useGame } from '../context/GameContext.jsx';
import { useAudio } from '../context/AudioContext.jsx';
import { narrate, stopNarration } from '../utils/audio.js';
import {
  storySlide1Narration, storySlide2Narration,
  storySlide3Narration, storySlide4Narration,
} from '../utils/narration.js';

const SLIDE_NARRATIONS = [
  storySlide1Narration, storySlide2Narration,
  storySlide3Narration, storySlide4Narration,
];

// Content kept 100% UNCHANGED as requested
const SLIDES = [
  {
    title:'The Map Room Discovery',
    body:'Emma, Oliver, and Lily found a glowing treasure map in the old school library. It said: "Only those who understand the LANGUAGE OF LENGTH shall find the treasure." Emma whispered — do you know how to measure things?',
    mascotLine:'Let us explore the world of measurement together! 📏',
    highlight:'✨ "Only those who know length shall find the treasure!" ✨',
    mood:'excited',
  },
  {
    title:"Sam's Workshop — Norway 🔨",
    body:"Sam the Carpenter handed each child a ruler. 'Always start from ZERO,' he said. 'Ten small marks = one centimetre. A hundred centimetres = one metre.' They measured pencils, erasers, and planks of wood!",
    mascotLine:'Start from zero — always! Read in mm and cm! ✏️',
    highlight:'📏 10 mm = 1 cm · Always start from 0!',
    mood:'happy',
  },
  {
    title:"Lena's Giant Garden — Brazil 🌻",
    body:'The garden was enormous! Sunflowers taller than Oliver stood in rows. Lena handed them a metre stick. "For long things, use metres — this sunflower is 2 m 30 cm tall!" Oliver\'s eyes went wide.',
    mascotLine:'One metre equals 100 centimetres — use metres for big things! 🌱',
    highlight:'📐 1 m = 100 cm · Use metres for big objects!',
    mood:'excited',
  },
  {
    title:'The Race Track — Kenya 🏟️',
    body:"Emma jumped 145 cm. Noah jumped 1 m 52 cm. 'Who jumped further?' asked Lily. 'Convert to the same unit first!' 1 m 52 cm = 152 cm. So Noah won — by just 7 centimetres!",
    mascotLine:'Convert to the same unit before comparing lengths! ⚖️',
    highlight:'⚖️ Always use the SAME unit before comparing!',
    mood:'thinking',
  },
];

// Helper to highlight numbers, units, and key terms in extra-bold high-contrast font without modifying text
function HighlightedText({ text }) {
  const parts = text.split(/(\b(?:ZERO|10|100|145|152|7|1 m 52 cm|2 m 30 cm|10 mm|1 cm|100 cm|LANGUAGE OF LENGTH)\b|\d+\s*(?:cm|m|mm)?)/g);
  return (
    <span>
      {parts.map((part, i) => {
        const isKey = /^(ZERO|10|100|145|152|7|1 m 52 cm|2 m 30 cm|10 mm|1 cm|100 cm|LANGUAGE OF LENGTH|\d+\s*(?:cm|m|mm)?)$/i.test(part);
        if (isKey) {
          return (
            <strong key={i} style={{ color: '#f5a623', fontWeight: 900, fontSize: '1.05em' }}>
              {part}
            </strong>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </span>
  );
}

export default function Story() {
  const navigate     = useNavigate();
  const { markDone } = useGame();
  const { audioEnabled } = useAudio();
  const [slide, setSlide] = useState(0);

  const current  = SLIDES[slide];
  const progress = ((slide + 1) / SLIDES.length) * 100;

  useEffect(() => {
    stopNarration();
    if (audioEnabled) narrate(SLIDE_NARRATIONS[slide](), true);
    return () => stopNarration();
  }, [slide, audioEnabled]);

  const goNext = () => {
    stopNarration();
    if (slide < SLIDES.length - 1) {
      setSlide(s => s + 1);
    } else {
      markDone('story');
      navigate('/simulate');
    }
  };
  const goPrev = () => { stopNarration(); if (slide > 0) setSlide(s => s - 1); };

  return (
    <div className="page-bg relative z-10" style={{ height:'100vh', overflow:'hidden', display:'flex', flexDirection:'column' }}>

      <div style={{
        flex:1, display:'flex', flexDirection:'column',
        alignItems:'center', padding:'64px 16px 12px',
        maxWidth:'680px', margin:'0 auto', width:'100%', gap:'10px', overflow:'hidden',
      }}>

        {/* Progress header row */}
        <div style={{ width:'100%', display:'flex', alignItems:'center', justifyContent:'space-between', gap:'12px', flexShrink:0 }}>
          <span style={{ fontSize:'13px', fontWeight:900, color:'#f5a623', letterSpacing:'0.04em' }}>
            SLIDE {slide + 1} OF {SLIDES.length}
          </span>
          <div style={{ display:'flex', gap:'6px', flex:1, justifyContent:'center' }}>
            {SLIDES.map((_,i) => (
              <button key={i} onClick={() => { stopNarration(); setSlide(i); }}
                style={{
                  width: i===slide?'26px':'8px', height:'8px', borderRadius:'999px', border:'none', cursor:'pointer',
                  background: i===slide?'#f5a623':i<slide?'rgba(245,166,35,0.5)':'rgba(255,255,255,0.18)',
                  transition:'all 0.3s'
                }} />
            ))}
          </div>
          <span style={{ fontSize:'13px', fontWeight:900, color:'#ffffff' }}>{Math.round(progress)}%</span>
        </div>

        {/* High-contrast Progress Bar Track */}
        <div style={{ width:'100%', height:'4px', background:'rgba(255,255,255,0.12)', borderRadius:'999px', flexShrink:0 }}>
          <motion.div animate={{ width:`${progress}%` }} transition={{ duration:0.4 }}
            style={{ height:'4px', background:'#f5a623', borderRadius:'999px' }} />
        </div>

        {/* Main Story Card — Fits viewport in 1 frame (Zero Scroll) */}
        <AnimatePresence mode="wait">
          <motion.div key={slide}
            initial={{ opacity:0, x:24 }} animate={{ opacity:1, x:0 }}
            exit={{ opacity:0, x:-24 }} transition={{ duration:0.25 }}
            style={{
              background:'rgba(26,16,64,0.75)', border:'2px solid rgba(245,166,35,0.5)',
              borderRadius:'20px', overflow:'hidden', width:'100%', flex:1,
              display:'flex', flexDirection:'column', boxShadow:'0 12px 36px rgba(0,0,0,0.4)',
            }}>
            {/* Top Illustration Frame */}
            <div style={{ flexShrink:0 }}>
              <StoryIllustration slide={slide} />
            </div>

            {/* Bottom Content Frame with Large Extra-Bold High-Contrast Typography */}
            <div style={{ padding:'16px 22px', flex:1, display:'flex', flexDirection:'column', justifyContent:'space-between', gap:'10px', overflow:'hidden' }}>
              
              {/* Heading Title */}
              <h3 style={{ fontSize:'24px', fontWeight:900, color:'#f5a623', margin:0, flexShrink:0, letterSpacing:'-0.01em' }}>
                {current.title}
              </h3>

              {/* Main Body Text with Extra Bold High-Contrast Styling */}
              <p style={{ fontSize:'16px', lineHeight:1.55, color:'#ffffff', fontWeight:800, margin:0, flexShrink:0 }}>
                <HighlightedText text={current.body} />
              </p>

              {/* High-Contrast Key Highlight Badge */}
              <div style={{
                background:'rgba(245,166,35,0.2)', border:'2px solid #f5a623',
                borderRadius:'14px', padding:'12px 16px', flexShrink:0,
                boxShadow:'0 4px 16px rgba(245,166,35,0.15)',
              }}>
                <span style={{ fontSize:'16px', fontWeight:900, color:'#f5a623', display:'block', textAlign:'center' }}>
                  {current.highlight}
                </span>
              </div>

              {/* Mascot Guidance Speech Bubble */}
              <div style={{ display:'flex', alignItems:'center', gap:'12px', flexShrink:0, marginTop:'auto' }}>
                <Mascot size={42} mood={current.mood} />
                <div style={{
                  background:'rgba(255,255,255,0.14)', border:'1.5px solid rgba(255,255,255,0.3)',
                  borderRadius:'0 16px 16px 16px', padding:'10px 16px', fontSize:'15px', fontWeight:900,
                  color:'#ffffff', flex:1, lineHeight:1.4
                }}>
                  {current.mascotLine}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Footer Navigation Controls */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', width:'100%', gap:'12px', flexShrink:0 }}>
          {slide > 0 ? (
            <button className="btn-ghost" style={{ fontSize:'14px', padding:'10px 22px', fontWeight:900 }} onClick={goPrev}>
              ← Previous Slide
            </button>
          ) : <div />}
          <button className="btn-yellow" style={{ fontSize:'15px', padding:'12px 28px', fontWeight:900 }} onClick={goNext}>
            {slide < SLIDES.length - 1 ? 'Next Slide →' : 'Start Simulation Lab →'}
          </button>
        </div>
      </div>
    </div>
  );
}




