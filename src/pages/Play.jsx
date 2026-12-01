import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext.jsx';
import { useAudio } from '../context/AudioContext.jsx';
import { narrate, stopNarration, say } from '../utils/audio.js';
import { playWorldNarration, playCorrectNarration, playWrongNarration } from '../utils/narration.js';

// ── helpers ───────────────────────────────────────────────────────────
let seededRand = Math.random;
function setSeed(seed) {
  let s = seed;
  seededRand = function() {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}
function ri(a, b) { return Math.floor(seededRand() * (b - a + 1)) + a; }
function sh(a) {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(seededRand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
const WN = ['Emma','Oliver','Lily','Noah','Charlotte','Liam','Grace','Ethan','Ava','James'];
const rn = () => WN[ri(0, WN.length - 1)];

// ── Question diagram components — High Contrast & Extra Bold ───────────
function RulerDiagram({ cm, mm }) {
  const totalMm = cm * 10 + mm;
  const maxCm = cm + 2;
  const W = 600;
  const padX = 24;
  const usableW = W - padX * 2;
  const pxPerMm = usableW / (maxCm * 10);
  const endX = padX + totalMm * pxPerMm;
  return (
    <div style={{ background: 'rgba(0,0,0,0.28)', borderRadius: '12px', padding: '10px 8px', boxShadow: '0 4px 16px rgba(0,0,0,0.2)' }}>
      <svg viewBox={`0 0 ${W} 96`} style={{ width: '100%', maxWidth: '560px', height: 'auto', display: 'block', margin: '0 auto' }}>
        <polygon points={`${endX},16 ${endX - 6},4 ${endX + 6},4`} fill="#ef4444" />
        <rect x={padX} y="18" width={totalMm * pxPerMm} height="13" rx="4" fill="#FBBF24" stroke="#ffffff" strokeWidth="1" opacity="0.95" />
        <rect x={padX - 8} y="38" width={usableW + 16} height="44" rx="5" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.5" />
        {Array.from({ length: maxCm * 10 + 1 }, (_, m) => {
          const x = padX + m * pxPerMm;
          const isCm = m % 10 === 0; const isFive = m % 5 === 0;
          const h = isCm ? 22 : isFive ? 15 : 9;
          return (
            <g key={m}>
              <line x1={x} y1={38} x2={x} y2={38 + h} stroke={isCm ? '#78350f' : '#92400e'} strokeWidth={isCm ? 2 : isFive ? 1.2 : 0.8} />
              {isCm && <text x={x} y={76} textAnchor="middle" fontSize="11" fill="#78350f" fontWeight="900">{m / 10}</text>}
            </g>
          );
        })}
        <line x1={endX} y1={31} x2={endX} y2={52} stroke="#ef4444" strokeWidth="1.8" strokeDasharray="3 2" />
        <text x={padX + usableW + 6} y={76} textAnchor="end" fontSize="9.5" fill="#b45309" fontWeight="900">cm</text>
      </svg>
    </div>
  );
}

function PerimeterShapeDiagram({ name, sides }) {
  return (
    <div style={{ padding: '12px 16px', background: 'rgba(26,16,64,0.7)', border: '2px solid rgba(236,72,153,0.45)', borderRadius: '14px', textAlign: 'center' }}>
      <svg viewBox="0 0 260 120" style={{ width: '100%', maxWidth: '240px', height: 'auto', display: 'block', margin: '0 auto' }}>
        {name === 'square' && (
          <g>
            <rect x="85" y="22" width="90" height="76" rx="4" fill="rgba(236,72,153,0.2)" stroke="#ec4899" strokeWidth="3" />
            <text x="130" y="15" textAnchor="middle" fontSize="13" fill="#f5a623" fontWeight="900">{sides[0]} cm</text>
            <text x="184" y="64" textAnchor="start" fontSize="13" fill="#f5a623" fontWeight="900">{sides[1]} cm</text>
            <text x="130" y="114" textAnchor="middle" fontSize="13" fill="#f5a623" fontWeight="900">{sides[2]} cm</text>
            <text x="76" y="64" textAnchor="end" fontSize="13" fill="#f5a623" fontWeight="900">{sides[3]} cm</text>
          </g>
        )}
        {name === 'rectangle' && (
          <g>
            <rect x="55" y="26" width="150" height="68" rx="4" fill="rgba(236,72,153,0.2)" stroke="#ec4899" strokeWidth="3" />
            <text x="130" y="18" textAnchor="middle" fontSize="13" fill="#f5a623" fontWeight="900">{sides[0]} cm</text>
            <text x="213" y="64" textAnchor="start" fontSize="13" fill="#f5a623" fontWeight="900">{sides[1]} cm</text>
            <text x="130" y="111" textAnchor="middle" fontSize="13" fill="#f5a623" fontWeight="900">{sides[2]} cm</text>
            <text x="47" y="64" textAnchor="end" fontSize="13" fill="#f5a623" fontWeight="900">{sides[3]} cm</text>
          </g>
        )}
        {name === 'triangle' && (
          <g>
            <polygon points="130,18 55,96 205,96" fill="rgba(236,72,153,0.2)" stroke="#ec4899" strokeWidth="3" strokeLinejoin="round" />
            <text x="80" y="54" textAnchor="end" fontSize="13" fill="#f5a623" fontWeight="900">{sides[0]} cm</text>
            <text x="180" y="54" textAnchor="start" fontSize="13" fill="#f5a623" fontWeight="900">{sides[1]} cm</text>
            <text x="130" y="114" textAnchor="middle" fontSize="13" fill="#f5a623" fontWeight="900">{sides[2]} cm</text>
          </g>
        )}
      </svg>
    </div>
  );
}

function ConversionDiagram({ from, to, fromVal, toVal }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', padding: '12px 16px', background: 'rgba(26,16,64,0.7)', border: '2px solid rgba(167,139,250,0.4)', borderRadius: '14px' }}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.85)', fontWeight: 900, margin: '0 0 2px 0' }}>{from}</p>
        <p style={{ fontSize: '30px', fontWeight: 900, color: '#f5a623', margin: 0 }}>{fromVal}</p>
      </div>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: '11px', color: '#a78bfa', fontWeight: 900, margin: '0 0 2px 0' }}>× 100 →</p>
        <p style={{ fontSize: '26px', fontWeight: 900, color: '#ffffff', margin: 0 }}>↔</p>
        <p style={{ fontSize: '11px', color: '#a78bfa', fontWeight: 900, margin: '2px 0 0 0' }}>← ÷ 100</p>
      </div>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.85)', fontWeight: 900, margin: '0 0 2px 0' }}>{to}</p>
        <p style={{ fontSize: '30px', fontWeight: 900, color: '#22c55e', margin: 0 }}>{toVal}</p>
      </div>
    </div>
  );
}

function EstimationDiagram({ emoji, name, benchmarks }) {
  return (
    <div style={{ textAlign: 'center', padding: '12px 16px', background: 'rgba(26,16,64,0.7)', border: '2px solid rgba(245,166,35,0.4)', borderRadius: '14px' }}>
      <p style={{ fontSize: '50px', margin: '0 0 4px 0' }}>{emoji}</p>
      <p style={{ fontSize: '16px', fontWeight: 900, color: '#ffffff', margin: '0 0 8px 0' }}>{name}</p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
        {benchmarks.map(b => (
          <span key={b} style={{ fontSize: '12px', background: 'rgba(245,166,35,0.2)', border: '1px solid #f5a623', borderRadius: '8px', padding: '4px 10px', color: '#f5a623', fontWeight: 900 }}>
            {b}
          </span>
        ))}
      </div>
    </div>
  );
}

function WordProblemDiagram({ text, values }) {
  return (
    <div style={{ padding: '12px 16px', background: 'rgba(26,16,64,0.7)', border: '2px solid rgba(167,139,250,0.4)', borderRadius: '14px' }}>
      <p style={{ fontSize: '13px', color: '#f5a623', margin: '0 0 8px 0', fontWeight: 900 }}>📊 Breakdown:</p>
      {values.map((v, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px',
          background: i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'transparent', borderRadius: '8px', marginBottom: '4px' }}>
          <span style={{ fontSize: '14px', color: '#ffffff', fontWeight: 800 }}>{v.label}</span>
          <span style={{ fontSize: '15px', fontWeight: 900, color: '#f5a623' }}>{v.val}</span>
        </div>
      ))}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
// WORLD DEFINITIONS — 10 worlds, 10 questions each = 100 total
// (Content and logic kept 100% identical)
// ══════════════════════════════════════════════════════════════════════
function genW1() { // Ruler Meadow — ruler reading + unit selection
  setSeed(1000);
  const qs = [];
  const objs=[['pencil','cm',17,3,'✏️'],['eraser','cm',5,5,'🧹'],['crayon','cm',9,0,'🖍️'],['book cover','cm',20,0,'📚'],['paper clip','cm',3,2,'📎']];
  for(let i=0;i<5;i++){
    const [nm,,c,m,em]=objs[i]; const ans=`${c} cm ${m} mm`;
    const opts=sh([ans,`${c+1} cm ${m} mm`,`${c} cm ${(m+3)%10} mm`,`${c-1<1?c+2:c-1} cm ${m} mm`]);
    qs.push({q:`What measurement does the ruler show for the ${nm}?`,opts,ans,hint:`Count the big marks for centimetres and the small marks for millimetres. Remember: 10 mm = 1 cm.`,diagram:<RulerDiagram cm={c} mm={m}/>,type:'ruler',narration:`What measurement does the ruler show for the ${nm}? Count the big marks for centimetres and the small marks for millimetres.`});
  }
  const unitObjs=[['a pencil','cm','✏️'],['a swimming pool','m','🏊'],['a door','m','🚪'],['an ant','mm','🐜'],['a football field','m','⚽']];
  for(let i=0;i<5;i++){
    const [obj,unit,em]=unitObjs[i];
    const opts=sh(['mm','cm','m','km']);
    qs.push({q:`Which unit is best for measuring ${obj} ${em}?`,opts,ans:unit,hint:`Think about how big ${obj} is. Very tiny things use mm, small things use cm, and big things use m.`,diagram:<EstimationDiagram emoji={em} name={obj} benchmarks={['1 mm = ant width','1 cm = finger','1 m = door','1 km = road']}/>,type:'unit',narration:`Which unit is best for measuring ${obj}? Think about how big or small it is.`});
  }
  return sh(qs).slice(0,10);
}

function genW2() { // Conversion Canyon — m→cm
  setSeed(2000);
  return Array.from({length:10},(_,i)=>{
    const m=ri(1,8),c=ri(10,90),ans=m*100+c;
    const opts=sh([ans,ans+10,ans-10,ans+100]).filter(x=>x>0).slice(0,4).map(String);
    return{q:`${m} m ${c} cm = _____ cm`,opts,ans:String(ans),hint:`To convert metres to centimetres, multiply the metres by 100, then add the extra centimetres.`,diagram:<ConversionDiagram from="metres" to="centimetres" fromVal={`${m} m ${c} cm`} toVal={`? cm`}/>,type:'convert',narration:`${m} metres and ${c} centimetres equals how many centimetres? To convert metres, multiply by one hundred.`};
  });
}

function genW3() { // Estimation Island
  setSeed(3000);
  const items=[['pencil','✏️',17,50],['textbook','📖',30,60],['shoe','👟',24,50],['hand span','🤚',18,40],['desk height','🪑',75,120],['water bottle','🍼',25,50],['door height','🚪',200,250],['arm length','💪',60,100],['crayon','🖍️',9,20],['finger width','☝️',1,5]];
  return items.map(([nm,em,actual,max])=>{
    const wrong1=actual+ri(5,15),wrong2=actual-ri(5,12),wrong3=actual+ri(15,25);
    const opts=sh([actual,wrong1,wrong2<1?wrong3+5:wrong2,wrong3]).slice(0,4).map(x=>`${x} cm`);
    return{q:`Estimate the length of ${nm} ${em}`,opts,ans:`${actual} cm`,hint:`Use your body as a benchmark. Your finger is about 1 cm wide, your hand span is about 15 cm, and your forearm is about 30 cm.`,diagram:<EstimationDiagram emoji={em} name={nm} benchmarks={['☝️ 1 cm','🤚 15 cm','💪 30 cm','🚪 200 cm']}/>,type:'estimate',narration:`Estimate the length of ${nm}. Look at the benchmark clues below the picture to help you.`};
  });
}

function genW4() { // Metre Mountain — mixed unit maths
  setSeed(4000);
  return Array.from({length:10},(_,i)=>{
    const m=ri(1,5),c=ri(5,95),total=m*100+c;
    if(i%2===0){
      const opts=sh([total,total+5,total-5,total+50]).filter(x=>x>0).slice(0,4).map(String);
      return{q:`Convert ${m} m ${c} cm to centimetres`,opts,ans:String(total),hint:`First convert the metres to centimetres by multiplying by 100, then add the remaining centimetres.`,diagram:<ConversionDiagram from={`${m} m ${c} cm`} to="cm" fromVal={`${m} m ${c} cm`} toVal={`? cm`}/>,type:'convert',narration:`Convert ${m} metres and ${c} centimetres to centimetres. How do you convert metres to centimetres?`};
    }else{
      const tm=ri(100,900);const mm=Math.floor(tm/100),rm=tm%100;const ans=`${mm} m ${rm} cm`;
      const opts=sh([ans,`${mm+1} m ${rm} cm`,`${mm} m ${rm+10} cm`,`${mm-1<0?mm+1:mm-1} m ${rm} cm`]);
      return{q:`Convert ${tm} cm to metres and centimetres`,opts,ans,hint:`Divide the centimetres by 100 to find the metres. The remainder is the leftover centimetres.`,diagram:<ConversionDiagram from="cm" to="m + cm" fromVal={`${tm} cm`} toVal={`? m ? cm`}/>,type:'convert',narration:`Convert ${tm} centimetres into metres and centimetres. Divide by one hundred to find the metres.`};
    }
  });
}

function genW5() { // Comparison Creek
  setSeed(5000);
  return Array.from({length:10},(_,i)=>{
    let n1=rn(),n2=rn();
    if(n2===n1) n2=WN[(WN.indexOf(n1)+1)%WN.length];
    if(i%3===0){
      const a=ri(80,200);
      let b=ri(80,200);
      if(b===a) b=a+5>200?a-5:a+5;
      const opts=[`${a} cm`,`${b} cm`];
      const ans=`${Math.max(a,b)} cm`;
      return{q:`Who jumped further?\n${n1}: ${a} cm or ${n2}: ${b} cm?`,opts:sh(opts),ans,hint:`Compare the two numbers directly. The larger number means the longer jump.`,diagram:<WordProblemDiagram text="" values={[{label:n1,val:`${a} cm`},{label:n2,val:`${b} cm`}]}/>,type:'compare',narration:`${n1} jumped ${a} centimetres. ${n2} jumped ${b} centimetres. Who jumped further?`};
    }else{
      const m=ri(1,3),c=ri(10,90),totalCm=m*100+c;
      let other=ri(50,300);
      if(other===totalCm) other=totalCm+10;
      const ans=totalCm>other?`${m} m ${c} cm`:`${other} cm`;
      const opts=sh([`${m} m ${c} cm`,`${other} cm`]);
      return{q:`Which is longer: ${m} m ${c} cm or ${other} cm?`,opts,ans,hint:`Convert both measurements to the same unit first, then compare the numbers.`,diagram:<WordProblemDiagram text="" values={[{label:`${m} m ${c} cm`,val:`? cm`},{label:'Compare with',val:`${other} cm`}]}/>,type:'compare',narration:`Which is longer: ${m} metres and ${c} centimetres, or ${other} centimetres? Convert to the same unit first.`};
    }
  });
}

function genW6() { // Word Problem Woods
  setSeed(6000);
  const femaleNames = new Set(['Emma','Lily','Charlotte','Grace','Ava']);
  return Array.from({length:10},(_,i)=>{
    const name=rn(); const a=ri(20,80); const b=ri(10,50);
    if(i%2===0){
      const ans=a+b;
      const opts=sh([ans,ans+10,ans-5,ans+5]).filter(x=>x>0).slice(0,4).map(String);
      return{q:`${name} has two pieces of ribbon.\nOne is ${a} cm and the other is ${b} cm.\nHow long are they altogether?`,opts,ans:String(ans),hint:`When you join two lengths together, you add them. Think: which operation do you use to find the total?`,diagram:<WordProblemDiagram text="" values={[{label:'Ribbon 1',val:`${a} cm`},{label:'Ribbon 2',val:`${b} cm`},{label:'Total = ?',val:''}]}/>,type:'word',narration:`${name} has two pieces of ribbon. One is ${a} centimetres and the other is ${b} centimetres. How long are they altogether?`};
    }else{
      const total=ri(50,130),cut=ri(10,45);
      const ans2=total-cut;
      const pronoun = femaleNames.has(name) ? 'She' : 'He';
      const opts2=sh([ans2,ans2+10,ans2-10,ans2+5]).filter(x=>x>0).slice(0,4).map(String);
      return{q:`${name} had ${total} cm of string.\n${pronoun} used ${cut} cm.\nHow much string is left?`,opts:opts2,ans:String(ans2),hint:`When you take away part of a length, you subtract. Think: what operation finds what is remaining?`,diagram:<WordProblemDiagram text="" values={[{label:'Started with',val:`${total} cm`},{label:'Used',val:`${cut} cm`},{label:'Left = ?',val:''}]}/>,type:'word',narration:`${name} had ${total} centimetres of string and used ${cut} centimetres. How much string is left?`};
    }
  });
}

function genW7() { // Conversion Castle — advanced both ways
  setSeed(7000);
  return Array.from({length:10},(_,i)=>{
    if(i<5){
      const m=ri(2,9); const ans=m*100;
      const opts=sh([ans,ans+10,ans+100,ans-100]).filter(x=>x>0).slice(0,4).map(String);
      return{q:`${m} metres = _____ centimetres`,opts,ans:String(ans),hint:`${m} × 100 = ${ans}`,diagram:<ConversionDiagram from="m" to="cm" fromVal={`${m} m`} toVal={`? cm`}/>,type:'convert',narration:`${m} metres equals how many centimetres? Multiply by one hundred.`};
    }else{
      const total=ri(100,900); const m=Math.floor(total/100),r=total%100;
      const ans=`${m} m ${r} cm`;
      const opts=sh([ans,`${m+1} m ${r} cm`,`${m} m ${r+10} cm`,`${m-1<0?m+1:m-1} m ${r} cm`]);
      return{q:`${total} centimetres = _____ m _____ cm`,opts,ans,hint:`${total} ÷ 100 = ${m} m, remainder ${r} cm`,diagram:<ConversionDiagram from="cm" to="m + cm" fromVal={`${total} cm`} toVal={`? m ? cm`}/>,type:'convert',narration:`${total} centimetres equals how many metres and centimetres? Divide by one hundred.`};
    }
  });
}

function genW8() { // Perimeter Plaza
  setSeed(8000);
  const shapes=[
    {name:'square',sides:[5,5,5,5],emoji:'🔲'},
    {name:'rectangle',sides:[8,4,8,4],emoji:'▬'},
    {name:'triangle',sides:[6,7,8],emoji:'🔺'},
    {name:'square',sides:[10,10,10,10],emoji:'🔲'},
    {name:'rectangle',sides:[12,5,12,5],emoji:'▬'},
    {name:'triangle',sides:[9,9,9],emoji:'🔺'},
    {name:'rectangle',sides:[15,3,15,3],emoji:'▬'},
    {name:'square',sides:[7,7,7,7],emoji:'🔲'},
    {name:'triangle',sides:[10,12,8],emoji:'🔺'},
    {name:'rectangle',sides:[20,6,20,6],emoji:'▬'},
  ];
  return shapes.map(s=>{
    const ans=s.sides.reduce((a,b)=>a+b,0);
    const opts=sh([ans,ans+2,ans-2,ans+4]).filter(x=>x>0).slice(0,4).map(x=>`${x} cm`);
    return{q:`Find the perimeter of the ${s.name} ${s.emoji}.\nSides: ${s.sides.join(' cm, ')} cm`,opts,ans:`${ans} cm`,hint:`Add all sides: ${s.sides.join(' + ')} = ${ans} cm`,diagram:<PerimeterShapeDiagram name={s.name} sides={s.sides}/>,type:'perimeter',narration:`Find the perimeter of the ${s.name}. Add all the sides together.`};
  });
}

function genW9() { // Mixed Mastery — blend of all types
  const pool=[];
  pool.push(...genW2().slice(0,3));
  pool.push(...genW5().slice(0,3));
  pool.push(...genW6().slice(0,2));
  pool.push(...genW3().slice(0,2));
  setSeed(9000);
  return sh(pool).slice(0,10);
}

function genW10() { // Length Legend Challenge — hardest
  setSeed(10000);
  return Array.from({length:10},(_,i)=>{
    const name=rn();
    if(i<4){
      const m1=ri(1,4),c1=ri(10,90),m2=ri(1,3),c2=ri(10,90);
      const total=(m1*100+c1)+(m2*100+c2); const rm=Math.floor(total/100),rc=total%100;
      const ans=`${rm} m ${rc} cm`;
      const opts=sh([ans,`${rm+1} m ${rc} cm`,`${rm} m ${rc+10} cm`,`${rm-1<0?rm+1:rm-1} m ${rc} cm`]);
      return{q:`${name} walked ${m1} m ${c1} cm then ${m2} m ${c2} cm.\nWhat is the total distance?`,opts,ans,hint:`Convert: ${m1*100+c1} + ${m2*100+c2} = ${total} cm = ${rm} m ${rc} cm`,diagram:<WordProblemDiagram text="" values={[{label:'Walk 1',val:`${m1} m ${c1} cm`},{label:'Walk 2',val:`${m2} m ${c2} cm`},{label:'Total',val:'? m ? cm'}]}/>,type:'advanced',narration:`${name} walked ${m1} metres and ${c1} centimetres, then ${m2} metres and ${c2} centimetres. What is the total distance?`};
    }else{
      const total=ri(200,500),cut1=ri(50,100),cut2=ri(30,80);
      const left=total-cut1-cut2; const ans=left>0?`${left} cm`:`${total-cut1} cm`;
      const opts=sh([ans,`${left+10} cm`,`${left-10} cm`,`${left+20} cm`]).slice(0,4);
      return{q:`A rope is ${total} cm long.\n${name} cuts off ${cut1} cm, then ${cut2} cm.\nHow much is left?`,opts,ans,hint:`${total} - ${cut1} - ${cut2} = ${left} cm`,diagram:<WordProblemDiagram text="" values={[{label:'Original',val:`${total} cm`},{label:'Cut 1',val:`${cut1} cm`},{label:'Cut 2',val:`${cut2} cm`},{label:'Remaining',val:'? cm'}]}/>,type:'advanced',narration:`A rope is ${total} centimetres long. ${name} cuts off ${cut1} centimetres, then ${cut2} centimetres. How much is left?`};
    }
  });
}

const WORLDS = [
  { id:1,  name:'Ruler Meadow',        emoji:'📏', sub:'Ruler reading & unit selection', color:'#3b82f6', generate:genW1  },
  { id:2,  name:'Conversion Canyon',   emoji:'🔄', sub:'Metres to centimetres',          color:'#a855f7', generate:genW2  },
  { id:3,  name:'Estimation Island',   emoji:'🎯', sub:'Estimating lengths',             color:'#f59e0b', generate:genW3  },
  { id:4,  name:'Metre Mountain',      emoji:'⛰️', sub:'Mixed unit maths',               color:'#14b8a6', generate:genW4  },
  { id:5,  name:'Comparison Creek',    emoji:'⚖️', sub:'Compare & order lengths',        color:'#f43f5e', generate:genW5  },
  { id:6,  name:'Word Problem Woods',  emoji:'🌲', sub:'One & two step problems',         color:'#22c55e', generate:genW6  },
  { id:7,  name:'Conversion Castle',   emoji:'🏰', sub:'Advanced unit conversion',       color:'#8b5cf6', generate:genW7  },
  { id:8,  name:'Perimeter Plaza',     emoji:'🔲', sub:'Find perimeters of shapes',      color:'#ec4899', generate:genW8  },
  { id:9,  name:'Mixed Mastery',       emoji:'🌟', sub:'All topics combined',            color:'#f97316', generate:genW9  },
  { id:10, name:'Length Legend',       emoji:'🏆', sub:'Ultimate challenge!',            color:'#f5a623', generate:genW10 },
];

// ══════════════════════════════════════════════════════════════════════
// World Select Screen — High Contrast & Bold UI
// ══════════════════════════════════════════════════════════════════════
function WorldSelect({ onSelect, worldUnlocked }) {
  return (
    <div className="anim-fadeIn" style={{ width: '100%', maxWidth: '600px', display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center', marginBottom: '14px', flexShrink: 0 }}>
        <div style={{ fontSize: '40px', marginBottom: '2px' }}>🏆</div>
        <h2 style={{ fontSize: '30px', fontWeight: 900, color: '#ffffff', marginBottom: '4px' }}>Choose Your Practice World!</h2>
        <p style={{ fontSize: '15px', color: '#f5a623', fontWeight: 900, margin: 0 }}>Complete each world to unlock the next! 10 questions per world.</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
        {WORLDS.map(w => {
          const unlocked = w.id <= worldUnlocked;
          return (
            <div key={w.id} className={`world-row ${unlocked ? 'unlocked' : 'locked'}`}
              onClick={() => unlocked && onSelect(w)}
              style={{
                display: 'flex', alignItems: 'center', gap: '14px', padding: '12px 18px',
                background: unlocked ? 'rgba(26,16,64,0.75)' : 'rgba(255,255,255,0.05)',
                border: unlocked ? `2px solid ${w.color}` : '1px solid rgba(255,255,255,0.1)',
                borderRadius: '16px', cursor: unlocked ? 'pointer' : 'not-allowed',
                transition: 'all 0.2s',
              }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', flexShrink: 0,
                background: unlocked ? w.color : 'rgba(255,255,255,0.08)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px',
                boxShadow: unlocked ? `0 0 16px ${w.color}60` : 'none' }}>
                {unlocked ? w.emoji : '🔒'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <p style={{ fontSize: '18px', fontWeight: 900, color: unlocked ? '#ffffff' : 'rgba(255,255,255,0.4)', margin: 0 }}>
                    {w.id}. {w.name}
                  </p>
                  {unlocked && <span style={{ fontSize: '12px', background: `${w.color}30`, border: `1.5px solid ${w.color}`, borderRadius: '999px', padding: '2px 10px', color: '#ffffff', fontWeight: 900 }}>10 Qs</span>}
                </div>
                <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.8)', fontWeight: 800, margin: 0 }}>{w.sub}</p>
              </div>
              {unlocked && <button className="btn-green" style={{ flexShrink: 0, fontSize: '14px', padding: '8px 22px', fontWeight: 900 }}>▶ PRACTICE</button>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
// Answer popup overlays — correct / wrong
// ══════════════════════════════════════════════════════════════════════
function CorrectPop({ onNext, explanation }) {
  React.useEffect(() => {
    const t = setTimeout(onNext, 1000);
    return () => clearTimeout(t);
  }, [onNext]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.75 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.75 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 300,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div style={{
        background: '#22c55e', border: '3px solid #ffffff',
        borderRadius: '24px', padding: '32px 40px',
        textAlign: 'center', minWidth: '240px', maxWidth: '320px',
        boxShadow: '0 12px 48px rgba(0,0,0,0.6)',
      }}>
        <div style={{ fontSize: '64px', marginBottom: '8px', lineHeight: 1 }}>🎉</div>
        <h3 style={{ fontSize: '30px', fontWeight: 900, color: '#ffffff', margin: '0 0 6px' }}>
          Correct! 🎉
        </h3>
        {explanation && (
          <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.95)', fontWeight: 800, margin: 0 }}>
            {explanation}
          </p>
        )}
      </div>
    </motion.div>
  );
}

function WrongPop({ correctAnswer, onNext }) {
  React.useEffect(() => {
    const t = setTimeout(onNext, 1600);
    return () => clearTimeout(t);
  }, [onNext]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.75 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.75 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 300,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div style={{
        background: '#ef4444', border: '3px solid #ffffff',
        borderRadius: '24px', padding: '32px 40px',
        textAlign: 'center', minWidth: '240px', maxWidth: '320px',
        boxShadow: '0 12px 48px rgba(0,0,0,0.6)',
      }}>
        <div style={{ fontSize: '64px', marginBottom: '8px', lineHeight: 1 }}>🤔</div>
        <h3 style={{ fontSize: '30px', fontWeight: 900, color: '#ffffff', margin: '0 0 6px' }}>
          Not quite!
        </h3>
        <p style={{ fontSize: '16px', color: '#ffffff', fontWeight: 900, margin: 0 }}>
          Correct answer: {correctAnswer}
        </p>
      </div>
    </motion.div>
  );
}

// ══════════════════════════════════════════════════════════════════════
// GamePlay — practice mode questions UI (All 10 Worlds)
// Extra Bold Typography, High Contrast, Single-Viewport Layout
// ══════════════════════════════════════════════════════════════════════
function GamePlay({ world, onFinish, onBack }) {
  const { audioEnabled } = useAudio();
  const questions = useMemo(() => world.generate(), [world.id]);
  const [qIdx, setQIdx]       = useState(0);
  const [stars, setStars]     = useState(0);
  const [streak, setStreak]   = useState(1);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked]   = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [showHint, setShowHint]   = useState(false);
  const [popup, setPopup]     = useState(null);

  const q = questions[qIdx];
  const progress = (qIdx / questions.length) * 100;

  useEffect(() => {
    stopNarration();
    if (audioEnabled && q && q.narration) {
      const segments = qIdx === 0
        ? [...playWorldNarration(world.id), say(q.narration)]
        : [say(q.narration)];
      narrate(segments, true);
    }
    return () => stopNarration();
  }, [qIdx, q, world.id, audioEnabled]);

  const handleNext = useCallback(() => {
    setPopup(null);
    if (qIdx >= questions.length - 1) {
      onFinish({
        stars,
        correct,
        total: questions.length,
        passed: true,
      });
      return;
    }
    setQIdx(i => i + 1);
    setPicked(null);
    setIsCorrect(null);
    setShowHint(false);
  }, [qIdx, questions.length, onFinish, stars, correct]);

  const handlePick = useCallback((opt) => {
    if (picked) return;
    const ok = opt === q.ans;
    setPicked(opt);
    setIsCorrect(ok);
    setShowHint(false);
    if (ok) {
      setStars(s => s + streak);
      setStreak(s => Math.min(s + 1, 5));
      setCorrect(c => c + 1);
    } else {
      setStreak(1);
    }
    stopNarration();
    if (audioEnabled) narrate(ok ? playCorrectNarration() : playWrongNarration(), true);
    setPopup(ok ? 'correct' : 'wrong');
  }, [picked, q, streak, audioEnabled]);

  return (
    <div style={{ width: '100%', maxWidth: '620px', position: 'relative' }}>
      <AnimatePresence>
        {popup === 'correct' && (
          <CorrectPop
            onNext={handleNext}
            explanation={`${q.ans}`}
          />
        )}
        {popup === 'wrong' && (
          <WrongPop
            correctAnswer={q.ans}
            onNext={handleNext}
          />
        )}
      </AnimatePresence>

      {/* World Badge + Back to Worlds */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
        <button className="btn-ghost" style={{ fontSize: '12px', padding: '6px 14px', fontWeight: 900 }} onClick={() => { stopNarration(); onBack(); }}>
          ← All Worlds
        </button>
        <span style={{
          background: 'rgba(26,16,64,0.85)', border: `2px solid ${world.color}`,
          borderRadius: '999px', padding: '6px 20px', fontSize: '15px', fontWeight: 900, color: '#ffffff',
          boxShadow: `0 0 12px ${world.color}40`,
        }}>
          {world.emoji} {world.name}
        </span>
        <div style={{ width: '88px' }} className="hidden sm:block" />
      </div>

      {/* HUD Bar */}
      <div style={{
        background: 'rgba(26,16,64,0.75)', border: '2px solid rgba(255,255,255,0.18)',
        borderRadius: '16px', padding: '10px 20px', marginBottom: '8px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '20px' }}>⭐</span>
          <span style={{ fontSize: '20px', fontWeight: 900, color: '#f5a623' }}>{stars}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ fontSize: '18px' }}>🔥</span>
          <span style={{ fontSize: '18px', fontWeight: 900, color: '#f97316' }}>{streak}x</span>
        </div>
        <span style={{ fontSize: '15px', color: '#22c55e', fontWeight: 900 }}>
          ✅ {correct}/{questions.length}
        </span>
      </div>

      {/* Progress Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'rgba(255,255,255,0.85)', fontWeight: 900, marginBottom: '4px' }}>
        <span>QUESTION {qIdx + 1} OF {questions.length}</span>
        <span>{Math.round(progress)}%</span>
      </div>
      <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: '999px', height: '8px', marginBottom: '12px' }}>
        <motion.div animate={{ width: `${progress}%` }} style={{ height: '8px', background: '#f5a623', borderRadius: '999px' }} />
      </div>

      {/* Main Question Card */}
      <AnimatePresence mode="wait">
        <motion.div key={qIdx}
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}
          style={{
            background: 'rgba(26,16,64,0.75)', border: '2px solid rgba(167,139,250,0.5)',
            borderRadius: '20px', padding: '20px', marginBottom: '10px',
            boxShadow: '0 10px 36px rgba(0,0,0,0.3)',
          }}>

          {/* Diagram Component */}
          {q.diagram && (
            <div style={{ marginBottom: '12px' }}>{q.diagram}</div>
          )}

          {/* Question Text */}
          <p style={{
            fontSize: '22px', fontWeight: 900, color: '#ffffff', lineHeight: 1.4,
            marginBottom: '16px', textAlign: 'center', whiteSpace: 'pre-line',
          }}>
            {q.q}
          </p>

          {/* Choices Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {q.opts.map((opt, idx) => {
              let bg = 'rgba(255,255,255,0.08)'; let border = 'rgba(255,255,255,0.2)';
              if (picked) {
                if (opt === q.ans)    { bg = 'rgba(34,197,94,0.35)';  border = '#22c55e'; }
                else if (opt === picked) { bg = 'rgba(239,68,68,0.35)'; border = '#ef4444'; }
              }
              return (
                <button key={`${opt}-${idx}`}
                  onClick={() => handlePick(opt)}
                  disabled={!!picked}
                  style={{
                    background: bg, border: `2px solid ${border}`,
                    borderRadius: '14px', padding: '16px 12px',
                    fontSize: '20px', fontWeight: 900, color: '#ffffff',
                    cursor: picked ? 'default' : 'pointer',
                    transition: 'all 0.15s', textAlign: 'center',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                  }}>
                  {opt}
                </button>
              );
            })}
          </div>

          {/* Hint Button & Drawer */}
          {!picked && (
            <button onClick={() => setShowHint(s => !s)}
              style={{
                marginTop: '12px', width: '100%',
                background: 'rgba(245,166,35,0.18)', border: '1.5px solid #f5a623',
                borderRadius: '12px', padding: '10px', fontSize: '15px', fontWeight: 900,
                color: '#f5a623', cursor: 'pointer', transition: 'all 0.15s'
              }}>
              💡 {showHint ? 'Hide Hint' : 'Show Hint'}
            </button>
          )}
          {showHint && !picked && (
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
              style={{
                marginTop: '8px', background: 'rgba(245,166,35,0.2)',
                border: '2px solid #f5a623', borderRadius: '12px',
                padding: '12px', fontSize: '15px', fontWeight: 800,
                color: '#ffffff', textAlign: 'center',
              }}>
              {q.hint}
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
// World Results Screen
// ══════════════════════════════════════════════════════════════════════
function WorldResults({ result, world, onRetry, onNext, isLast }) {
  const pct = Math.round((result.correct / result.total) * 100);
  return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
      style={{ textAlign: 'center', maxWidth: '460px', width: '100%' }}>
      <div style={{ fontSize: '68px', marginBottom: '10px' }}>{pct >= 80 ? '🏆' : pct >= 60 ? '🌟' : '💪'}</div>
      <h2 style={{ fontSize: '30px', fontWeight: 900, color: '#ffffff', marginBottom: '8px' }}>
        {pct >= 80 ? 'World Complete!' : pct >= 60 ? 'Good Effort!' : 'Keep Practising!'}
      </h2>

      {/* Score card */}
      <div style={{ background: 'rgba(26,16,64,0.8)', border: '2px solid rgba(255,255,255,0.2)',
        borderRadius: '20px', padding: '20px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: '16px' }}>
          {[
            { icon: '✅', val: `${result.correct}/${result.total}`, label: 'Correct' },
            { icon: '⭐', val: result.stars, label: 'Stars' },
            { icon: '🎯', val: `${pct}%`, label: 'Score' },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <span style={{ fontSize: '28px' }}>{s.icon}</span>
              <p style={{ fontSize: '26px', fontWeight: 900, color: '#f5a623', margin: '4px 0 0' }}>{s.val}</p>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', fontWeight: 800 }}>{s.label}</p>
            </div>
          ))}
        </div>
        <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: '999px', height: '10px' }}>
          <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1.2, ease: 'easeOut' }}
            style={{ height: '10px', background: pct >= 80 ? '#22c55e' : pct >= 60 ? '#f5a623' : '#ef4444', borderRadius: '999px' }} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button className="btn-ghost" style={{ fontWeight: 900, fontSize: '15px', padding: '10px 24px' }} onClick={onRetry}>↺ Retry</button>
        {result.passed && !isLast && (
          <button className="btn-yellow" style={{ fontWeight: 900, fontSize: '15px', padding: '10px 28px' }} onClick={onNext}>Next World →</button>
        )}
        {result.passed && isLast && (
          <button className="btn-yellow" style={{ fontWeight: 900, fontSize: '15px', padding: '10px 28px' }} onClick={onNext}>🎓 See Results →</button>
        )}
        {!result.passed && (
          <button className="btn-yellow" style={{ fontWeight: 900, fontSize: '15px', padding: '10px 28px' }} onClick={onRetry}>Try Again</button>
        )}
      </div>
    </motion.div>
  );
}

// ══════════════════════════════════════════════════════════════════════
// MAIN Play page
// ══════════════════════════════════════════════════════════════════════
export default function Play() {
  const navigate = useNavigate();
  const { worldUnlocked, unlockWorld, addStars, addXP, markDone, recordWorldScore } = useGame();
  const { audioEnabled } = useAudio();
  const [selectedWorld, setSelectedWorld] = useState(null);
  const [result, setResult] = useState(null);

  const handleSelect = useCallback((w) => {
    stopNarration();
    setSelectedWorld(w); setResult(null);
  }, []);

  const handleFinish = useCallback((res) => {
    setResult(res);
    addStars(res.stars); addXP(res.stars * 10);
    recordWorldScore({ worldId: selectedWorld.id, worldName: selectedWorld.name, correct: res.correct, total: res.total, stars: res.stars });
    if (res.passed) unlockWorld(selectedWorld.id + 1);
  }, [selectedWorld, addStars, addXP, recordWorldScore, unlockWorld]);

  const handleNext = useCallback(() => {
    if (selectedWorld?.id >= WORLDS.length) {
      markDone('play'); navigate('/reflect');
    } else {
      setSelectedWorld(null); setResult(null);
    }
  }, [selectedWorld, markDone, navigate]);

  return (
    <div className="page-bg relative z-10" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', padding: '72px 16px 24px' }}>

        {!selectedWorld && <WorldSelect worldUnlocked={worldUnlocked} onSelect={handleSelect} />}
        {selectedWorld && !result && <GamePlay world={selectedWorld} onFinish={handleFinish} onBack={() => { setSelectedWorld(null); setResult(null); }} />}
        {result && <WorldResults result={result} world={selectedWorld} onRetry={() => { setResult(null); }} onNext={handleNext} isLast={selectedWorld?.id >= WORLDS.length} />}
      </div>
    </div>
  );
}


