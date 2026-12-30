"use client";

export const DEFAULT_PREFS = {
  soundEnabled: true,
  hapticsEnabled: true,
  reducedMotion: false,
};

const PREFS_STORAGE_KEY = "choppy-prefs-v1";

export function loadPrefs() {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw);
    return {
      soundEnabled:
        typeof parsed.soundEnabled === "boolean"
          ? parsed.soundEnabled
          : DEFAULT_PREFS.soundEnabled,
      hapticsEnabled:
        typeof parsed.hapticsEnabled === "boolean"
          ? parsed.hapticsEnabled
          : DEFAULT_PREFS.hapticsEnabled,
      reducedMotion:
        typeof parsed.reducedMotion === "boolean"
          ? parsed.reducedMotion
          : DEFAULT_PREFS.reducedMotion,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(prefs) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

const HAPTIC_PATTERNS = {
  mic: [12],
  success: [12, 45, 12],
  saved: [18],
  complete: [12],
  delete: [20],
  angry: [40],
  snap: [8],
  toggle: [10],
  error: [22, 55, 22],
};

export function triggerHaptic(kind, enabled = true) {
  if (!enabled) return;
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
    return;
  }
  const pattern = HAPTIC_PATTERNS[kind];
  if (!pattern) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore browsers that block vibrate
  }
}

// Single shared AudioContext initialized lazily on first user gesture
let sharedAudioCtx = null;
let lastSoundAt = 0;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  try {
    if (!sharedAudioCtx) {
      sharedAudioCtx = new Ctx();
    }
    if (sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function playTone(ctx, startFreq, endFreq, durationSec, gainPeak, type = "sine", delaySec = 0) {
  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, now);
  if (endFreq !== startFreq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

function playWhoosh(ctx, startFreq, endFreq, durationSec, gainPeak) {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.5;
  }

  const now = ctx.currentTime;
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.setValueAtTime(1.4, now);
  filter.frequency.setValueAtTime(startFreq, now);
  filter.frequency.exponentialRampToValueAtTime(endFreq, now + durationSec);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + durationSec * 0.25);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(now);
  source.stop(now + durationSec + 0.02);
}

export function playSound(kind, enabled = true) {
  if (!enabled) return;

  // Prevent overlapping cues
  const nowMs = Date.now();
  if (nowMs - lastSoundAt < 70) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  lastSoundAt = nowMs;

  try {
    switch (kind) {
      case "mic":
        playTone(ctx, 520, 680, 0.07, 0.045, "sine");
        break;
      case "success":
        playTone(ctx, 587, 587, 0.07, 0.04, "sine", 0);
        playTone(ctx, 880, 880, 0.095, 0.045, "sine", 0.06);
        break;
      case "saved":
        playTone(ctx, 523, 523, 0.065, 0.04, "sine", 0);
        playTone(ctx, 659, 659, 0.09, 0.045, "sine", 0.055);
        break;
      case "complete":
        playTone(ctx, 620, 780, 0.065, 0.035, "sine");
        break;
      case "delete":
        playTone(ctx, 220, 110, 0.055, 0.04, "triangle");
        break;
      case "sheetOpen":
        playWhoosh(ctx, 300, 920, 0.11, 0.035);
        break;
      case "sheetClose":
        playWhoosh(ctx, 880, 260, 0.11, 0.035);
        break;
      case "error":
        playTone(ctx, 240, 180, 0.12, 0.04, "triangle");
        break;
      case "angry":
        playTone(ctx, 195, 138, 0.1, 0.04, "sawtooth");
        break;
      case "toggle":
        playTone(ctx, 440, 520, 0.04, 0.025, "sine");
        break;
      default:
        break;
    }
  } catch {
    // Ignore audio scheduling errors
  }
}
