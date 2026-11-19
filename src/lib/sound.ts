/**
 * CodeQuest Synthetic Web Audio API Sound System
 * Zero-asset, zero-latency procedural audio cues.
 * Controlled by localStorage ("codequest_sound_muted").
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundMuted(): boolean {
  if (typeof window === "undefined") return false;
  return (
    localStorage.getItem("codequest_sound_muted") === "true" ||
    localStorage.getItem("nexus_sound_muted") === "true"
  );
}

export function setSoundMuted(muted: boolean): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("codequest_sound_muted", muted ? "true" : "false");
  window.dispatchEvent(new CustomEvent("codequest-sound-mute-change", { detail: { muted } }));
}

export function toggleSoundMuted(): boolean {
  const next = !isSoundMuted();
  setSoundMuted(next);
  return next;
}

/**
 * Play a synthesized tone
 */
function playTone(freq: number, type: OscillatorType, duration: number, gainValue = 0.08) {
  if (isSoundMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    gain.gain.setValueAtTime(gainValue, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (err) {
    // Silently ignore audio autoplay restrictions before first user gesture
  }
}

/**
 * Match Found: Upward chime arpeggio (C5 -> E5 -> G5 -> C6)
 */
export function playMatchFoundSound(): void {
  if (isSoundMuted()) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    setTimeout(() => {
      playTone(freq, "sine", 0.18, 0.09);
    }, idx * 80);
  });
}

/**
 * Test Suite Passed: Crisp double high chime
 */
export function playTestPassSound(): void {
  if (isSoundMuted()) return;
  playTone(659.25, "sine", 0.12, 0.08); // E5
  setTimeout(() => {
    playTone(880, "sine", 0.16, 0.09); // A5
  }, 90);
}

/**
 * Test Suite Failed / Error: Low subtle thud
 */
export function playTestFailSound(): void {
  if (isSoundMuted()) return;
  playTone(220, "triangle", 0.22, 0.1);
  setTimeout(() => {
    playTone(164.81, "triangle", 0.28, 0.08);
  }, 100);
}

/**
 * Battle Victory Fanfare
 */
export function playBattleWinSound(): void {
  if (isSoundMuted()) return;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5]; // C5, E5, G5, C6, E6
  notes.forEach((freq, idx) => {
    setTimeout(() => {
      playTone(freq, "triangle", 0.25, 0.09);
    }, idx * 100);
  });
}

/**
 * Battle Defeat Tone
 */
export function playBattleLossSound(): void {
  if (isSoundMuted()) return;
  const notes = [392.0, 349.23, 311.13, 261.63]; // G4, F4, Eb4, C4
  notes.forEach((freq, idx) => {
    setTimeout(() => {
      playTone(freq, "sine", 0.3, 0.07);
    }, idx * 110);
  });
}

/**
 * Chat / System Notification Ping
 */
export function playNotificationSound(): void {
  if (isSoundMuted()) return;
  playTone(880, "sine", 0.08, 0.05);
}
