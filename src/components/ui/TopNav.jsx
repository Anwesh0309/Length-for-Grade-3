import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useGame } from '../../context/GameContext.jsx';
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

  const isIntro = pathname === '/';

  const handleHomeClick = () => {
    resetGame();
    navigate('/');
  };

  return (
    <nav className="topnav">
      {/* Home button on far left - hidden on Intro phase */}
      <button
        className="home-btn"
        onClick={handleHomeClick}
        style={{ visibility: isIntro ? 'hidden' : 'visible', pointerEvents: isIntro ? 'none' : 'auto' }}
      >
        🏠 Home
      </button>

      {/* Center group: nav bar in the middle (hidden on intro) with mute button beside it */}
      <div className="nav-center-group">
        <div
          className="step-tabs"
          style={{ visibility: isIntro ? 'hidden' : 'visible', pointerEvents: isIntro ? 'none' : 'auto' }}
        >
          {STEP_META.map((step, i) => {
            const isActive = pathname === step.path || pathname.startsWith(step.path + '/');
            const isDone   = completed.has(step.key) && !isActive;
            return (
              <React.Fragment key={step.key}>
                {i > 0 && <span className="step-separator">→</span>}
                <div
                  className={`step-tab ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}`}
                  onClick={() => navigate(step.path)}
                  style={{ cursor: 'pointer' }}
                  title={`Go to ${step.label}`}
                >
                  <span>{i + 1 < 10 ? `0${i + 1}` : i + 1}</span>
                  <span>{step.icon}</span>
                  <span>{step.label}</span>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {/* Mute button beside the nav bar (always visible in exact same location) */}
        <AudioBtn />
      </div>
    </nav>
  );
}





