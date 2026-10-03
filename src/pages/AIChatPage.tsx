import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  Bot,
  User,
  Loader2,
  RotateCcw,
  Copy,
  Check,
  CornerDownLeft,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { sendAIChatMessage } from '../services/api';
import { speechService } from '../services/speech';
import { ChatMessage } from '../types';

export const AIChatPage: React.FC = () => {
  const { language, t } = useLanguage();
  const { farmerProfile } = useAuth();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init',
      role: 'assistant',
      content: `नमस्ते ${farmerProfile.fullName} जी! मैं आपका डिजिटल कृषि मित्र हूँ। आपकी ${farmerProfile.currentCrop} फसल (${farmerProfile.cropStage} स्टेज) के बारे में कोई भी प्रश्न पूछें — जैसे खाद की मात्रा, रोग नियंत्रण, सिंचाई समय या मंडी भाव।`,
      timestamp: 'Just now',
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    'How much Urea should I apply at Crown Root stage?',
    'My wheat leaf tips are yellowing, what to do?',
    'Is it safe to spray herbicide in windy weather?',
    'When will Mandi rates peak for wheat in Punjab?',
    'How to apply for PM Krishi Sinchayee Yojana subsidy?',
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputMessage).trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const res = await sendAIChatMessage(
        query,
        messages.map(({ role, content }) => ({ role, content })),
        farmerProfile,
        language,
      );
      const aiMsg: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        role: 'assistant',
        content: res.response,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (e) {
      console.warn('AI Chat fallback:', e);
      const fallbackMsg: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        role: 'assistant',
        content: `किसान भाई, आपकी ${farmerProfile.currentCrop} के लिए अनुशंसित सलाह:\n1. सीआरआई स्टेज (21-25 दिन) पर 25-30 किग्रा यूरिया प्रति एकड़ दें।\n2. हल्की सिंचाई करें ताकि जड़ें गहराई तक विकसित हो सकें।\n3. खरपतवार नियंत्रण के लिए 30-35 दिन पर क्लोडिनाफॉप का छिड़काव करें।`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleVoiceInput = () => {
    if (isListening) {
      speechService.stopListening();
      setIsListening(false);
    } else {
      setIsListening(true);
      speechService.startListening(
        language,
        (interim) => setInputMessage(interim),
        (final) => {
          setIsListening(false);
          setInputMessage(final);
          handleSendMessage(final);
        },
        (err) => {
          setIsListening(false);
          console.warn('Speech error:', err);
        }
      );
    }
  };

  const handleSpeakMessage = (id: string, text: string) => {
    if (speakingMessageId === id) {
      speechService.stopSpeaking();
      setSpeakingMessageId(null);
    } else {
      speechService.stopSpeaking();
      setSpeakingMessageId(id);
      speechService.speak(
        text,
        language,
        () => setSpeakingMessageId(id),
        () => setSpeakingMessageId(null)
      );
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleResetChat = () => {
    speechService.stopSpeaking();
    setSpeakingMessageId(null);
    setMessages([
      {
        id: 'msg-init-reset',
        role: 'assistant',
        content: `बातचीत रीसेट हो गई है। आप अपनी खेती और फसल के बारे में नया प्रश्न पूछ सकते हैं।`,
        timestamp: 'Just now',
      },
    ]);
  };

  return (
    <div className="h-[calc(100vh-8.5rem)] flex flex-col bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xs overflow-hidden animate-in fade-in duration-200">
      {/* Chat Header */}
      <div className="p-4 sm:px-6 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between bg-stone-50/60 dark:bg-stone-950/40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-600 to-green-700 text-white flex items-center justify-center shadow-md shadow-emerald-600/30">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-stone-900 dark:text-stone-100 text-base">
                KrishiMitra AI Agronomist
              </h2>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Personalized for {farmerProfile.fullName} • {farmerProfile.currentCrop} ({farmerProfile.soilType} Soil)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetChat}
          className="p-2 rounded-xl text-stone-500 hover:text-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          title="Reset Conversation"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 custom-scrollbar">
        {messages.map((msg) => {
          const isAI = msg.role === 'assistant';
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isAI ? 'justify-start' : 'justify-end'}`}
            >
              {isAI && (
                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-1 shadow-xs">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-3xl p-4 text-xs leading-relaxed space-y-2 shadow-xs ${isAI
                    ? 'bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-100'
                    : 'bg-emerald-700 text-white'
                  }`}
              >
                <div className="whitespace-pre-line">{msg.content}</div>

                {/* Footer Controls for AI Message */}
                <div
                  className={`pt-1 border-t flex items-center justify-between text-[10px] ${isAI
                      ? 'border-stone-200 dark:border-stone-700 text-stone-400'
                      : 'border-emerald-600 text-emerald-200'
                    }`}
                >
                  <span>{msg.timestamp}</span>

                  {isAI && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.content)}
                        className="hover:text-stone-700 dark:hover:text-stone-200 flex items-center gap-1"
                      >
                        {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSpeakMessage(msg.id, msg.content)}
                        className="hover:text-emerald-600 flex items-center gap-1 font-semibold"
                      >
                        {speakingMessageId === msg.id ? (
                          <>
                            <VolumeX className="w-3 h-3 text-amber-500" />
                            <span className="text-amber-500">Stop</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3 h-3 text-emerald-600" />
                            <span>Listen</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {!isAI && (
                <div className="w-8 h-8 rounded-xl bg-emerald-800 text-white flex items-center justify-center shrink-0 mt-1 font-bold text-xs shadow-xs">
                  {farmerProfile.fullName.charAt(0)}
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 flex items-center gap-2 text-xs text-stone-500">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
              <span>Analyzing agronomy research & local conditions...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompt Chips */}
      <div className="px-4 py-2 border-t border-stone-100 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/30 overflow-x-auto flex gap-1.5 custom-scrollbar">
        {quickPrompts.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSendMessage(p)}
            className="px-3 py-1 rounded-xl text-xs bg-white dark:bg-stone-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-stone-700 dark:text-stone-300 hover:text-emerald-800 border border-stone-200 dark:border-stone-700 whitespace-nowrap shadow-xs transition-colors"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Message Input Bar */}
      <div className="p-3 sm:p-4 border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 flex items-center gap-2">
        <button
          type="button"
          onClick={handleToggleVoiceInput}
          className={`p-2.5 rounded-2xl border transition-colors shrink-0 ${isListening
              ? 'bg-red-500 border-red-500 text-white animate-pulse'
              : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          title={isListening ? 'Stop Listening' : 'Speak your query'}
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder={isListening ? 'Listening to voice...' : 'Ask about fertilizers, disease diagnosis, weather impact, market prices...'}
          className="flex-1 px-4 py-2.5 rounded-2xl bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />

        <button
          type="button"
          onClick={() => handleSendMessage()}
          disabled={isLoading || !inputMessage.trim()}
          className="p-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/30 transition-all disabled:opacity-50 shrink-0"
          title="Send message"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};