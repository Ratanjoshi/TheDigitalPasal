import beepSrc from "@/assets/audio/beep.mp3";
import deleteBeepSrc from "@/assets/audio/DeleteBeep.mp3";

const BEEP_URL = beepSrc;
const DELETE_BEEP_URL = deleteBeepSrc;

let audioUnlocked = false;
let beepAudio: HTMLAudioElement | null = null;
let deleteBeepAudio: HTMLAudioElement | null = null;

const getBeepAudio = () => {
  if (!beepAudio) {
    beepAudio = new Audio(BEEP_URL);
    beepAudio.preload = "auto";
  }
  return beepAudio;
};

const getDeleteBeepAudio = () => {
  if (!deleteBeepAudio) {
    deleteBeepAudio = new Audio(DELETE_BEEP_URL);
    deleteBeepAudio.preload = "auto";
  }
  return deleteBeepAudio;
};

/** Prime audio on first user gesture (required on some mobile browsers). */
const unlockAudio = () => {
  if (audioUnlocked) return;
  audioUnlocked = true;

  for (const getAudio of [getBeepAudio, getDeleteBeepAudio]) {
    const probe = getAudio();
    probe.volume = 0.001;
    const playPromise = probe.play();
    if (playPromise) {
      playPromise
        .then(() => {
          probe.pause();
          probe.currentTime = 0;
          probe.volume = 1;
        })
        .catch(() => {});
    }
  }
};

if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", unlockAudio, {
    once: true,
    passive: true,
  });
}

const playSound = (getAudio: () => HTMLAudioElement) => {
  try {
    const audio = getAudio();
    audio.volume = 1;
    audio.currentTime = 0;
    const playPromise = audio.play();
    if (playPromise) {
      playPromise.catch(() => {});
    }
  } catch {
    // ignore playback errors
  }
};

export const playPosBeep = () => playSound(getBeepAudio);

export const playPosDeleteBeep = () => playSound(getDeleteBeepAudio);

export const playCoinSuccessSound = () => {
  try {
    if (typeof window === "undefined") return;
    const AudioCtx =
      (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.1, now + 0.02);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    master.connect(ctx.destination);

    const ping = (freq: number, start: number, end: number, gain = 0.4) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + start);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.995, now + end);
      g.gain.setValueAtTime(0.0001, now + start);
      g.gain.exponentialRampToValueAtTime(gain, now + start + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + end);
      osc.connect(g);
      g.connect(master);
      osc.start(now + start);
      osc.stop(now + end + 0.01);
    };

    // Soft notification-style two-tone ping (less "coin", more "toast").
    ping(740, 0.0, 0.22, 0.34);
    ping(988, 0.16, 0.4, 0.26);

    setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 700);
  } catch {
    // ignore playback errors
  }
};
