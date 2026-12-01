import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext.jsx';
import { useAudio } from '../context/AudioContext.jsx';

import { narrate, stopNarration } from '../utils/audio.js';
import {
  simRulerNarration, simConverterNarration,
  simSliderNarration, simSpotErrorNarration, simCompleteNarration,
} from '../utils/narration.js';

// ── helpers ──────────────────────────────────────────────────────────
function randInt(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }

// station order — auto-advances through A→B→C→D
const STATION_ORDER = ['ruler', 'convert', 'estimate', 'error'];
const STATION_META = {
  ruler:    { label: 'Ruler Lab',    icon: '📏', letter: 'A', total: 3 },
  convert:  { label: 'Converter',   icon: '🔄', letter: 'B', total: 8 },
  estimate: { label: 'Slider',      icon: '🎯', letter: 'C', total: 10 },
  error:    { label: 'Spot Error',  icon: '🔍', letter: 'D', total: 7 },
};

// ══════════════════════════════════════════════════════════════════════
// TAB A — Ruler Lab  (3 fixed questions)
// ══════════════════════════════════════════════════════════════════════
const RULER_ITEMS = [
  { name: 'Pencil',    emoji: '✏️', cm: 14, mm: 3, color: '#FBBF24' },
  { name: 'Eraser',   emoji: '🧹', cm: 5,  mm: 5, color: '#FB7185' },
  { name: 'Crayon',   emoji: '🖍️', cm: 9,  mm: 0, color: '#34D399' },
];

function RulerLab({ onComplete }) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [choices, setChoices] = useState([]);

  const item = RULER_ITEMS[idx];
  const correct = `${item.cm} cm ${item.mm} mm`;
  const totalMm = item.cm * 10 + item.mm;
  const maxCm = item.cm + 3;
  const W = 600;
  const padX = 24;
  const usableW = W - padX * 2;
  const pxPerMm = usableW / (maxCm * 10);
  const endX = padX + totalMm * pxPerMm;

  useEffect(() => {
    setPicked(null);
    const pool = new Set([
      correct,
      `${item.cm + 1} cm ${item.mm} mm`,
      `${item.cm} cm ${(item.mm + 3) % 10} mm`,
      `${item.cm - 1 < 1 ? item.cm + 2 : item.cm - 1} cm ${item.mm} mm`,
      `${item.cm} cm ${(item.mm + 5) % 10} mm`,
    ]);
    setChoices(shuffle([...pool].slice(0, 4)));
  }, [idx, correct, item.cm, item.mm]);

  const handlePick = (c) => {
    if (picked) return;
    setPicked(c);
  };

  const handleNext = () => {
    const nextIdx = idx + 1;
    if (nextIdx >= RULER_ITEMS.length) { onComplete(); return; }
    setIdx(nextIdx);
  };

  return (
    <div className="anim-slideUp" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {/* Station Title & Progress */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <h3 style={{ fontSize: '22px', fontWeight: 900, color: '#ffffff', margin: 0 }}>📏 Ruler Lab</h3>
        <span style={{ fontSize: '13px', color: '#f5a623', fontWeight: 900, background: 'rgba(245,166,35,0.18)', border: '1px solid #f5a623', borderRadius: '999px', padding: '3px 12px' }}>
          QUESTION {idx + 1} OF {RULER_ITEMS.length}
        </span>
      </div>
      <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.9)', fontWeight: 800, margin: 0 }}>
        Read the ruler and choose the correct measurement!
      </p>

      {/* Object Card */}
      <div style={{
        background: 'rgba(26,16,64,0.7)', border: '2px solid rgba(245,158,11,0.4)',
        borderRadius: '16px', padding: '12px 16px', boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
          <span style={{ fontSize: '36px' }}>{item.emoji}</span>
          <div>
            <p style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', margin: 0 }}>{item.name}</p>
            <p style={{ fontSize: '13px', color: '#f5a623', fontWeight: 800, margin: 0 }}>Where does the coloured bar end on the ruler?</p>
          </div>
        </div>
        <div style={{ background: 'rgba(0,0,0,0.28)', borderRadius: '12px', padding: '10px 8px' }}>
          <svg viewBox={`0 0 ${W} 96`} style={{ width: '100%', maxWidth: '580px', height: 'auto', display: 'block', margin: '0 auto' }}>
            {/* Red pointer arrow cleanly inside viewBox */}
            <polygon points={`${endX},16 ${endX - 6},4 ${endX + 6},4`} fill="#ef4444" />
            {/* Coloured object bar starting at 0, cleanly above ruler */}
            <rect x={padX} y="18" width={totalMm * pxPerMm} height="13" rx="4" fill={item.color} stroke="#ffffff" strokeWidth="1" opacity="0.95" />
            {/* Ruler body */}
            <rect x={padX - 8} y="38" width={usableW + 16} height="44" rx="5" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.5" />
            {/* Tick marks pointing down from top edge of ruler + labels below */}
            {Array.from({ length: maxCm * 10 + 1 }, (_, mm) => {
              const x = padX + mm * pxPerMm;
              const isCm = mm % 10 === 0; const isFive = mm % 5 === 0;
              const h = isCm ? 22 : isFive ? 15 : 9;
              return (
                <g key={mm}>
                  <line x1={x} y1={38} x2={x} y2={38 + h} stroke={isCm ? '#78350f' : '#92400e'} strokeWidth={isCm ? 2 : isFive ? 1.2 : 0.8} />
                  {isCm && <text x={x} y={76} textAnchor="middle" fontSize="11.5" fill="#78350f" fontWeight="900">{mm / 10}</text>}
                </g>
              );
            })}
            {/* Alignment drop line from bar tip to exact tick */}
            <line x1={endX} y1={31} x2={endX} y2={52} stroke="#ef4444" strokeWidth="1.8" strokeDasharray="3 2" />
            <text x={padX + usableW + 6} y={76} textAnchor="end" fontSize="9.5" fill="#b45309" fontWeight="900">cm</text>
          </svg>
        </div>
      </div>

      {/* Choices Grid */}
      {!picked ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          {choices.map(c => (
            <button key={c} className="answer-opt" onClick={() => handlePick(c)}
              style={{ fontSize: '18px', fontWeight: 900, padding: '14px' }}>{c}</button>
          ))}
        </div>
      ) : (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          style={{
            background: picked === correct ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)',
            border: `2px solid ${picked === correct ? '#22c55e' : '#ef4444'}`,
            borderRadius: '14px', padding: '14px', textAlign: 'center'
          }}>
          <div style={{ fontSize: '32px', marginBottom: '4px' }}>{picked === correct ? '🎉' : '🤔'}</div>
          <p style={{ fontSize: '18px', fontWeight: 900, color: '#ffffff', margin: '0 0 4px 0' }}>
            {picked === correct ? 'Correct!' : `Answer: ${correct}`}
          </p>
          {picked !== correct && (
            <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.85)', fontWeight: 800, margin: '0 0 8px 0' }}>
              💡 Count big marks = cm, small marks = mm
            </p>
          )}
          <button className="btn-yellow" style={{ fontSize: '15px', padding: '10px 26px', fontWeight: 900 }} onClick={handleNext}>
            {idx + 1 >= RULER_ITEMS.length ? '✅ Station Complete!' : 'Next Question →'}
          </button>
        </motion.div>
      )}

      {/* Rule Hint Box */}
      <div style={{ background: 'rgba(245,166,35,0.15)', border: '1.5px solid #f5a623', borderRadius: '12px', padding: '8px 14px', textAlign: 'center' }}>
        <p style={{ fontSize: '13px', fontWeight: 900, color: '#f5a623', margin: 0 }}>
          🔑 Always start from <strong>0</strong> &nbsp;·&nbsp; <strong>10 mm = 1 cm</strong>
        </p>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
// TAB B — Converter  (8 questions expanded)
// ══════════════════════════════════════════════════════════════════════
function makeConverterQuestions() {
  return [
    (() => { const m = randInt(1,6), c = randInt(10,90); return { q:`${m} m ${c} cm = _____ cm`, ans: m*100+c, hint:`${m} × 100 + ${c} = ${m*100+c}` }; })(),
    (() => { const m = randInt(2,9); return { q:`${m} m = _____ cm`, ans: m*100, hint:`${m} × 100 = ${m*100}` }; })(),
    (() => { const t = randInt(100,800); const m=Math.floor(t/100),r=t%100; return { q:`${t} cm = _____ m _____ cm`, ans:`${m} m ${r} cm`, hint:`${t} ÷ 100 = ${m} m, remainder ${r} cm`, isMixed:true, m, r }; })(),
    (() => { const m = randInt(3,7), c = randInt(5,45); return { q:`${m} m ${c} cm = _____ cm`, ans: m*100+c, hint:`Multiply metres by 100 and add extra centimetres: ${m*100} + ${c}` }; })(),
    (() => { const t = randInt(200,900); const m=Math.floor(t/100),r=t%100; return { q:`${t} cm = _____ m _____ cm`, ans:`${m} m ${r} cm`, hint:`${t} cm = ${m} m and ${r} cm`, isMixed:true, m, r }; })(),
    (() => { const m = randInt(4,8); return { q:`${m} m = _____ cm`, ans: m*100, hint:`${m} metres = ${m*100} cm` }; })(),
    (() => { const m = randInt(1,5), c = randInt(1,9); return { q:`${m} m ${c} cm = _____ cm`, ans: m*100+c, hint:`Careful with single-digit cm! ${m} m ${c} cm = ${m*100+c} cm` }; })(),
    (() => { const t = randInt(300,700); const m=Math.floor(t/100),r=t%100; return { q:`${t} cm = _____ m _____ cm`, ans:`${m} m ${r} cm`, hint:`${t} cm = ${m} m and ${r} cm`, isMixed:true, m, r }; })(),
  ];
}

function isWholeNum(str) {
  return /^\d+$/.test(str.trim());
}

function UnitConverter({ onComplete }) {
  const [qIdx, setQIdx] = useState(0);
  const [questions] = useState(() => makeConverterQuestions());
  const [inputA, setInputA] = useState('');
  const [inputB, setInputB] = useState('');
  const [result, setResult] = useState(null);
  const [metres, setMetres] = useState(2);
  const [cm, setCm] = useState(50);

  const q = questions[qIdx];
  const totalCm = metres * 100 + cm;
  const canSubmit = q.isMixed ? (isWholeNum(inputA) && isWholeNum(inputB)) : isWholeNum(inputA);

  const checkAnswer = () => {
    if (!canSubmit || result) return;
    let ok = false;
    if (q.isMixed) { ok = Number(inputA.trim()) === q.m && Number(inputB.trim()) === q.r; }
    else { ok = Number(inputA.trim()) === q.ans; }
    setResult(ok ? 'correct' : 'wrong');
  };

  const next = () => {
    const n = qIdx + 1;
    if (n >= questions.length) { onComplete(); return; }
    setQIdx(n); setInputA(''); setInputB(''); setResult(null);
  };

  return (
    <div className="anim-slideUp" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <h3 style={{ fontSize: '22px', fontWeight: 900, color: '#ffffff', margin: 0 }}>🔄 Unit Converter</h3>
        <span style={{ fontSize: '13px', color: '#f5a623', fontWeight: 900, background: 'rgba(245,166,35,0.18)', border: '1px solid #f5a623', borderRadius: '999px', padding: '3px 12px' }}>
          QUESTION {qIdx + 1} OF {questions.length}
        </span>
      </div>

      {/* Live Interactive Explorer with Presets */}
      <div style={{ background: 'rgba(26,16,64,0.7)', border: '2px solid rgba(167,139,250,0.4)', borderRadius: '14px', padding: '10px 14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
          <p style={{ fontSize: '11px', color: '#f5a623', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 }}>
            Interactive Explorer:
          </p>
          <span style={{ fontSize: '11px', background: 'rgba(245,166,35,0.2)', border: '1px solid #f5a623', borderRadius: '6px', padding: '2px 8px', color: '#f5a623', fontWeight: 900 }}>
            ⚡ 1 m = 100 cm
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', alignItems: 'center', marginBottom: '6px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '22px', fontWeight: 900, color: '#f5a623' }}>{metres} m</span>
          <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '16px', fontWeight: 900 }}>+</span>
          <span style={{ fontSize: '22px', fontWeight: 900, color: '#a78bfa' }}>{cm} cm</span>
          <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '16px', fontWeight: 900 }}>=</span>
          <span style={{ fontSize: '22px', fontWeight: 900, color: '#22c55e' }}>{totalCm} cm</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 800, color: '#f5a623', marginBottom: '2px' }}>
          <span>Metres (0–9 m)</span>
          <span>{metres} m = {metres * 100} cm</span>
        </div>
        <input type="range" min="0" max="9" value={metres} onChange={e => setMetres(+e.target.value)}
          style={{ width: '100%', accentColor: '#f5a623', height: '6px', marginBottom: '6px' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 800, color: '#a78bfa', marginBottom: '2px' }}>
          <span>Extra Centimetres (0–99 cm)</span>
          <span>{cm} cm</span>
        </div>
        <input type="range" min="0" max="99" value={cm} onChange={e => setCm(+e.target.value)}
          style={{ width: '100%', accentColor: '#a78bfa', height: '6px' }} />

        {/* Quick Set Presets */}
        <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', marginTop: '8px', flexWrap: 'wrap' }}>
          {[[1,0],[2,50],[4,15],[7,80]].map(([m,c]) => (
            <button key={`${m}-${c}`} onClick={() => { setMetres(m); setCm(c); }}
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '6px', padding: '3px 8px', fontSize: '11px', color: '#ffffff', fontWeight: 900, cursor: 'pointer' }}>
              Set {m}m {c}cm
            </button>
          ))}
        </div>
      </div>

      {/* Quiz Challenge Card */}
      <div style={{ background: 'rgba(26,16,64,0.8)', border: '2px solid #f5a623', borderRadius: '16px', padding: '14px', textAlign: 'center' }}>
        <p style={{ fontSize: '22px', fontWeight: 900, color: '#ffffff', margin: '0 0 10px 0' }}>{q.q}</p>
        {q.isMixed ? (
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input type="number" min="0" value={inputA} onChange={e => { setInputA(e.target.value); setResult(null); }}
                onKeyDown={e => e.key === 'Enter' && canSubmit && checkAnswer()}
                placeholder="0" disabled={!!result}
                style={{ width: '92px', background: 'rgba(255,255,255,0.12)', border: '2px solid #f5a623', borderRadius: '12px', padding: '8px', fontSize: '22px', fontWeight: 900, color: '#ffffff', textAlign: 'center', outline: 'none' }} />
              <span style={{ fontSize: '18px', fontWeight: 900, color: '#f5a623' }}>m</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input type="number" min="0" max="99" value={inputB} onChange={e => { setInputB(e.target.value); setResult(null); }}
                onKeyDown={e => e.key === 'Enter' && canSubmit && checkAnswer()}
                placeholder="0" disabled={!!result}
                style={{ width: '92px', background: 'rgba(255,255,255,0.12)', border: '2px solid #a78bfa', borderRadius: '12px', padding: '8px', fontSize: '22px', fontWeight: 900, color: '#ffffff', textAlign: 'center', outline: 'none' }} />
              <span style={{ fontSize: '18px', fontWeight: 900, color: '#a78bfa' }}>cm</span>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <input type="number" min="0" value={inputA} onChange={e => { setInputA(e.target.value); setResult(null); }}
              onKeyDown={e => e.key === 'Enter' && canSubmit && checkAnswer()}
              placeholder="Your answer" disabled={!!result}
              style={{ width: '180px', background: 'rgba(255,255,255,0.12)', border: '2px solid #f5a623', borderRadius: '12px', padding: '8px', fontSize: '24px', fontWeight: 900, color: '#ffffff', textAlign: 'center', outline: 'none' }} />
            <span style={{ fontSize: '20px', fontWeight: 900, color: '#22c55e' }}>cm</span>
          </div>
        )}
        {!result && (
          <button className="btn-yellow" style={{ marginTop: '12px', fontSize: '15px', padding: '9px 26px', fontWeight: 900, opacity: canSubmit ? 1 : 0.45, cursor: canSubmit ? 'pointer' : 'not-allowed' }} onClick={checkAnswer} disabled={!canSubmit}>
            Check Answer ✓
          </button>
        )}
      </div>

      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            style={{ background: result === 'correct' ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)', border: `2px solid ${result === 'correct' ? '#22c55e' : '#ef4444'}`, borderRadius: '14px', padding: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '28px', marginBottom: '2px' }}>{result === 'correct' ? '🎉' : '🤔'}</div>
            <p style={{ fontSize: '18px', fontWeight: 900, color: '#ffffff', margin: '0 0 2px 0' }}>
              {result === 'correct' ? 'Correct!' : `Answer: ${q.ans}`}
            </p>
            {result === 'wrong' && <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.85)', fontWeight: 800, margin: '0 0 6px 0' }}>💡 {q.hint}</p>}
            <button className="btn-yellow" style={{ fontSize: '14px', padding: '8px 22px', fontWeight: 900 }} onClick={next}>
              {qIdx + 1 >= questions.length ? '✅ Station Complete!' : 'Next Question →'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
// TAB C — Estimation Slider  (10 items expanded with benchmark buttons)
// ══════════════════════════════════════════════════════════════════════
const SLIDER_ITEMS = [
  { name:'pencil',       emoji:'✏️', actual:17,  max:50,  bench:'☝️ Finger width ≈ 1 cm · Hand span ≈ 15 cm' },
  { name:'textbook',     emoji:'📖', actual:30,  max:60,  bench:'🤚 Hand span ≈ 15 cm · Compare with 2 hand spans' },
  { name:'shoe',         emoji:'👟', actual:24,  max:50,  bench:'🤚 Hand span ≈ 15 cm · Ruler = 30 cm' },
  { name:'water bottle', emoji:'🍼', actual:25,  max:50,  bench:'🤚 Hand span ≈ 15 cm · Ruler = 30 cm' },
  { name:'forearm',      emoji:'💪', actual:30,  max:60,  bench:'🤚 Hand span ≈ 15 cm · About 2 hand spans!' },
  { name:'door height',  emoji:'🚪', actual:200, max:300, bench:'🧍 Grade 3 student ≈ 130 cm · Door is taller!' },
  { name:'toy car',      emoji:'🚗', actual:45,  max:100, bench:'📐 Standard school ruler = 30 cm' },
  { name:'bicycle',      emoji:'🚲', actual:150, max:250, bench:'📐 1 metre stick = 100 cm · Bike is longer than 1 m' },
  { name:'paperclip',    emoji:'📎', actual:3,   max:15,  bench:'☝️ Finger width ≈ 1 cm · Just a few fingers wide' },
  { name:'dining table', emoji:'🪑', actual:180, max:250, bench:'📐 1 metre stick = 100 cm · Almost 2 metre sticks long' },
];

function EstimationSlider({ onComplete }) {
  const [idx, setIdx] = useState(0);
  const [val, setVal] = useState(20);
  const [revealed, setRevealed] = useState(false);

  const item = SLIDER_ITEMS[idx];
  const diff = Math.abs(val - item.actual);
  const pct  = diff / item.actual;
  const stars = pct <= 0.05 ? 3 : pct <= 0.15 ? 2 : 1;
  const feedbackLabel = diff === 0 ? 'Exact!' : stars === 3 ? 'Near perfect!' : stars === 2 ? 'Great estimate!' : 'Keep practising!';
  const scaleJumps = [5, 10, 20, 40, 80, 120, 160].filter(v => v < item.max && v !== item.actual).slice(0, 4);

  useEffect(() => { setVal(Math.floor(item.max / 2)); setRevealed(false); }, [idx, item.max]);

  const next = () => {
    const n = idx + 1;
    if (n >= SLIDER_ITEMS.length) { onComplete(); return; }
    setIdx(n);
  };

  return (
    <div className="anim-slideUp" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <h3 style={{ fontSize: '22px', fontWeight: 900, color: '#ffffff', margin: 0 }}>🎯 Estimation Slider</h3>
        <span style={{ fontSize: '13px', color: '#f5a623', fontWeight: 900, background: 'rgba(245,166,35,0.18)', border: '1px solid #f5a623', borderRadius: '999px', padding: '3px 12px' }}>
          ITEM {idx + 1} OF {SLIDER_ITEMS.length}
        </span>
      </div>
      <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.9)', fontWeight: 800, margin: 0 }}>
        Estimate the length of each object, then reveal the answer!
      </p>

      <div style={{ background: 'rgba(26,16,64,0.75)', border: '2px solid rgba(245,166,35,0.5)', borderRadius: '16px', padding: '12px 14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '8px' }}>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: '11px', fontWeight: 900, color: '#f5a623', textTransform: 'uppercase', margin: '0 0 2px 0' }}>OBJECT</p>
            <p style={{ fontSize: '36px', margin: 0 }}>{item.emoji}</p>
            <p style={{ fontSize: '16px', fontWeight: 900, color: '#ffffff', margin: 0 }}>{item.name}</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: '11px', fontWeight: 900, color: '#f5a623', textTransform: 'uppercase', margin: '0 0 2px 0' }}>YOUR ESTIMATE</p>
            <p style={{ fontSize: '36px', fontWeight: 900, color: '#f5a623', margin: 0 }}>{val} cm</p>
          </div>
        </div>

        <input type="range" min={1} max={item.max} value={val}
          onChange={e => { setVal(+e.target.value); setRevealed(false); }}
          disabled={revealed}
          style={{ width: '100%', accentColor: '#f5a623', height: '8px', marginBottom: '4px' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 800, color: 'rgba(255,255,255,0.55)', marginBottom: '8px' }}>
          <span>1 cm</span>
          <span>{item.max} cm</span>
        </div>

        {/* Scale Quick Jump Buttons (strictly within slider max & never spoiling exact answer) */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginBottom: '8px', flexWrap: 'wrap' }}>
          {scaleJumps.map(v => (
            <button key={v} onClick={() => { setVal(v); setRevealed(false); }} disabled={revealed}
              style={{ background: val === v ? 'rgba(245,166,35,0.28)' : 'rgba(255,255,255,0.1)', border: `1px solid ${val === v ? '#f5a623' : 'rgba(255,255,255,0.25)'}`, borderRadius: '8px', padding: '3px 10px', fontSize: '11px', fontWeight: 900, color: '#ffffff', cursor: revealed ? 'default' : 'pointer' }}>
              {v} cm
            </button>
          ))}
        </div>

        {/* Dynamic Benchmark Hint */}
        <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '10px', padding: '6px 12px', textAlign: 'center', marginBottom: '10px' }}>
          <p style={{ fontSize: '12px', fontWeight: 900, color: '#ffffff', margin: 0 }}>
            💡 Benchmark Tip: <span style={{ color: '#f5a623' }}>{item.bench}</span>
          </p>
        </div>

        {!revealed ? (
          <button className="btn-yellow" style={{ width: '100%', justifyContent: 'center', padding: '10px', fontSize: '15px', fontWeight: 900 }} onClick={() => setRevealed(true)}>
            🔍 Reveal True Length!
          </button>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '12px', padding: '10px 12px', marginBottom: '8px', textAlign: 'center' }}>
              <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', fontWeight: 800, margin: '0 0 2px 0' }}>Actual length:</p>
              <p style={{ fontSize: '26px', fontWeight: 900, color: '#22c55e', margin: 0 }}>{item.actual} cm</p>
              <p style={{ fontSize: '13px', fontWeight: 900, color: '#ffffff', margin: '2px 0 8px 0' }}>
                {'⭐'.repeat(stars)}{'☆'.repeat(3 - stars)} — {feedbackLabel} {diff > 0 ? `(${diff} cm off)` : ''}
              </p>
              {/* Visual Comparison Bars */}
              <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 800, color: '#f5a623' }}>
                    <span>Your Estimate</span><span>{val} cm</span>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: '999px', height: '8px', overflow: 'hidden' }}>
                    <div style={{ width: `${(val / item.max) * 100}%`, height: '100%', background: '#f5a623', borderRadius: '999px' }} />
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 800, color: '#22c55e' }}>
                    <span>Actual Length</span><span>{item.actual} cm</span>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: '999px', height: '8px', overflow: 'hidden' }}>
                    <div style={{ width: `${(item.actual / item.max) * 100}%`, height: '100%', background: '#22c55e', borderRadius: '999px' }} />
                  </div>
                </div>
              </div>
            </div>
            <button className="btn-yellow" style={{ width: '100%', justifyContent: 'center', padding: '10px', fontSize: '15px', fontWeight: 900 }} onClick={next}>
              {idx + 1 >= SLIDER_ITEMS.length ? '✅ Station Complete!' : 'Next Object →'}
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
// TAB D — Spot the Error  (7 questions per round from 12 problem pool)
// ══════════════════════════════════════════════════════════════════════
const SPOT_PROBLEMS = [
  { q:'2 m 50 cm = 25 cm',            isCorrect:false, explain:'2 m = 200 cm, so 2 m 50 cm = 250 cm (not 25 cm)' },
  { q:'1 m 30 cm = 130 cm',           isCorrect:true,  explain:'✅ Correct! 1 × 100 + 30 = 130 cm' },
  { q:'400 cm = 4 m',                 isCorrect:true,  explain:'✅ Correct! 400 ÷ 100 = 4 m' },
  { q:'3 m 5 cm = 35 cm',             isCorrect:false, explain:'3 m = 300 cm, so 3 m 5 cm = 305 cm (not 35 cm)' },
  { q:'750 cm = 75 m',                isCorrect:false, explain:'750 ÷ 100 = 7.5 m = 7 m 50 cm (not 75 m)' },
  { q:'6 m 20 cm = 620 cm',           isCorrect:true,  explain:'✅ Correct! 6 × 100 + 20 = 620 cm' },
  { q:'5 m 4 cm = 54 cm',             isCorrect:false, explain:'5 m = 500 cm, so 5 m 4 cm = 504 cm (not 54 cm)' },
  { q:'900 cm = 9 m',                 isCorrect:true,  explain:'✅ Correct! 900 ÷ 100 = 9 m' },
  { q:'2 m string > 150 cm tape',     isCorrect:true,  explain:'✅ Correct! 2 m = 200 cm, which is longer than 150 cm' },
  { q:'10 m = 100 cm',                isCorrect:false, explain:'10 m = 1000 cm (not 100 cm)' },
  { q:'8 m 12 cm = 812 cm',            isCorrect:true,  explain:'✅ Correct! 8 × 100 + 12 = 812 cm' },
  { q:'100 mm = 10 cm',               isCorrect:true,  explain:'✅ Correct! 10 mm = 1 cm, so 100 mm = 10 cm' },
];

function SpotError({ onComplete }) {
  const [problems] = useState(() => {
    return shuffle(SPOT_PROBLEMS).slice(0, 7);
  });
  const [idx, setIdx]   = useState(0);
  const [picked, setPicked] = useState(null);

  const p = problems[idx];
  const userWasRight = picked !== null ? (picked === p.isCorrect) : null;

  const handlePick = (userSaysCorrect) => {
    if (picked !== null) return;
    setPicked(userSaysCorrect);
  };

  const next = () => {
    const n = idx + 1;
    if (n >= problems.length) { onComplete(); return; }
    setIdx(n); setPicked(null);
  };

  return (
    <div className="anim-slideUp" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '22px', fontWeight: 900, color: '#ffffff', margin: 0 }}>🔍 Spot the Error</h3>
        <span style={{ fontSize: '13px', color: '#f5a623', fontWeight: 900, background: 'rgba(245,166,35,0.18)', border: '1px solid #f5a623', borderRadius: '999px', padding: '3px 12px' }}>
          CHALLENGE {idx + 1} OF {problems.length}
        </span>
      </div>
      <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.9)', fontWeight: 800, margin: 0 }}>
        Is this measurement conversion <strong style={{ color: '#22c55e' }}>CORRECT</strong> or <strong style={{ color: '#ef4444' }}>WRONG</strong>?
      </p>

      <AnimatePresence mode="wait">
        <motion.div key={idx}
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
          style={{ background: 'rgba(26,16,64,0.75)', border: '2px solid rgba(245,166,35,0.5)', borderRadius: '18px', padding: '18px', textAlign: 'center' }}>

          <p style={{ fontSize: '28px', fontWeight: 900, color: '#ffffff', margin: '0 0 14px 0' }}>{p.q}</p>

          {picked === null ? (
            <div style={{ display: 'flex', gap: '14px', justifyContent: 'center' }}>
              <button
                style={{ background: 'rgba(34,197,94,0.25)', border: '2px solid #22c55e', color: '#ffffff',
                  fontWeight: 900, fontSize: '18px', padding: '12px 30px', borderRadius: '999px', cursor: 'pointer',
                  transition: 'all 0.15s' }}
                onClick={() => handlePick(true)}>
                ✅ Correct
              </button>
              <button
                style={{ background: 'rgba(239,68,68,0.25)', border: '2px solid #ef4444', color: '#ffffff',
                  fontWeight: 900, fontSize: '18px', padding: '12px 30px', borderRadius: '999px', cursor: 'pointer',
                  transition: 'all 0.15s' }}
                onClick={() => handlePick(false)}>
                ❌ Wrong
              </button>
            </div>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
              <div style={{
                background: userWasRight ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)',
                border: `2px solid ${userWasRight ? '#22c55e' : '#ef4444'}`,
                borderRadius: '14px', padding: '12px', marginBottom: '10px'
              }}>
                <div style={{ fontSize: '28px', marginBottom: '2px' }}>{userWasRight ? '🎉' : '🤔'}</div>
                <p style={{ fontSize: '18px', fontWeight: 900, color: '#ffffff', margin: '0 0 4px 0' }}>
                  {userWasRight ? 'Well spotted!' : 'Not quite!'}
                </p>
                <p style={{ fontSize: '14px', fontWeight: 800, color: 'rgba(255,255,255,0.9)', margin: 0 }}>{p.explain}</p>
              </div>
              <button className="btn-yellow" style={{ padding: '10px 28px', fontSize: '15px', fontWeight: 900 }} onClick={next}>
                {idx + 1 >= problems.length ? '✅ Station Complete!' : 'Next Challenge →'}
              </button>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
// Completion overlay — shown after all 4 stations done
// ══════════════════════════════════════════════════════════════════════
function CompletionOverlay({ onGoToPlay }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(10,6,32,0.94)', zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ textAlign: 'center', maxWidth: '480px', width: '100%' }}>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          style={{ fontSize: '80px', marginBottom: '16px' }}>🏆</motion.div>
        <h2 style={{ fontSize: '32px', fontWeight: 900, color: '#ffffff', marginBottom: '12px' }}>
          All Stations Complete!
        </h2>
        <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.9)', lineHeight: 1.6, fontWeight: 800, marginBottom: '24px' }}>
          Congratulations! You have completed all 4 simulation stations.<br />
          Now you are entering <strong style={{ color: '#f5a623', fontWeight: 900 }}>Practice Mode</strong> — 10 different worlds with 10 questions each.<br />
          All the best! 🌟
        </p>
        <button className="btn-yellow" style={{ fontSize: '18px', padding: '16px 40px', fontWeight: 900 }} onClick={onGoToPlay}>
          🎮 Enter Practice Mode →
        </button>
      </div>
    </motion.div>
  );
}

// ══════════════════════════════════════════════════════════════════════
// MAIN Simulate page — unlocked station tabs A, B, C, D
// ══════════════════════════════════════════════════════════════════════
export default function Simulate() {
  const navigate = useNavigate();
  const { markDone } = useGame();
  const { audioEnabled } = useAudio();
  const [stationIdx, setStationIdx] = useState(0);
  const [completedStations, setCompletedStations] = useState(() => new Set());
  const [showCompletion, setShowCompletion] = useState(false);

  const stationKey = STATION_ORDER[stationIdx];
  const stationNarrations = [simRulerNarration, simConverterNarration, simSliderNarration, simSpotErrorNarration];

  useEffect(() => {
    stopNarration();
    if (audioEnabled) narrate(stationNarrations[stationIdx](), true);
    return () => stopNarration();
  }, [stationIdx, audioEnabled]);

  const handleStationComplete = useCallback(() => {
    setCompletedStations(prev => new Set([...prev, stationKey]));
    const next = stationIdx + 1;
    if (next >= STATION_ORDER.length) {
      stopNarration();
      if (audioEnabled) narrate(simCompleteNarration(), true);
      setShowCompletion(true);
    } else {
      setStationIdx(next);
    }
  }, [stationIdx, stationKey, audioEnabled]);

  const handleGoToPlay = () => {
    stopNarration();
    markDone('simulate');
    navigate('/play');
  };

  return (
    <div className="page-bg relative z-10" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {showCompletion && <CompletionOverlay onGoToPlay={handleGoToPlay} />}

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', padding: '72px 16px 24px', maxWidth: '680px', margin: '0 auto', width: '100%' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '10px', flexShrink: 0 }}>
          <h2 style={{ fontSize: '26px', fontWeight: 900, color: '#ffffff', margin: '0 0 2px 0' }}>✏️ Simulate</h2>
          <p style={{ fontSize: '14px', color: '#f5a623', fontWeight: 900, margin: 0 }}>Explore all 4 stations freely — learn by playing!</p>
        </div>

        {/* Station Tabs */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap', justifyContent: 'center', flexShrink: 0 }}>
          {STATION_ORDER.map((key, i) => {
            const meta = STATION_META[key];
            const isActive = i === stationIdx;
            const isDone   = completedStations.has(key);
            return (
              <div key={key}
                onClick={() => { stopNarration(); setStationIdx(i); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  padding: '7px 14px', borderRadius: '999px', fontSize: '13px', fontWeight: 900,
                  background: isActive ? '#f5a623' : isDone ? 'rgba(34,197,94,0.25)' : 'rgba(255,255,255,0.08)',
                  color: isActive ? '#1a1040' : isDone ? '#22c55e' : 'rgba(255,255,255,0.85)',
                  border: isActive ? '2px solid #f5a623' : isDone ? '1px solid rgba(34,197,94,0.5)' : '1px solid rgba(255,255,255,0.2)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}>
                <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: isActive ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.15)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 900 }}>
                  {isDone ? '✓' : meta.letter}
                </span>
                <span>{meta.icon}</span>
                <span>{meta.label}</span>
                <span style={{ fontSize: '11px', opacity: 0.8 }}>({meta.total})</span>
              </div>
            );
          })}
        </div>

        {/* Simulation Panel Card */}
        <div style={{ background: 'rgba(26,16,64,0.65)', border: '2px solid rgba(255,255,255,0.15)', borderRadius: '20px', padding: '16px', width: '100%' }}>
          <AnimatePresence mode="wait">
            <motion.div key={stationKey}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
              {stationKey === 'ruler'    && <RulerLab    onComplete={handleStationComplete} />}
              {stationKey === 'convert'  && <UnitConverter onComplete={handleStationComplete} />}
              {stationKey === 'estimate' && <EstimationSlider onComplete={handleStationComplete} />}
              {stationKey === 'error'    && <SpotError    onComplete={handleStationComplete} />}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation bottom row */}
        <div style={{ marginTop: '10px', width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
          {stationIdx > 0 ? (
            <button className="btn-ghost" style={{ fontSize: '14px', padding: '8px 18px', fontWeight: 900 }}
              onClick={() => { stopNarration(); setStationIdx(s => s - 1); }}>
              ← Previous Station
            </button>
          ) : (
            <button className="btn-ghost" style={{ fontSize: '14px', padding: '8px 18px', fontWeight: 900 }}
              onClick={() => navigate('/story')}>
              ← Back to Story
            </button>
          )}

          {stationIdx < STATION_ORDER.length - 1 ? (
            <button className="btn-yellow" style={{ fontSize: '14px', padding: '8px 22px', fontWeight: 900 }}
              onClick={() => { stopNarration(); setStationIdx(s => s + 1); }}>
              Next Station →
            </button>
          ) : (
            <button className="btn-yellow" style={{ fontSize: '14px', padding: '8px 22px', fontWeight: 900 }}
              onClick={handleGoToPlay}>
              Go to Practice →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}



