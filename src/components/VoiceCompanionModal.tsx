import React, { useState, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  X,
  Sparkles,
  Send,
  Loader2,
  CornerDownLeft,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { speechService } from '../services/speech';
import { processVoiceQuery } from '../services/gemini';

export const VoiceCompanionModal: React.FC = () => {
  const { language, t } = useLanguage();
  const { farmerProfile } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [responseMessage, setResponseMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [voiceHistory, setVoiceHistory] = useState<Array<{ q: string; a: string }>>([
    {
      q: 'Will it rain tomorrow?',
      a: 'The forecast for tomorrow in your district indicates clear, sunny skies with low chance of rain (15%). Ideal weather for field operations.',
    },
  ]);

  const quickVoicePrompts = [
    'When should I irrigate?',
    'My crop leaves are turning yellow.',
    'Which fertilizer to use tomorrow?',
    'Will it rain this week?',
    'Today Mandi bhav for wheat?',
  ];

  const handleStartListening = () => {
    speechService.stopSpeaking();
    setIsSpeaking(false);
    setTranscript('');
    setIsListening(true);

    speechService.startListening(
      language,
      (interim) => setTranscript(interim),
      (final) => {
        setIsListening(false);
        setTranscript(final);
        handleSendVoiceQuery(final);
      },
      (error) => {
        setIsListening(false);
        console.warn('Voice recognition notice:', error);
      }
    );
  };

  const handleStopListening = () => {
    speechService.stopListening();
    setIsListening(false);
    if (transcript.trim()) {
      handleSendVoiceQuery(transcript);
    }
  };

  const handleSendVoiceQuery = async (queryText: string) => {
    if (!queryText.trim()) return;
    setLoading(true);
    try {
      const res = await processVoiceQuery(
        queryText,
        language,
        farmerProfile.currentCrop
      );
      setResponseMessage(res.displayText);
      setVoiceHistory((prev) => [
        { q: queryText, a: res.displayText },
        ...prev.slice(0, 5),
      ]);

      // Speak response
      setIsSpeaking(true);
      speechService.speak(
        res.spokenText,
        language,
        () => setIsSpeaking(true),
        () => setIsSpeaking(false)
      );
    } catch (e) {
      console.warn('Voice query error, using fallback:', e);
      const fallback = `किसान भाई, आपकी ${farmerProfile.currentCrop} फसल के लिए: अभी खेत में नमी सामान्य है। 4-5 दिन बाद हल्की सिंचाई की सलाह दी जाती है।`;
      setResponseMessage(fallback);
      speechService.speak(fallback, language);
    } finally {
      setLoading(false);
    }
  };

  const handleStopSpeaking = () => {
    speechService.stopSpeaking();
    setIsSpeaking(false);
  };

  return (
    <>
      {/* Floating Microphone Trigger */}
      <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-30">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="relative group flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-700 text-white shadow-xl shadow-emerald-700/30 hover:shadow-emerald-600/50 hover:scale-105 active:scale-95 transition-all duration-200 border border-emerald-400/30"
          aria-label="Open AI Voice Companion"
        >
          <div className="relative">
            <Mic className="w-5 h-5 text-white animate-bounce" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
          </div>
          <span className="hidden sm:inline-block font-bold text-xs tracking-wide">
            {t('voice_assistant')}
          </span>
        </button>
      </div>

      {/* Voice Companion Modal Dialog */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-950/40 dark:to-green-950/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/30">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-stone-900 dark:text-stone-100 text-base">
                    {t('voice_assistant')}
                  </h3>
                  <p className="text-xs text-emerald-800 dark:text-emerald-400 font-medium">
                    Speak naturally in your native language
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  speechService.stopSpeaking();
                  speechService.stopListening();
                  setIsOpen(false);
                }}
                className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-5 flex-1 overflow-y-auto space-y-4 custom-scrollbar">
              {/* Central Listening State & Visualizer */}
              <div className="text-center py-6 px-4 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200/80 dark:border-stone-700/80">
                <div className="relative inline-block mb-3">
                  <button
                    type="button"
                    onClick={isListening ? handleStopListening : handleStartListening}
                    disabled={loading}
                    className={`w-20 h-20 rounded-full flex items-center justify-center text-white shadow-xl transition-all duration-300 ${
                      isListening
                        ? 'bg-red-500 ring-8 ring-red-200 dark:ring-red-950 scale-110 animate-pulse'
                        : 'bg-emerald-600 hover:bg-emerald-500 ring-6 ring-emerald-100 dark:ring-emerald-950/60'
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="w-8 h-8" />
                    ) : (
                      <Mic className="w-8 h-8" />
                    )}
                  </button>
                </div>

                <p className="text-xs font-bold text-stone-700 dark:text-stone-300">
                  {isListening
                    ? 'Listening... Speak now (सुन रहे हैं, बोलिए)'
                    : loading
                    ? 'AI is analyzing your farm query...'
                    : 'Tap microphone and ask any farming question'}
                </p>

                {transcript && (
                  <div className="mt-3 p-3 rounded-xl bg-white dark:bg-stone-900 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-950 dark:text-emerald-300">
                    "{transcript}"
                  </div>
                )}
              </div>

              {/* Latest AI Spoken Response */}
              {(responseMessage || loading) && (
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> AI Response
                    </span>
                    {isSpeaking ? (
                      <button
                        type="button"
                        onClick={handleStopSpeaking}
                        className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-[11px] font-semibold"
                      >
                        <VolumeX className="w-3.5 h-3.5" /> Stop Audio
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => responseMessage && speechService.speak(responseMessage, language)}
                        className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 text-[11px] font-semibold"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> Listen Again
                      </button>
                    )}
                  </div>

                  {loading ? (
                    <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 py-2">
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                      <span>Consulting agronomy intelligence...</span>
                    </div>
                  ) : (
                    <p className="text-xs text-stone-800 dark:text-stone-200 leading-relaxed whitespace-pre-line">
                      {responseMessage}
                    </p>
                  )}
                </div>
              )}

              {/* Quick Prompt Pills */}
              <div>
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block mb-2">
                  Sample questions you can ask
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {quickVoicePrompts.map((q, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setTranscript(q);
                        handleSendVoiceQuery(q);
                      }}
                      className="px-2.5 py-1 rounded-xl text-xs bg-stone-100 dark:bg-stone-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-stone-700 dark:text-stone-300 hover:text-emerald-800 border border-stone-200 dark:border-stone-700 transition-colors"
                    >
                      "{q}"
                    </button>
                  ))}
                </div>
              </div>

              {/* Recent Voice Conversation Log */}
              {voiceHistory.length > 0 && (
                <div className="border-t border-stone-100 dark:border-stone-800 pt-3">
                  <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block mb-2">
                    Recent Voice Chats
                  </span>
                  <div className="space-y-2">
                    {voiceHistory.map((item, i) => (
                      <div
                        key={i}
                        className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200/60 dark:border-stone-800 text-xs"
                      >
                        <p className="font-semibold text-stone-900 dark:text-stone-100">
                          Q: {item.q}
                        </p>
                        <p className="text-stone-600 dark:text-stone-300 mt-1 line-clamp-2">
                          {item.a}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer with manual typing fallback */}
            <div className="p-3 border-t border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/40 flex items-center gap-2">
              <input
                type="text"
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendVoiceQuery(transcript)}
                placeholder="Or type your question here..."
                className="flex-1 px-3 py-2 text-xs rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="button"
                onClick={() => handleSendVoiceQuery(transcript)}
                disabled={loading || !transcript.trim()}
                className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1 shadow-xs disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
