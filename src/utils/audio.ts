const clientAudioCache = new Map<string, string>();
let activeAudioElement: HTMLAudioElement | null = null;

function stopCurrentAudio() {
  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
    } catch {
      // Ignore audio stop errors
    }
    activeAudioElement = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore speech cancel errors
    }
  }
}

function playDataUrl(dataUrl: string): Promise<void> {
  return new Promise((resolve) => {
    try {
      const audio = new Audio(dataUrl);
      activeAudioElement = audio;
      audio.onended = () => {
        if (activeAudioElement === audio) activeAudioElement = null;
        resolve();
      };
      audio.onerror = () => {
        if (activeAudioElement === audio) activeAudioElement = null;
        resolve();
      };
      audio.play().catch(() => resolve());
    } catch {
      resolve();
    }
  });
}

function pickGermanBrowserVoice(): SpeechSynthesisVoice | undefined {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
  const voices = window.speechSynthesis.getVoices();
  const germanVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('de'));
  if (germanVoices.length === 0) return undefined;

  // Prefer natural/Google/Microsoft German voices
  return (
    germanVoices.find((v) => /google|natural|anna|katja|hedda|vicki|petra|yannick/i.test(v.name)) ??
    germanVoices[0]
  );
}

function speakWithBrowserGermanVoice(text: string, rate: number): Promise<void> {
  return new Promise((resolve) => {
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        resolve();
        return;
      }

      const attemptSpeak = () => {
        const deVoice = pickGermanBrowserVoice();
        // Strictly avoid English fallback voices reading German words
        if (!deVoice) {
          resolve();
          return;
        }
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = deVoice.lang || 'de-DE';
        utterance.voice = deVoice;
        utterance.rate = rate;
        utterance.pitch = 1.02;
        utterance.onend = () => resolve();
        utterance.onerror = () => resolve();
        window.speechSynthesis.speak(utterance);
        setTimeout(resolve, 4000);
      };

      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        attemptSpeak();
      } else {
        let handled = false;
        const onVoicesChanged = () => {
          if (handled) return;
          handled = true;
          window.speechSynthesis.removeEventListener('voiceschanged', onVoicesChanged);
          attemptSpeak();
        };
        window.speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);
        setTimeout(() => {
          if (handled) return;
          handled = true;
          window.speechSynthesis.removeEventListener('voiceschanged', onVoicesChanged);
          attemptSpeak();
        }, 350);
      }
    } catch {
      resolve();
    }
  });
}

export async function speakGerman(text: string, rate = 0.95): Promise<void> {
  const cleanText = text.trim();
  if (!cleanText) return;

  stopCurrentAudio();
  const slow = rate < 0.85;
  const cacheKey = `${slow ? 'slow' : 'norm'}:${cleanText}`;

  const cachedUrl = clientAudioCache.get(cacheKey);
  if (cachedUrl) {
    await playDataUrl(cachedUrl);
    return;
  }

  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: cleanText, slow }),
    });

    if (res.ok) {
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
      if (data.audioBase64) {
        const mime = data.mimeType || 'audio/wav';
        const dataUrl = `data:${mime};base64,${data.audioBase64}`;
        clientAudioCache.set(cacheKey, dataUrl);
        await playDataUrl(dataUrl);
        return;
      }
    }
  } catch {
    // Fall back to strict German-only browser voice if backend TTS is unavailable
  }

  await speakWithBrowserGermanVoice(cleanText, rate);
}

export function playFeedbackTone(kind: 'success' | 'error' | 'levelup'): void {
  try {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (kind === 'success') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (kind === 'levelup') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.08);
      osc.frequency.setValueAtTime(783.99, now + 0.16);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.setValueAtTime(185, now + 0.1);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    }
  } catch {
    // Audio playback optional
  }
}
