import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, MessageSquare, Sparkles, X, Send, Bot, User, HelpCircle, 
  Download, FileText, Menu, Calendar, BookOpen, UserCheck, ShieldCheck, LogOut, LogIn,
  CheckCircle2, AlertCircle, RefreshCw, RotateCcw, Zap, ArrowRight, Compass, GraduationCap
} from 'lucide-react';
import { 
  getAISuggestion, 
  streamChatWithMentor,
  ChatMessage,
  ChatMode,
  ChatServiceError,
  SAFE_CHAT_MESSAGES
} from '../services/geminiService';
import {
  CHAT_CATEGORIES,
  CATEGORY_QUICK_QUESTIONS,
  ChatCategory,
  ChatResourceCard,
  getPreparedCareerGuidance,
  matchVerifiedResourcesForExchange
} from '../data/chatbotKnowledgeBase';
import { Degree } from '../types';
import { buildStudentCareerContext } from '../utils/studentContextHelper';
import { generate2026RoadmapsPDF } from '../utils/roadmapPdfGenerator';
import { LogoImage } from './LogoImage';
import { 
  FloatingWhatsAppButton, 
  SOCIAL_MEDIA_LINKS, 
  WhatsAppIcon, 
  YouTubeIcon, 
  FacebookIcon, 
  InstagramIcon, 
  MailIcon 
} from './SocialLinks';

interface LayoutProps {
  children: React.ReactNode;
  currentContext: string;
  currentScreen?: string;
  selectedDegree?: Degree | null;
  favoriteIds?: string[];
  onOpenAssessment: () => void;
  onNavigate: (screen: 'landing' | 'bridge' | 'dashboard' | 'degree' | 'guide' | 'assessment' | 'blog' | 'appointment' | 'admin' | 'auth' | 'about' | 'privacy' | 'terms' | 'disclaimer' | 'contact' | 'founder') => void;
  onOpenAuthModal: () => void;
  onLogout?: () => void;
  user: { uid?: string; name: string; email: string; phone?: string; city?: string } | null;
  chatPromptToTrigger?: string | null;
  onClearChatPrompt?: () => void;
}

export default function Layout({ 
  children, 
  currentContext, 
  currentScreen,
  selectedDegree,
  favoriteIds = [],
  onOpenAssessment, 
  onNavigate,
  onOpenAuthModal,
  onLogout,
  user,
  chatPromptToTrigger, 
  onClearChatPrompt 
}: LayoutProps) {
  const ADMIN_EMAIL = "dreampathai.official@gmail.com";
  const ADMIN_UID = "qwUnad3ZkZhqb2DQu8RnbSVsv3X2";
  const isAdmin = user && (user.email === ADMIN_EMAIL || user.uid === ADMIN_UID);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isSuggestOpen, setIsSuggestOpen] = useState(false);
  const [suggestion, setSuggestion] = useState('');
  const [isSuggestLoading, setIsSuggestLoading] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const INITIAL_GREETING: ChatMessage = {
    id: 'greeting-1',
    role: 'model',
    source: 'prepared',
    content:
      "Assalam-o-Alaikum! I'm your **Dreampath AI Assistant**. Pick any category above or ask about Pakistani degrees, universities, entry tests (MDCAT, NUST NET, ECAT), scholarships, or 4-year career roadmaps!",
    resources: getPreparedCareerGuidance('which degree suits me?').resources,
  };

  const [chatInput, setChatInput] = useState('');
  const [chatMode] = useState<ChatMode>('fast');
  const [activeCategory, setActiveCategory] = useState<ChatCategory>('Career Helper');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([INITIAL_GREETING]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isOnlineMode, setIsOnlineMode] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine !== false : true
  );
  const [isPreparedBannerVisible, setIsPreparedBannerVisible] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine === false : false
  );

  // Synchronous mutex guards against double-submissions, rapid clicks, and StrictMode duplicates
  const isSubmittingRef = useRef(false);
  const lastExternalPromptRef = useRef<string | null>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnlineMode(true);
      setIsPreparedBannerVisible(false);
    };
    const handleOffline = () => {
      setIsOnlineMode(false);
      setIsPreparedBannerVisible(true);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (chatPromptToTrigger && lastExternalPromptRef.current !== chatPromptToTrigger) {
      lastExternalPromptRef.current = chatPromptToTrigger;
      setIsChatOpen(true);
      void submitChatQuery(chatPromptToTrigger);
      if (onClearChatPrompt) onClearChatPrompt();
    } else if (!chatPromptToTrigger) {
      lastExternalPromptRef.current = null;
    }
  }, [chatPromptToTrigger]);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isChatOpen) {
      scrollToBottom();
    }
  }, [chatMessages, isChatOpen, isChatLoading]);

  const getLiveStudentContext = () =>
    buildStudentCareerContext({
      user,
      currentScreen,
      currentContext,
      selectedDegree,
      favoriteIds,
    });

  const handleSuggest = async () => {
    setIsSuggestOpen(true);
    setIsSuggestLoading(true);
    setSuggestion('');
    try {
      const studentCtx = getLiveStudentContext();
      const tip = await getAISuggestion(currentContext, studentCtx);
      setSuggestion(tip);
    } catch {
      // Safe Career Guidance tip fallback without displaying any error or technical message
      setSuggestion(
        "Shortlist 2–3 HEC-recognized Pakistani universities that fit your marks, start entry-test MCQ practice early, and take Dreampath AI's free 12-question assessment to verify your strongest match."
      );
    } finally {
      setIsSuggestLoading(false);
    }
  };

  const handleResetChat = () => {
    if (isChatLoading || isSubmittingRef.current) return;
    setChatMessages([INITIAL_GREETING]);
    setIsPreparedBannerVisible(!isOnlineMode);
  };

  const submitChatQuery = async (
    rawQuery: string,
    options?: { retryTargetMessageId?: string }
  ) => {
    const messageToSend = rawQuery.trim();
    if (!messageToSend || isSubmittingRef.current) return;

    isSubmittingRef.current = true;
    if (!options?.retryTargetMessageId) {
      setChatInput('');
    }
    setIsChatLoading(true);

    const requestHistory = chatMessages
      .filter((m) => !m.isError && m.id !== options?.retryTargetMessageId)
      .slice(-6);

    const modelMsgId = options?.retryTargetMessageId || `model-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    if (options?.retryTargetMessageId) {
      // In-place retry: update ONLY the failed assistant bubble without appending a duplicate user message
      setChatMessages((prev) =>
        prev.map((m) =>
          m.id === options.retryTargetMessageId
            ? {
                ...m,
                content: '',
                isError: false,
                notice: undefined,
                errorCode: undefined,
                retryPrompt: undefined,
                resources: undefined,
              }
            : m
        )
      );
    } else {
      const userMsgId = `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const userMsg: ChatMessage = { id: userMsgId, role: 'user', content: messageToSend };
      const placeholderModelMsg: ChatMessage = {
        id: modelMsgId,
        role: 'model',
        content: '',
        source: isOnlineMode ? 'online' : 'prepared',
      };
      setChatMessages((prev) => [...prev, userMsg, placeholderModelMsg]);
    }

    // Direct local Career Help path when offline (skips failing network API call cleanly)
    const browserOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    if (browserOffline || (!isOnlineMode && !options?.retryTargetMessageId)) {
      const prepared = getPreparedCareerGuidance(messageToSend);
      setIsPreparedBannerVisible(true);
      setChatMessages((prev) =>
        prev.map((m) =>
          m.id === modelMsgId
            ? {
                ...m,
                content: prepared.answer,
                source: 'prepared',
                notice: SAFE_CHAT_MESSAGES.PREPARED_MODE,
                resources: prepared.resources,
                isError: false,
                retryPrompt: messageToSend,
              }
            : m
        )
      );
      setIsChatLoading(false);
      isSubmittingRef.current = false;
      return;
    }

    let streamedText = '';
    try {
      const studentCtx = getLiveStudentContext();
      await streamChatWithMentor(
        requestHistory,
        messageToSend,
        (chunkText) => {
          streamedText += chunkText;
          setChatMessages((prev) =>
            prev.map((m) =>
              m.id === modelMsgId ? { ...m, content: streamedText, source: 'online', isError: false } : m
            )
          );
        },
        { context: currentContext, userContext: studentCtx, mode: chatMode }
      );

      setIsOnlineMode(true);
      setIsPreparedBannerVisible(false);
      const matchedResources = matchVerifiedResourcesForExchange(messageToSend, streamedText);
      setChatMessages((prev) =>
        prev.map((m) =>
          m.id === modelMsgId
            ? {
                ...m,
                source: 'online',
                resources: matchedResources,
                retryPrompt: undefined,
                notice: undefined,
              }
            : m
        )
      );
    } catch (err: any) {
      // Never display technical/network errors or status codes.
      // Gracefully surface a calm guidance notice + in-place retry + prepared Pakistani career answer + resources!
      const isHighDemand =
        err instanceof ChatServiceError && err.errorCode === 'HIGH_DEMAND';
      const safeNotice = isHighDemand
        ? SAFE_CHAT_MESSAGES.HIGH_DEMAND
        : SAFE_CHAT_MESSAGES.CONNECTION;

      if (!isHighDemand) {
        setIsOnlineMode(false);
      }
      setIsPreparedBannerVisible(true);

      const preparedFallback = getPreparedCareerGuidance(messageToSend);
      setChatMessages((prev) =>
        prev.map((m) =>
          m.id === modelMsgId
            ? {
                ...m,
                content: preparedFallback.answer,
                source: 'prepared',
                isError: false,
                notice: safeNotice,
                errorCode: isHighDemand ? 'HIGH_DEMAND' : 'CONNECTION',
                retryPrompt: messageToSend,
                resources: preparedFallback.resources,
              }
            : m
        )
      );
    } finally {
      setIsChatLoading(false);
      isSubmittingRef.current = false;
    }
  };

  const handleChatSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || isSubmittingRef.current) return;
    void submitChatQuery(chatInput);
  };

  const handleQuickQuestionClick = (question: string) => {
    if (isSubmittingRef.current) return;
    void submitChatQuery(question);
  };

  const handleRetryAssistantMessage = (msg: ChatMessage) => {
    if (!msg.retryPrompt || !msg.id || isSubmittingRef.current) return;
    setIsOnlineMode(true);
    void submitChatQuery(msg.retryPrompt, { retryTargetMessageId: msg.id });
  };

  const handleResourceNavigation = (card: ChatResourceCard) => {
    setIsChatOpen(false);
    if (card.type === 'assessment') {
      onOpenAssessment();
      return;
    }
    if (card.type === 'roadmaps') {
      onNavigate('bridge');
      return;
    }
    if (card.type === 'dashboard') {
      onNavigate('dashboard');
      return;
    }
    if (card.type === 'appointment') {
      onNavigate('appointment');
      return;
    }
    if (card.type === 'degree' && card.degreeId) {
      window.location.hash = `#degree=${card.degreeId}`;
      return;
    }
    if (card.type === 'blog' && card.blogSlug) {
      window.history.pushState(null, '', `/blog/${card.blogSlug}`);
      window.dispatchEvent(new PopStateEvent('popstate'));
      return;
    }
    onNavigate('bridge');
  };

  const renderResourceIcon = (type: ChatResourceCard['type']) => {
    switch (type) {
      case 'assessment':
        return <CheckCircle2 size={14} className="text-indigo-600 shrink-0" />;
      case 'roadmaps':
        return <Compass size={14} className="text-teal-600 shrink-0" />;
      case 'degree':
        return <GraduationCap size={14} className="text-indigo-600 shrink-0" />;
      case 'blog':
        return <BookOpen size={14} className="text-purple-600 shrink-0" />;
      case 'appointment':
        return <Calendar size={14} className="text-emerald-600 shrink-0" />;
      default:
        return <Compass size={14} className="text-indigo-600 shrink-0" />;
    }
  };

  const renderInlineFormatting = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return <strong key={i} className="font-bold text-slate-900">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
        return <code key={i} className="px-1 py-0.5 bg-slate-100 text-indigo-700 rounded text-[11px] font-mono">{part.slice(1, -1)}</code>;
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
  };

  const renderFormattedMessage = (msg: ChatMessage) => {
    if (msg.role === 'user') {
      return <span className="whitespace-pre-line break-words">{msg.content}</span>;
    }

    const lines = msg.content.split('\n');
    const resources = msg.resources && msg.resources.length > 0
      ? msg.resources
      : matchVerifiedResourcesForExchange('', msg.content);

    return (
      <div className="space-y-2 break-words">
        {/* Source Clarity Tag */}
        <div className="flex items-center justify-between gap-2 pb-1 border-b border-slate-100">
          <span
            className={`inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider ${
              msg.source === 'online' ? 'text-teal-600' : 'text-indigo-600'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                msg.source === 'online' ? 'bg-teal-500' : 'bg-indigo-500'
              }`}
            />
            {msg.source === 'online' ? 'Online AI' : 'Dreampath Career Help'}
          </span>
        </div>

        {/* Calm Connection / High Demand / Prepared Help Notice Banner */}
        {msg.notice && (
          <div className="p-2.5 rounded-xl bg-amber-50/90 border border-amber-200/80 text-amber-900 text-[11px] leading-snug space-y-1.5">
            <p className="font-semibold">{msg.notice}</p>
            {msg.retryPrompt && (
              <button
                type="button"
                onClick={() => handleRetryAssistantMessage(msg)}
                disabled={isChatLoading}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[10px] font-black transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw size={10} />
                <span>Try Online AI Again</span>
              </button>
            )}
          </div>
        )}

        {/* Formatted Answer Body */}
        {lines.map((rawLine, idx) => {
          const line = rawLine.trimEnd();
          if (!line.trim()) {
            return <div key={idx} className="h-1" />;
          }
          if (line.startsWith('### ') || line.startsWith('## ') || line.startsWith('# ')) {
            const headingText = line.replace(/^#{1,3}\s+/, '');
            return (
              <p key={idx} className="font-extrabold text-indigo-800 text-[12px] pt-1">
                {renderInlineFormatting(headingText)}
              </p>
            );
          }
          const bulletMatch = line.match(/^[\-\*•]\s+(.*)$/);
          if (bulletMatch) {
            return (
              <div key={idx} className="flex items-start gap-1.5 pl-0.5">
                <span className="text-teal-600 font-black mt-0.5 shrink-0">•</span>
                <span className="flex-1 min-w-0">{renderInlineFormatting(bulletMatch[1])}</span>
              </div>
            );
          }
          const numberedMatch = line.match(/^(\d+[\.\)])\s+(.*)$/);
          if (numberedMatch) {
            return (
              <div key={idx} className="flex items-start gap-1.5 pl-0.5">
                <span className="text-indigo-600 font-extrabold shrink-0">{numberedMatch[1]}</span>
                <span className="flex-1 min-w-0">{renderInlineFormatting(numberedMatch[2])}</span>
              </div>
            );
          }
          return <p key={idx}>{renderInlineFormatting(line)}</p>;
        })}

        {/* Verified Dreampath AI Resource Cards */}
        {resources.length > 0 && (
          <div className="pt-2.5 mt-2 border-t border-slate-200/80 space-y-2">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Recommended Dreampath Resources
            </p>
            <div className="space-y-1.5">
              {resources.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handleResourceNavigation(card)}
                  className="w-full text-left p-2.5 rounded-xl bg-slate-50 hover:bg-indigo-50/70 border border-slate-200/80 hover:border-indigo-300 transition-all cursor-pointer group flex items-start gap-2.5"
                >
                  <div className="w-7 h-7 rounded-lg bg-white border border-slate-200/70 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                    {renderResourceIcon(card.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-black text-slate-900 group-hover:text-indigo-700 leading-tight truncate">
                      {card.title}
                    </div>
                    <p className="text-[10px] text-slate-500 font-medium leading-snug line-clamp-2 mt-0.5">
                      {card.description}
                    </p>
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-indigo-600 mt-1">
                      <span>{card.actionLabel}</span>
                      <ArrowRight size={10} className="group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const currentQuickQuestions = CATEGORY_QUICK_QUESTIONS[activeCategory];
  const [isGeneratingRoadmapsPDF, setIsGeneratingRoadmapsPDF] = useState(false);

  const handleDownloadRoadmaps = async () => {
    setIsGeneratingRoadmapsPDF(true);
    try {
      await generate2026RoadmapsPDF();
    } catch (err) {
      console.error('Roadmaps PDF error:', err);
    } finally {
      setIsGeneratingRoadmapsPDF(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden font-sans bg-slate-50/60 text-slate-800 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 md:px-8 py-3 flex items-center justify-between shadow-xs">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <button onClick={() => onNavigate('landing')} className="flex items-center gap-3 text-left cursor-pointer group">
            <LogoImage 
              className="h-16 md:h-20 w-auto object-contain transition-transform group-hover:scale-105" 
            />
            <div className="hidden sm:block">
              <span className="font-black text-lg md:text-xl tracking-tight text-slate-900 font-display flex items-center gap-1">
                Dreampath<span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-600 bg-clip-text text-transparent">AI</span>
              </span>
              <p className="text-[8.5px] md:text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Career Guidance System</p>
            </div>
          </button>
        </div>

        {/* Center Navigation Links (Desktop) */}
        <nav className="hidden lg:flex items-center gap-6 text-xs font-extrabold text-slate-700">
          <button onClick={() => onNavigate('landing')} className="hover:text-indigo-600 transition-colors cursor-pointer">
            Home
          </button>
          <button onClick={() => onNavigate('bridge')} className="hover:text-indigo-600 transition-colors cursor-pointer">
            Career Roadmaps
          </button>
          <button onClick={() => onNavigate('blog')} className="hover:text-indigo-600 transition-colors cursor-pointer">
            Blog
          </button>

          <button onClick={onOpenAssessment} className="hover:text-indigo-600 transition-colors cursor-pointer">
            Self-Assessment
          </button>
          <button onClick={() => onNavigate('appointment')} className="hover:text-indigo-600 transition-colors cursor-pointer">
            1-to-1 Career Counseling
          </button>
          {isAdmin && (
            <button 
              onClick={() => onNavigate('dashboard')} 
              className="px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 hover:bg-amber-500/20 font-black text-xs transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
            >
              <ShieldCheck size={14} className="text-amber-600" />
              <span>Admin Dashboard</span>
            </button>
          )}
        </nav>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2 md:gap-3">
          {user ? (
            <div className="flex items-center gap-1.5 md:gap-2">
              <button
                onClick={() => onNavigate('dashboard')}
                className={`px-3 py-2 rounded-xl border font-extrabold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs ${
                  isAdmin 
                    ? 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100' 
                    : 'bg-indigo-50 border-indigo-200/80 text-indigo-700 hover:bg-indigo-100'
                }`}
                title={isAdmin ? "System Admin Dashboard" : "Student Dashboard"}
              >
                {isAdmin ? (
                  <ShieldCheck size={14} className="text-amber-600 shrink-0" />
                ) : (
                  <UserCheck size={14} className="text-indigo-600 shrink-0" />
                )}
                <span className="max-w-[90px] md:max-w-[120px] truncate">{user.name}</span>
                {isAdmin && (
                  <span className="px-1 py-0.2 bg-amber-200 text-amber-900 text-[9px] font-black rounded uppercase">
                    Admin
                  </span>
                )}
              </button>
              <button
                onClick={onLogout}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 border border-slate-200/80 text-slate-600 font-extrabold text-xs flex items-center gap-1 transition-all cursor-pointer"
                title="Sign Out of Account"
              >
                <LogOut size={14} />
                <span className="hidden sm:inline">Log Out</span>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs transition-all shadow-md shadow-indigo-600/15 flex items-center gap-1.5 cursor-pointer"
            >
              <LogIn size={14} />
              <span>Login / Sign Up</span>
            </button>
          )}

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={onOpenAssessment}
            className="relative group overflow-hidden px-3.5 md:px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-teal-500 text-white font-black text-xs tracking-wide shadow-md shadow-indigo-500/20 border border-indigo-400/30 flex items-center gap-1.5 cursor-pointer"
          >
            <span className="relative z-10 flex items-center gap-1">
              🎯 <span className="hidden sm:inline">Take Free</span> Assessment
            </span>
          </motion.button>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl cursor-pointer"
          >
            <Menu size={20} />
          </button>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-b border-slate-200 px-6 py-4 space-y-3 z-30 shadow-md"
          >
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
              <LogoImage className="h-10 w-auto object-contain" />
              <span className="font-black text-base text-slate-900 tracking-tight">Dreampath <span className="text-indigo-600">AI</span></span>
            </div>
            <button onClick={() => { onNavigate('landing'); setIsMobileMenuOpen(false); }} className="block w-full text-left py-2 font-extrabold text-xs uppercase text-slate-800 border-b border-slate-100">
              Home
            </button>
            <button onClick={() => { onNavigate('bridge'); setIsMobileMenuOpen(false); }} className="block w-full text-left py-2 font-extrabold text-xs uppercase text-slate-800 border-b border-slate-100">
              Career Roadmaps
            </button>
            <button onClick={() => { onNavigate('blog'); setIsMobileMenuOpen(false); }} className="block w-full text-left py-2 font-extrabold text-xs uppercase text-slate-800 border-b border-slate-100">
              Blog / Career Articles
            </button>

            <button onClick={() => { onOpenAssessment(); setIsMobileMenuOpen(false); }} className="block w-full text-left py-2 font-extrabold text-xs uppercase text-indigo-600 border-b border-slate-100">
              Self-Assessment
            </button>
            <button onClick={() => { onNavigate('appointment'); setIsMobileMenuOpen(false); }} className="block w-full text-left py-2 font-extrabold text-xs uppercase text-slate-800 border-b border-slate-100">
              1-to-1 Career Counseling (PKR 500)
            </button>
            {isAdmin && (
              <button onClick={() => { onNavigate('dashboard'); setIsMobileMenuOpen(false); }} className="block w-full text-left py-2 font-extrabold text-xs uppercase text-amber-600 border-b border-slate-100 flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-amber-600" /> 
                <span>Admin Dashboard</span>
              </button>
            )}
            {!user ? (
              <button onClick={() => { onOpenAuthModal(); setIsMobileMenuOpen(false); }} className="block w-full text-left py-2 font-extrabold text-xs uppercase text-indigo-600 font-display flex items-center gap-2">
                <LogIn size={15} />
                <span>Login / Sign Up</span>
              </button>
            ) : (
              <div className="pt-2 border-t border-slate-100 space-y-1">
                <button onClick={() => { onNavigate('dashboard'); setIsMobileMenuOpen(false); }} className="block w-full text-left py-2 font-extrabold text-xs uppercase text-indigo-600 font-display flex items-center gap-2">
                  {isAdmin ? <ShieldCheck size={15} className="text-amber-600" /> : <UserCheck size={15} />}
                  <span>{isAdmin ? 'Admin Dashboard' : 'Account Dashboard'} ({user.name})</span>
                </button>
                <button onClick={() => { if (onLogout) onLogout(); setIsMobileMenuOpen(false); }} className="block w-full text-left py-2 font-extrabold text-xs uppercase text-rose-600 font-display flex items-center gap-2">
                  <LogOut size={15} />
                  <span>Log Out ({user.email})</span>
                </button>
              </div>
            )}

            {/* Mobile Social Follow Links */}
            <div className="pt-3 mt-2 border-t border-slate-100">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">Follow Dreampath AI</p>
              <div className="flex items-center gap-2">
                {SOCIAL_MEDIA_LINKS.map((s) => {
                  const Icon = s.IconComponent;
                  return (
                    <a
                      key={s.id}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={s.name}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-indigo-600 hover:text-white text-slate-700 transition-all flex items-center justify-center"
                    >
                      <Icon className="w-4 h-4" color="currentColor" />
                    </a>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="relative z-0 flex-grow">
        {children}
      </main>

      {/* Floating AI Buttons */}
      <div className="fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col gap-3 items-end max-w-[90vw]">
        <AnimatePresence>
          {isSuggestOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white border border-slate-200 shadow-xl p-5 rounded-2xl w-80 max-w-sm mb-2 shadow-indigo-600/5 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500 to-teal-500" />
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-widest font-display">
                  <Sparkles size={14} className="text-indigo-500 animate-pulse" /> AI Insight
                </div>
                <button onClick={() => setIsSuggestOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors p-0.5 rounded">
                  <X size={14} />
                </button>
              </div>
              {isSuggestLoading ? (
                <div className="space-y-2 py-2">
                  <div className="h-3 w-3/4 bg-slate-200 rounded animate-pulse" />
                  <div className="h-3 w-full bg-slate-200 rounded animate-pulse" />
                </div>
              ) : (
                <p className="text-slate-600 text-xs leading-relaxed font-medium">
                  {suggestion}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleSuggest}
            className="hidden sm:flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2.5 rounded-full shadow-md hover:border-indigo-200 hover:text-indigo-600 transition-all font-bold text-xs cursor-pointer"
          >
            <Brain size={16} className="text-indigo-500 animate-pulse" />
            <span>AI Insight</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsChatOpen(!isChatOpen)}
            aria-label="Open Dreampath AI Assistant"
            className="flex items-center gap-2.5 bg-gradient-to-r from-indigo-600 via-indigo-700 to-teal-600 text-white px-4 py-3 rounded-full shadow-2xl shadow-indigo-600/30 transition-all cursor-pointer relative group"
            title="Open Dreampath AI Assistant"
          >
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white shrink-0">
              <Bot size={20} className="animate-bounce" />
            </div>
            <div className="hidden sm:block text-left pr-1">
              <div className="text-[10px] text-teal-200 font-extrabold uppercase tracking-wider">Dreampath AI</div>
              <div className="text-xs font-black text-white">Career Assistant</div>
            </div>
            <span className="absolute -top-1.5 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-teal-500"></span>
            </span>
          </motion.button>
        </div>
      </div>

      {/* Chat Drawer */}
      <AnimatePresence>
        {isChatOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsChatOpen(false)}
              className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-[59]"
            />
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.95 }}
              className="fixed bottom-0 right-0 md:bottom-20 md:right-6 w-full md:w-[440px] max-w-[100vw] h-[88dvh] max-h-[88dvh] md:h-[640px] md:max-h-[85vh] bg-white border border-slate-200 shadow-2xl rounded-t-3xl md:rounded-3xl z-[60] flex flex-col overflow-hidden"
            >
              {/* Chat Header (Clean, Single-Line, Zero Wrapping) */}
              <div className="bg-slate-900 text-white p-3.5 px-4 sm:px-5 flex justify-between items-center gap-2 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <LogoImage className="w-8 h-8 sm:w-9 sm:h-9 object-contain brightness-110 shrink-0" />
                  <div className="min-w-0">
                    <h3 className="font-extrabold text-sm truncate">Dreampath AI Assistant</h3>
                    <p className={`text-[10px] font-bold flex items-center gap-1.5 truncate ${isOnlineMode ? 'text-teal-400' : 'text-amber-300'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isOnlineMode ? 'bg-teal-400 animate-pulse' : 'bg-amber-400'}`} />
                      <span className="truncate">
                        {isOnlineMode ? 'Online • Career Helper' : 'Dreampath AI Career Help'}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={handleResetChat}
                    disabled={isChatLoading}
                    className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-40"
                    title="Start new conversation"
                    aria-label="Start new conversation"
                  >
                    <RotateCcw size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsChatOpen(false)} 
                    className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Close chat"
                    aria-label="Close chat"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Prepared / Offline Career Help Mode Banner */}
              {isPreparedBannerVisible && (
                <div className="px-4 py-2 bg-indigo-50 border-b border-indigo-100 text-indigo-900 text-[11px] font-semibold flex items-center gap-2 shrink-0">
                  <Compass size={13} className="text-indigo-600 shrink-0" />
                  <span className="leading-snug">{SAFE_CHAT_MESSAGES.PREPARED_MODE}</span>
                </div>
              )}

              {/* Scrollable 8 Category Tabs Row */}
              <div
                className="px-3 py-2 bg-slate-100 border-b border-slate-200/80 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0 min-w-0"
                role="tablist"
                aria-label="Career guidance categories"
              >
                {CHAT_CATEGORIES.map((category) => {
                  const isActive = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(category)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-black whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-white hover:bg-slate-200 text-slate-700 border border-slate-200/80'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              {/* Chat Message Stream */}
              <div className="flex-1 overflow-y-auto overflow-x-hidden p-3.5 sm:p-4 space-y-3 bg-slate-50 min-w-0">
                {chatMessages.map((msg, idx) => {
                  const isLastModelLoading =
                    isChatLoading && idx === chatMessages.length - 1 && msg.role === 'model';

                  if (isLastModelLoading && !msg.content) {
                    return (
                      <div key={msg.id || idx} className="flex items-start gap-2 justify-start">
                        <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Bot size={14} />
                        </div>
                        <div className="flex items-center gap-2 text-xs text-indigo-600 font-semibold italic p-3 bg-white border border-indigo-100 rounded-2xl rounded-tl-none shadow-xs">
                          <RefreshCw size={12} className="animate-spin text-indigo-600" />
                          <span>Dreampath AI is thinking...</span>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id || idx}
                      className={`flex items-start gap-2 min-w-0 ${
                        msg.role === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {msg.role === 'model' && (
                        <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Bot size={14} />
                        </div>
                      )}
                      <div
                        className={`max-w-[86%] min-w-0 p-3.5 rounded-2xl text-xs font-medium leading-relaxed shadow-xs ${
                          msg.role === 'user'
                            ? 'bg-indigo-600 text-white rounded-tr-none'
                            : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                        }`}
                      >
                        {renderFormattedMessage(msg)}
                        {isLastModelLoading && (
                          <span className="inline-block w-1.5 h-3.5 ml-1 bg-indigo-500 animate-pulse align-middle rounded-xs" />
                        )}
                      </div>
                      {msg.role === 'user' && (
                        <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                          <User size={14} />
                        </div>
                      )}
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

              {/* Dynamic Scrollable Quick Ask Bar (Distinct Per Category) */}
              <div className="px-3 py-2 bg-white border-t border-slate-200/80 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0 min-w-0">
                <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 shrink-0 pr-1">
                  {activeCategory}:
                </span>
                {currentQuickQuestions.map((q) => (
                  <button
                    key={`${activeCategory}-${q}`}
                    type="button"
                    onClick={() => handleQuickQuestionClick(q)}
                    disabled={isChatLoading}
                    className="shrink-0 whitespace-nowrap px-3 py-1.5 bg-indigo-50/80 hover:bg-indigo-100 border border-indigo-200/80 text-indigo-800 rounded-xl text-[11px] font-extrabold transition-all cursor-pointer disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Chat Input Form */}
              <form
                onSubmit={handleChatSubmit}
                className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
              >
                <input
                  ref={chatInputRef}
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask about Pakistani degrees, entry tests, scholarships..."
                  className="flex-1 min-w-0 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 outline-none focus:border-indigo-400 font-medium"
                />
                <button 
                  type="submit" 
                  disabled={!chatInput.trim() || isChatLoading} 
                  className="p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl cursor-pointer disabled:opacity-40 transition-all shadow-sm shrink-0"
                  title="Send message"
                  aria-label="Send message"
                >
                  <Send size={16} />
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Complete Footer */}
      <footer className="w-full py-12 px-6 bg-slate-900 text-white border-t border-slate-800 mt-auto">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-8">
          {/* Column 1 — About */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <LogoImage className="h-14 md:h-16 w-auto object-contain brightness-110" />
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Dreampath AI is Pakistan's premier AI-powered career guidance platform for matric, FSc, ICS, and university students.
            </p>
            <button 
              onClick={() => { onNavigate('about'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="text-xs font-bold text-teal-400 hover:text-teal-300 underline cursor-pointer"
            >
              About Dreampath AI &rarr;
            </button>
          </div>

          {/* Column 2 — Quick Navigation */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-teal-400 mb-3">Quick Navigation</h4>
            <ul className="space-y-2 text-xs text-slate-300 font-medium">
              <li><button onClick={() => { onNavigate('landing'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white cursor-pointer">Home</button></li>
              <li><button onClick={() => { onNavigate('bridge'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white cursor-pointer">Career Roadmaps</button></li>
              <li><button onClick={() => { onNavigate('blog'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white cursor-pointer">Blog / Articles</button></li>
              <li><button onClick={() => { onOpenAssessment(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white cursor-pointer">Free Self-Assessment</button></li>
            </ul>
          </div>

          {/* Column 3 — Services */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-teal-400 mb-3">Services</h4>
            <ul className="space-y-2 text-xs text-slate-300 font-medium">
              <li><button onClick={() => { onNavigate('appointment'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white cursor-pointer">1-to-1 Career Counseling</button></li>
              <li><button onClick={() => { onNavigate('landing'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white cursor-pointer">AI Career Assistant</button></li>
              <li><button onClick={() => { onNavigate('dashboard'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white cursor-pointer">University Information</button></li>
              <li><button onClick={handleDownloadRoadmaps} className="hover:text-white cursor-pointer">Download 2026 Roadmaps PDF</button></li>
            </ul>
          </div>

          {/* Column 4 — Information */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-teal-400 mb-3">Information</h4>
            <ul className="space-y-2 text-xs text-slate-300 font-medium">
              <li><button onClick={() => { onNavigate('privacy'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white cursor-pointer">Privacy Policy</button></li>
              <li><button onClick={() => { onNavigate('terms'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white cursor-pointer">Terms and Conditions</button></li>
              <li><button onClick={() => { onNavigate('disclaimer'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white cursor-pointer">Disclaimer</button></li>
              <li><button onClick={() => { onNavigate('contact'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white cursor-pointer">Contact Us</button></li>
              <li><button onClick={() => { onNavigate('founder'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white cursor-pointer">Founder</button></li>
            </ul>
          </div>

          {/* Column 5 — Follow & Connect */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-teal-400 mb-3">Follow & Connect</h4>
            <p className="text-xs text-slate-400 mb-3">Join our community for daily admission alerts & career guidance:</p>
            <div className="flex flex-wrap items-center gap-2">
              {SOCIAL_MEDIA_LINKS.map((social) => {
                const Icon = social.IconComponent;
                return (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`${social.name}: ${social.handle}`}
                    className="p-2.5 rounded-xl bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white border border-slate-700/80 transition-all cursor-pointer flex items-center justify-center group"
                  >
                    <Icon className="w-4 h-4 group-hover:scale-110 transition-transform" color="currentColor" />
                  </a>
                );
              })}
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800">
              <p className="text-xs text-slate-400">Founder: <span className="text-white font-bold">Muhammad Khan Khuharo</span></p>
              <p className="text-[11px] text-slate-500 mt-2 font-mono">© {new Date().getFullYear()} Dreampath AI. All Rights Reserved.</p>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Quick Action Button */}
      <FloatingWhatsAppButton />
    </div>
  );
}
