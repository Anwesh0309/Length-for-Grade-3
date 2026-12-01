import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useGame } from '../../context/GameContext.jsx';
import { stopNarration } from '../../utils/audio.js';
import AudioBtn from './AudioBtn.jsx';

const STEP_META = [
  { key: 'wonder',   label: 'Wonder',   icon: '🔮', path: '/wonder'   },
  { key: 'story',    label: 'Story',    icon: '📖', path: '/story'    },
  { key: 'simulate', label: 'Simulate', icon: '✏️', path: '/simulate' },
  { key: 'play',     label: 'Practice', icon: '🎮', path: '/play'     },
  { key: 'reflect',  label: 'Reflect',  icon: '📝', path: '/reflect'  },
];

export default function TopNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { completed, resetGame } = useGame();

  if (pathname === '/') return null;

  const handleHomeClick = () => {
    stopNarration();
    resetGame();
    navigate('/');
  };

  return (
    <nav className="topnav">
      <button
        className="home-btn"
        onClick={handleHomeClick}
        title="Back to Home"
      >
        🏠 <span className="home-btn-text">Home</span>
      </button>

      <div className="nav-center-group">
        <div className="step-tabs">
          {STEP_META.map((step, i) => {
            const isActive = pathname === step.path || pathname.startsWith(step.path + '/');
            const isDone   = completed.has(step.key) && !isActive;
            return (
              <React.Fragment key={step.key}>
                {i > 0 && <span className="step-separator">→</span>}
                <div
                  className={`step-tab ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}`}
                  onClick={() => { stopNarration(); navigate(step.path); }}
                  style={{ cursor: 'pointer' }}
                  title={`Go to ${step.label}`}
                >
                  <span className="step-num">{i + 1 < 10 ? `0${i + 1}` : i + 1}</span>
                  <span>{step.icon}</span>
                  <span className="step-label">{step.label}</span>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <AudioBtn />
    </nav>
  );
}





