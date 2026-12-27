import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, RotateCcw, Square, Volume2 } from 'lucide-react';

interface ListenPanelProps {
  script: string;
  truncated: boolean;
}

type PlaybackStatus = 'idle' | 'loading' | 'playing';
type PlaybackSource = 'none' | 'elevenlabs' | 'browser';

function selectHindiVoice(): Promise<SpeechSynthesisVoice | null> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return Promise.resolve(null);
  }

  const pick = (voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null => {
    const exactHiIn = voices.find((v) => v.lang.toLowerCase() === 'hi-in');
    if (exactHiIn) return exactHiIn;
    const anyHi = voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
    return anyHi ?? null;
  };

  const immediate = window.speechSynthesis.getVoices();
  if (immediate.length > 0) {
    return Promise.resolve(pick(immediate));
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
      window.clearTimeout(timeoutId);
      resolve(pick(window.speechSynthesis.getVoices()));
    };
    const handleVoicesChanged = () => finish();
    const timeoutId = window.setTimeout(finish, 250);
    window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
  });
}

export function ListenPanel({ script, truncated }: ListenPanelProps) {
  const [status, setStatus] = useState<PlaybackStatus>('idle');
  const [source, setSource] = useState<PlaybackSource>('none');
  const [notice, setNotice] = useState<string | null>(null);
  const [hasPlayed, setHasPlayed] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cachedAudioUrlRef = useRef<{ script: string; url: string } | null>(null);
  const mountedRef = useRef(true);

  const stopPlayback = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current = null;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    if (mountedRef.current) {
      setStatus('idle');
    }
  }, []);

  const clearCachedAudio = useCallback(() => {
    if (cachedAudioUrlRef.current) {
      URL.revokeObjectURL(cachedAudioUrlRef.current.url);
      cachedAudioUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopPlayback();
      clearCachedAudio();
    };
  }, [stopPlayback, clearCachedAudio]);

  // Reset playback and cached audio whenever the confirmed Hinglish script changes.
  useEffect(() => {
    stopPlayback();
    clearCachedAudio();
    setSource('none');
    setNotice(null);
    setHasPlayed(false);
  }, [script, stopPlayback, clearCachedAudio]);

  const speakWithBrowser = useCallback(async (textToSpeak: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (mountedRef.current) {
        setStatus('idle');
        setNotice('Audio playback is not available in this browser. Please read the text below.');
      }
      return;
    }

    const hindiVoice = await selectHindiVoice();
    if (!mountedRef.current) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    if (hindiVoice) {
      utterance.voice = hindiVoice;
      utterance.lang = hindiVoice.lang;
    } else {
      utterance.lang = 'hi-IN';
    }
    utterance.rate = 0.95;

    utterance.onend = () => {
      if (mountedRef.current) {
        setStatus('idle');
      }
    };
    utterance.onerror = () => {
      if (mountedRef.current) {
        setStatus('idle');
      }
    };

    setSource('browser');
    setHasPlayed(true);
    setNotice(
      hindiVoice
        ? 'Using your device Hindi voice.'
        : 'Hindi voice is unavailable on this device — using the default voice.'
    );
    setStatus('playing');
    window.speechSynthesis.speak(utterance);
  }, []);

  const playAudioUrl = useCallback(
    (url: string) => {
      const audio = new Audio(url);
      audioRef.current = audio;

      audio.onended = () => {
        if (audioRef.current === audio) {
          audioRef.current = null;
        }
        if (mountedRef.current) {
          setStatus('idle');
        }
      };

      audio.onerror = () => {
        if (audioRef.current === audio) {
          audioRef.current = null;
        }
        if (mountedRef.current) {
          void speakWithBrowser(script);
        }
      };

      setSource('elevenlabs');
      setNotice(null);
      setHasPlayed(true);
      setStatus('playing');

      audio.play().catch(() => {
        if (audioRef.current === audio) {
          audioRef.current = null;
        }
        if (mountedRef.current) {
          void speakWithBrowser(script);
        }
      });
    },
    [script, speakWithBrowser]
  );

  const handleListen = useCallback(
    async (isReplay: boolean) => {
      stopPlayback();

      if (isReplay && source === 'browser') {
        await speakWithBrowser(script);
        return;
      }

      if (cachedAudioUrlRef.current && cachedAudioUrlRef.current.script === script) {
        playAudioUrl(cachedAudioUrlRef.current.url);
        return;
      }

      const controller = new AbortController();
      abortRef.current = controller;
      setStatus('loading');
      setNotice(null);

      try {
        const response = await fetch('/api/speak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: script }),
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        if (!response.ok) {
          await speakWithBrowser(script);
          return;
        }

        const contentType = response.headers.get('content-type') || '';
        if (!contentType.startsWith('audio/')) {
          await speakWithBrowser(script);
          return;
        }

        const blob = await response.blob();
        if (controller.signal.aborted || blob.size === 0) {
          if (!controller.signal.aborted) {
            await speakWithBrowser(script);
          }
          return;
        }

        clearCachedAudio();
        const url = URL.createObjectURL(blob);
        cachedAudioUrlRef.current = { script, url };
        playAudioUrl(url);
      } catch (err: unknown) {
        if (controller.signal.aborted) return;
        const isAbort = err instanceof DOMException && err.name === 'AbortError';
        if (isAbort) return;
        await speakWithBrowser(script);
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    [clearCachedAudio, playAudioUrl, script, source, speakWithBrowser, stopPlayback]
  );

  const isBusy = status === 'loading' || status === 'playing';

  return (
    <section
      aria-labelledby="listen-panel-title"
      className="rounded-2xl border border-[#DFE4E1] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4">
        <div>
          <h2
            id="listen-panel-title"
            className="font-display text-2xl font-semibold tracking-[-0.015em] text-[#17221E]"
          >
            Listen in Hinglish
          </h2>
          <p className="mt-1 text-lg text-[#3E4A45]">
            Built from a fixed template using your confirmed data only.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleListen(false)}
            disabled={status === 'loading'}
            className="flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#0F5C4D] px-5 py-2.5 text-lg font-semibold text-white transition-colors duration-150 hover:bg-[#0B483C] disabled:cursor-wait disabled:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
          >
            {status === 'loading' ? (
              <>
                <Loader2 className="h-5 w-5 shrink-0 animate-spin" aria-hidden="true" />
                <span>Preparing…</span>
              </>
            ) : (
              <>
                <Volume2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{status === 'playing' ? 'Playing…' : 'Listen'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={stopPlayback}
            disabled={!isBusy}
            className="flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#BFC9C4] bg-white px-4 py-2.5 text-lg font-medium text-[#17221E] transition-colors duration-150 hover:bg-[#F7F8F7] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
          >
            <Square className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Stop</span>
          </button>

          <button
            type="button"
            onClick={() => void handleListen(true)}
            disabled={status === 'loading' || (!hasPlayed && !isBusy)}
            className="flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#BFC9C4] bg-white px-4 py-2.5 text-lg font-medium text-[#17221E] transition-colors duration-150 hover:bg-[#F7F8F7] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
          >
            <RotateCcw className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Replay</span>
          </button>
        </div>
      </div>

      {notice ? (
        <p className="mt-3 text-lg text-[#3E4A45]" aria-live="polite">
          {notice}
        </p>
      ) : null}

      <div className="mt-4 rounded-xl border border-[#DFE4E1] bg-[#F7F8F7] px-4 py-3.5">
        <p className="text-lg font-semibold text-[#3E4A45]">Script</p>
        <p className="mt-1.5 break-words text-lg leading-relaxed text-[#17221E]">
          {script}
        </p>
        {truncated ? (
          <p className="mt-2 text-lg text-[#7A4100]">
            Script shortened to fit the audio length limit. See all medicines in the schedule below.
          </p>
        ) : null}
      </div>
    </section>
  );
}
