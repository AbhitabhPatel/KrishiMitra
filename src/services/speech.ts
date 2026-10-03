import { LanguageCode } from '../types';

// Map KrishiMitra language codes to BCP-47 locale tags
export const LANGUAGE_LOCALE_MAP: Record<LanguageCode, string> = {
  hi: 'hi-IN',
  en: 'en-IN',
  mr: 'mr-IN',
  pa: 'pa-IN',
  gu: 'gu-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  bn: 'bn-IN',
  or: 'or-IN',
  as: 'as-IN',
  bho: 'hi-IN', // fallback for Bhojpuri
};

export class SpeechService {
  private recognition: any = null;
  private isListeningState: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
      }
    }
  }

  public isSupported(): boolean {
    return Boolean(this.recognition);
  }

  public isListening(): boolean {
    return this.isListeningState;
  }

  public startListening(
    lang: LanguageCode,
    onInterim: (text: string) => void,
    onFinal: (text: string) => void,
    onError: (err: string) => void
  ): void {
    if (!this.recognition) {
      onError('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    try {
      this.recognition.lang = LANGUAGE_LOCALE_MAP[lang] || 'hi-IN';
      this.isListeningState = true;

      this.recognition.onresult = (event: any) => {
        let interim = '';
        let final = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }
        if (interim) onInterim(interim);
        if (final) onFinal(final);
      };

      this.recognition.onerror = (event: any) => {
        this.isListeningState = false;
        onError(event.error || 'Speech recognition error');
      };

      this.recognition.onend = () => {
        this.isListeningState = false;
      };

      this.recognition.start();
    } catch (e: any) {
      this.isListeningState = false;
      onError(e.message || 'Failed to start speech recognition');
    }
  }

  public stopListening(): void {
    if (this.recognition && this.isListeningState) {
      try {
        this.recognition.stop();
      } catch {
        // ignore
      }
      this.isListeningState = false;
    }
  }

  public speak(
    text: string,
    lang: LanguageCode,
    onStart?: () => void,
    onEnd?: () => void
  ): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    window.speechSynthesis.cancel();

    // Clean text of markdown asterisks or symbols
    const cleanText = text.replace(/[*_#`~>]/g, ' ').replace(/\s+/g, ' ').trim();
    const utterance = new SpeechSynthesisUtterance(cleanText);

    const locale = LANGUAGE_LOCALE_MAP[lang] || 'hi-IN';
    utterance.lang = locale;
    utterance.rate = 0.95; // Slightly slower for clarity for farmers
    utterance.pitch = 1.0;

    // Pick appropriate voice if available
    const voices = window.speechSynthesis.getVoices();
    const matchedVoice = voices.find(
      (v) => v.lang.toLowerCase().replace('_', '-') === locale.toLowerCase()
    );
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    if (onStart) utterance.onstart = onStart;
    if (onEnd) utterance.onend = onEnd;

    window.speechSynthesis.speak(utterance);
  }

  public stopSpeaking(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
}

export const speechService = new SpeechService();
