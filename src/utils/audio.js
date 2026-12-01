// Audio Engine — Pre-generated Alice Voice audioMap first, ElevenLabs fallback with session cancellation
import { audioMap } from './audioMap.js';

let currentSessionId = 0;
let currentAudio = null;
let audioQueue = [];
let isPlaying = false;

// Clean text to guarantee 100% proper pronunciation and remove emojis/symbols
export function cleanTextForSpeech(text) {
  if (!text) return '';
  return text
    // Remove all emojis and special symbols
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}]/gu, '')
    // Replace measurement unit abbreviations with full, clear spoken words
    .replace(/\bmm\b/gi, 'millimetres')
    .replace(/\bcm\b/gi, 'centimetres')
    .replace(/\bm\b/gi, 'metres')
    .replace(/\bkm\b/gi, 'kilometres')
    .replace(/\bXP\b/g, 'experience points')
    .replace(/\bvs\b/gi, 'versus')
    .replace(/≈/g, 'is approximately')
    .replace(/×/g, 'times')
    .replace(/÷/g, 'divided by')
    .replace(/\+/g, 'plus')
    .replace(/=/g, 'equals')
    .replace(/→/g, 'to')
    .replace(/✓/g, 'correct')
    .replace(/\s+/g, ' ')
    .trim();
}

// Official ElevenLabs Alice Voice ID
const ELEVENLABS_ALICE_VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';

// Fetch audio: use local pre-generated audioMap first, then ElevenLabs API if configured
async function fetchAudio(text, style) {
  const trimmed = (text || '').trim();
  if (trimmed && audioMap[trimmed]) {
    return audioMap[trimmed];
  }

  const apiKey = import.meta.env.VITE_ELEVENLABS_API_KEY;
  const cleanedText = cleanTextForSpeech(text);

  if (apiKey) {
    try {
      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_ALICE_VOICE_ID}`, {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: cleanedText || text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
        }),
      });

      if (response.ok) {
        const blob = await response.blob();
        return URL.createObjectURL(blob);
      }
    } catch (e) {
      console.warn('ElevenLabs Alice Voice fetch failed:', e);
    }
  }

  return null;
}

export function stopNarration() {
  currentSessionId++; // Invalidate all pending async operations immediately
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch (_) {}
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch (_) {}
  }
  audioQueue = [];
  isPlaying = false;
}

async function playNext(session) {
  if (session !== currentSessionId) return; // Session cancelled! Abort!
  if (audioQueue.length === 0) {
    isPlaying = false;
    return;
  }

  isPlaying = true;
  const item = audioQueue.shift();
  if (!item || session !== currentSessionId) {
    isPlaying = false;
    return;
  }

  // Fetch audio asynchronously with cancellation check
  let url = item.url;
  if (!url) {
    url = await fetchAudio(item.text, item.style);
  }

  // Check if session was invalidated while awaiting network response
  if (session !== currentSessionId) return;

  if (url) {
    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch (_) {}
      currentAudio = null;
    }

    currentAudio = new Audio(url);
    currentAudio.addEventListener('ended', () => {
      if (session === currentSessionId) {
        currentAudio = null;
        playNext(session);
      }
    });
    currentAudio.addEventListener('error', () => {
      if (session === currentSessionId) {
        currentAudio = null;
        playNext(session);
      }
    });

    if (session === currentSessionId) {
      currentAudio.play().catch(() => {
        if (session === currentSessionId) {
          currentAudio = null;
          playNext(session);
        }
      });
    }
  } else {
    if (session === currentSessionId) {
      playNext(session);
    }
  }
}

export async function narrate(segments) {
  stopNarration(); // Increments session token and halts all existing tracks
  const session = currentSessionId;
  audioQueue = segments.map(seg => ({ ...seg, url: null }));

  playNext(session);
}

export function playSound(soundName) {
  const sounds = {
    correct: '/assets/audio/sfx_correct.mp3',
    wrong: '/assets/audio/sfx_wrong.mp3',
    token: '/assets/audio/sfx_token.mp3',
    celebrate: '/assets/audio/sfx_celebrate.mp3',
    click: '/assets/audio/sfx_click.mp3',
  };
  const url = sounds[soundName];
  if (!url) return;
  const sfx = new Audio(url);
  sfx.volume = 0.6;
  sfx.play().catch(() => {});
}

// Narration segment helpers
export const say = (text) => ({ text, style: 'statement' });
export const ask = (text) => ({ text, style: 'question' });
export const cheer = (text) => ({ text, style: 'celebration' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct = (text) => ({ text, style: 'instruction' });
export const encourage = (text) => ({ text, style: 'encouragement' });
