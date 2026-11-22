import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Dictado por voz con la Web Speech API del navegador (gratis, sin claves ni backend).
 * Soportado en Chrome (Android/escritorio), Edge y Safari (iOS/macOS). Requiere HTTPS o localhost.
 *
 * Se usa en modo "una frase a la vez" y se reinicia sola mientras el usuario no pulse Detener:
 * así se evita el texto duplicado que produce el modo continuo en Chrome Android.
 */

interface RecognitionResultLike {
  isFinal: boolean;
  0: { transcript: string };
}
interface RecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<RecognitionResultLike>;
}
interface RecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: RecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}
type RecognitionCtor = new () => RecognitionLike;

function getRecognitionCtor(): RecognitionCtor | undefined {
  if (typeof window === 'undefined') return undefined;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

function recognitionLang(): string {
  const nav = typeof navigator !== 'undefined' ? navigator.language : '';
  return nav.toLowerCase().startsWith('es') ? nav : 'es-ES';
}

const ERROR_MESSAGES: Record<string, string> = {
  'not-allowed': 'Permite el acceso al micrófono para dictar.',
  'service-not-allowed': 'El navegador no permite el dictado aquí. Prueba con Chrome o Safari.',
  'audio-capture': 'No se encontró un micrófono.',
  network: 'El dictado necesita conexión a internet.',
};

export function useSpeechToText(onText: (text: string) => void) {
  const supported = !!getRecognitionCtor();
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [error, setError] = useState<string | null>(null);

  const recRef = useRef<RecognitionLike | null>(null);
  const wantRef = useRef(false); // el usuario quiere seguir dictando
  const onTextRef = useRef(onText);
  onTextRef.current = onText;

  const stop = useCallback(() => {
    wantRef.current = false;
    recRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;
    setError(null);
    setInterim('');
    wantRef.current = true;

    const rec = new Ctor();
    rec.lang = recognitionLang();
    rec.continuous = false;
    rec.interimResults = true;

    rec.onresult = (e) => {
      let partial = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        const text = r[0].transcript.trim();
        if (r.isFinal) {
          if (text) onTextRef.current(text);
        } else {
          partial += r[0].transcript;
        }
      }
      setInterim(partial);
    };
    rec.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') {
        // Silencio: se detiene sin mostrar error.
        wantRef.current = false;
        return;
      }
      wantRef.current = false;
      setError(ERROR_MESSAGES[e.error] ?? 'No se pudo usar el dictado. Inténtalo de nuevo.');
    };
    rec.onend = () => {
      setInterim('');
      if (wantRef.current) {
        try {
          rec.start(); // sigue escuchando la siguiente frase
          return;
        } catch {
          wantRef.current = false;
        }
      }
      recRef.current = null;
      setListening(false);
    };

    recRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      wantRef.current = false;
      setError('No se pudo iniciar el micrófono.');
    }
  }, []);

  const toggle = useCallback(() => (wantRef.current ? stop() : start()), [start, stop]);

  // Al salir de la pantalla, cortar el micrófono.
  useEffect(
    () => () => {
      wantRef.current = false;
      recRef.current?.abort();
    },
    [],
  );

  return { supported, listening, interim, error, start, stop, toggle };
}
