// src/utils/audio.js
// Alice-only audio engine (ElevenLabs Alice static .mp3 assets + ElevenLabs Alice API).
// Zero browser speechSynthesis fallback so only Alice's voice is ever heard.

import { audioMap } from './audioMap.js';
import { VOICE_ID, VOICE_MODEL, VOICE_SETTINGS } from '../config/audio.config.js';

const BASE_URL = import.meta.env.BASE_URL || '/';

let _currentAudio = null;
let _isMuted = false;
let _audioQueue = [];
let _playbackSession = 0;
const _dynamicCache = new Map();

let _audioCtx = null;
function getCtx() {
  if (!_audioCtx && typeof window !== 'undefined') {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) _audioCtx = new Ctx();
  }
  if (_audioCtx && _audioCtx.state === 'suspended') {
    _audioCtx.resume().catch(() => {});
  }
  return _audioCtx;
}

function tone(freq, dur, type = 'sine', vol = 0.14) {
  if (_isMuted) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch { /* ignore */ }
}

export function playClickSound() {
  tone(580, 0.05, 'sine', 0.08);
}

export function playCorrectChime() {
  tone(523.25, 0.1, 'triangle', 0.14);
  setTimeout(() => tone(659.25, 0.1, 'triangle', 0.14), 80);
  setTimeout(() => tone(783.99, 0.18, 'triangle', 0.14), 160);
}

export const sounds = {
  click:   () => playClickSound(),
  correct: () => playCorrectChime(),
  wrong:   () => tone(190, 0.2, 'sawtooth', 0.12),
  streak:  () => { tone(659, 0.1); setTimeout(() => tone(880, 0.18), 80); },
  badge:   () => { tone(523, 0.12); setTimeout(() => tone(659, 0.12), 100); setTimeout(() => tone(880, 0.2), 200); },
};

export function setMuted(muted) {
  _isMuted = muted;
  if (muted) stopAudio();
}

export function isMuted() {
  return _isMuted;
}

export function stopAudio() {
  _playbackSession++;
  if (_currentAudio) {
    _currentAudio.pause();
    _currentAudio.onended = null;
    _currentAudio.onerror = null;
    _currentAudio = null;
  }
  _audioQueue = [];
}

export const stopNarration = stopAudio;

function formatForElevenLabs(text) {
  return String(text || '')
    .replace(/___%?/g, 'blank')
    .replace(/%/g, ' percent')
    .replace(/×/g, ' times ')
    .replace(/÷/g, ' divided by ')
    .replace(/↔/g, ' and ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function getAudioUrl(segment) {
  const text = typeof segment === 'string' ? segment : segment?.text;
  const style = typeof segment === 'string' ? 'statement' : (segment?.style || 'statement');
  if (!text) return null;

  // 1. Pre-generated static Alice MP3 asset
  if (audioMap[text]) {
    const path = audioMap[text];
    return path.startsWith('http') ? path : `${BASE_URL}${path.replace(/^\//, '')}`;
  }

  const spokenText = formatForElevenLabs(text);
  if (audioMap[spokenText]) {
    const path = audioMap[spokenText];
    return path.startsWith('http') ? path : `${BASE_URL}${path.replace(/^\//, '')}`;
  }

  // 2. Dynamic ElevenLabs Alice voice (only if API key is configured)
  const apiKey = import.meta.env?.VITE_ELEVENLABS_API_KEY;
  if (!apiKey) return null;

  const cacheKey = `${style}::${spokenText}`;
  if (_dynamicCache.has(cacheKey)) return _dynamicCache.get(cacheKey);

  try {
    const settings = VOICE_SETTINGS[style] || VOICE_SETTINGS.statement;
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'xi-api-key': apiKey },
      body: JSON.stringify({ text: spokenText, model_id: VOICE_MODEL, voice_settings: settings }),
    });
    if (!response.ok) return null;
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    _dynamicCache.set(cacheKey, url);
    return url;
  } catch {
    return null;
  }
}

export async function narrate(segments, restartOrOpts = true) {
  if (_isMuted || !segments) return;
  const opts = typeof restartOrOpts === 'object' ? restartOrOpts : {};
  const restart = typeof restartOrOpts === 'boolean' ? restartOrOpts : true;
  if (restart) stopAudio();

  const queue = Array.isArray(segments) ? [...segments] : [segments];
  if (queue.length === 0) return;

  const session = _playbackSession;
  _audioQueue = queue;

  let nextUrlPromise = getAudioUrl(_audioQueue[0]);

  for (let i = 0; i < _audioQueue.length; i++) {
    if (_isMuted || session !== _playbackSession) break;
    if (opts.shouldContinue && !opts.shouldContinue()) break;

    const url = await nextUrlPromise;
    if (i + 1 < _audioQueue.length) {
      nextUrlPromise = getAudioUrl(_audioQueue[i + 1]);
    }

    if (_isMuted || session !== _playbackSession) break;
    if (opts.shouldContinue && !opts.shouldContinue()) break;
    if (!url) continue; // silent skip if neither static Alice MP3 nor ElevenLabs key exists

    await new Promise((resolve) => {
      if (_currentAudio) {
        _currentAudio.pause();
        _currentAudio = null;
      }
      const audio = new Audio(url);
      _currentAudio = audio;
      audio.onended = () => { if (_currentAudio === audio) _currentAudio = null; resolve(); };
      audio.onerror = () => { if (_currentAudio === audio) _currentAudio = null; resolve(); };
      audio.play().catch(() => {
        if (_currentAudio === audio) _currentAudio = null;
        resolve();
      });
    });
  }
}

export function preloadNarration(segment) {
  return getAudioUrl(segment);
}
