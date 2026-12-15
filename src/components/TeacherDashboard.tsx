import { useState, useRef, useCallback } from 'react';
import type {
  ClassLevel,
  Subject,
  LanguageCode,
  ProcessedLesson,
  QuizQuestion,
} from '../types';
import { CLASSES, SUBJECTS, LANGUAGES, getLanguage, SUBJECT_META } from '../config';
import { translateTextAsync, generateExplanationAsync } from '../lib/translate';
import { generateQuizAsync } from '../lib/quiz';
import { isGeminiConfigured } from '../lib/gemini';
import { speak, stopSpeaking, startVoiceInput, isVoiceInputSupported } from '../lib/speech';
import { SAMPLE_LESSON, SAMPLE_LESSONS } from '../sampleLesson';
import { Quiz } from './Quiz';
import {
  FlaskConical,
  Calculator,
  BookOpen,
  Globe2,
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  Square,
  Loader2,
  Languages as LangIcon,
  Smile,
  BrainCircuit,
  RotateCcw,
  PlayCircle,
  FileText,
  Check,
  Clipboard,
  ClipboardCheck,
  ArrowRight,
  GraduationCap,
  Hash,
  Users,
  Languages,
  PenLine,
  Wand2,
  SlidersHorizontal,
  ChevronRight,
} from 'lucide-react';

const ICON_MAP: Record<string, typeof FlaskConical> = {
  FlaskConical,
  Calculator,
  BookOpen,
  Globe2,
};

interface TeacherDashboardProps {
  onOpenStudentMode: (lesson: ProcessedLesson) => void;
}

export function TeacherDashboard({ onOpenStudentMode }: TeacherDashboardProps) {
  const [classLevel, setClassLevel] = useState<ClassLevel>(3);
  const [subject, setSubject] = useState<Subject>('Science');
  const [lang, setLang] = useState<LanguageCode>('ta');
  const [lessonText, setLessonText] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<ProcessedLesson | null>(null);
  const [quiz, setQuiz] = useState<QuizQuestion[] | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [listening, setListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [voiceError, setVoiceError] = useState('');
  const [speakingWhich, setSpeakingWhich] = useState<'translated' | 'explanation' | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const stopVoiceRef = useRef<(() => void) | null>(null);

  const langOpt = getLanguage(lang);
  const hasResult = result !== null;
  const stepComplete = [true, true, lessonText.trim().length > 0, hasResult];

  const handleVoiceInput = useCallback(() => {
    setVoiceError('');
    if (listening) {
      stopVoiceRef.current?.();
      setListening(false);
      return;
    }
    if (!isVoiceInputSupported()) {
      setVoiceError('Voice input is not supported in this browser. Try Chrome or Edge.');
      return;
    }
    setListening(true);
    setInterimText('');
    stopVoiceRef.current = startVoiceInput(lang, {
      onInterim: (t) => setInterimText(t),
      onFinal: (t) => {
        setLessonText((prev) => (prev ? prev + ' ' + t : t));
        setInterimText('');
      },
      onError: (e) => {
        setVoiceError(
          e === 'not-allowed'
            ? 'Microphone access was blocked. Please allow it in your browser.'
            : 'Voice input failed. Please try again.'
        );
        setListening(false);
      },
      onEnd: () => {
        setListening(false);
        setInterimText('');
      },
    });
  }, [listening, lang]);

  function loadSample() {
    setClassLevel(SAMPLE_LESSON.classLevel);
    setSubject(SAMPLE_LESSON.subject);
    setLang(SAMPLE_LESSON.language);
    setLessonTitle(SAMPLE_LESSON.title);
    setLessonText(SAMPLE_LESSON.text);
    setResult(null);
    setQuiz(null);
    setShowQuiz(false);
  }

  function loadSampleLesson(s: typeof SAMPLE_LESSONS[number]) {
    setClassLevel(s.classLevel);
    setSubject(s.subject);
    setLang(s.language);
    setLessonTitle(s.title);
    setLessonText(s.text);
    reset();
  }

  async function processLesson() {
    if (!lessonText.trim()) return;
    setProcessing(true);
    setResult(null);
    setShowQuiz(false);
    setQuiz(null);

    await new Promise((r) => setTimeout(r, 600));

    const translated = await translateTextAsync(lessonText, lang);
    const explanation = await generateExplanationAsync(lessonText, classLevel, lang);
    const title = lessonTitle.trim() || guessTitle(lessonText);
    const processed: ProcessedLesson = {
      id: crypto.randomUUID(),
      title,
      classLevel,
      subject,
      language: lang,
      originalText: lessonText,
      translatedText: translated.text,
      explanationEn: explanation.en,
      explanationTranslated: explanation.translated,
      createdAt: new Date().toISOString(),
    };
    setResult(processed);
    setProcessing(false);
  }

  const [quizLoading, setQuizLoading] = useState(false);

  async function startQuiz() {
    if (!result) return;
    setQuizLoading(true);
    const { questions } = await generateQuizAsync(result.originalText, result.classLevel, result.language);
    setQuiz(questions);
    setQuizLoading(false);
    setShowQuiz(true);
  }

  function retakeQuiz() {
    setShowQuiz(false);
    setQuiz(null);
  }

  async function handleSpeak(which: 'translated' | 'explanation') {
    if (!result) return;
    if (speakingWhich) {
      stopSpeaking();
      setSpeakingWhich(null);
      return;
    }
    setSpeakingWhich(which);
    const text = which === 'translated' ? result.translatedText : result.explanationTranslated;
    await speak(text, lang);
    setSpeakingWhich(null);
  }

  function copyToClipboard(text: string, key: string) {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    });
  }

  function reset() {
    setResult(null);
    setQuiz(null);
    setShowQuiz(false);
  }

  if (showQuiz && quiz && result) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-6">
          <h2 className="font-display text-2xl font-extrabold text-bark-900">
            {lang === 'ta' ? 'வினா விடை' : 'Quiz Time'}
          </h2>
          <p className="text-bark-500 text-sm mt-1">{result.title}</p>
        </div>
        <Quiz
          questions={quiz}
          lang={lang}
          onRetake={retakeQuiz}
          onExit={() => setShowQuiz(false)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 animate-fade-in">
      {/* Dashboard header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-leaf-600 text-sm font-bold uppercase tracking-wide mb-1">
            <GraduationCap size={18} />
            Teacher Workspace
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-bark-900">
            Teacher Dashboard
          </h1>
          <p className="text-bark-500 mt-1 text-sm sm:text-base">
            Configure your lesson, process it with AI, and share with students.
          </p>
        </div>
        {/* Quick status chips */}
        <div className="flex flex-wrap gap-2">
          <StatusChip icon={Hash} label={`Class ${classLevel}`} />
          <StatusChip icon={ICON_MAP[SUBJECT_META[subject].icon] ?? BookOpen} label={subject} />
          <StatusChip icon={Languages} label={langOpt.nativeLabel} tamil={lang === 'ta'} />
        </div>
      </div>

      {/* Workflow stepper */}
      <div className="mb-6 bg-white rounded-2xl border border-leaf-100 shadow-sm p-4 overflow-x-auto">
        <div className="flex items-center gap-1 sm:gap-2 min-w-max">
          {[
            { label: 'Configure', icon: SlidersHorizontal },
            { label: 'Enter Lesson', icon: PenLine },
            { label: 'Process', icon: Wand2 },
            { label: 'Share & Quiz', icon: Users },
          ].map((step, i) => {
            const Icon = step.icon;
            const complete = stepComplete[i];
            const active = i === (hasResult ? 3 : lessonText.trim() ? 2 : 1);
            return (
              <div key={step.label} className="flex items-center">
                <div
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-colors ${
                    active
                      ? 'bg-leaf-600 text-white'
                      : complete
                      ? 'bg-leaf-50 text-leaf-700'
                      : 'bg-gray-50 text-gray-400'
                  }`}
                >
                  <span
                    className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                      active
                        ? 'bg-white/20'
                        : complete
                        ? 'bg-leaf-600 text-white'
                        : 'bg-gray-200'
                    }`}
                  >
                    {complete && !active ? <Check size={14} /> : i + 1}
                  </span>
                  <Icon size={16} className="hidden sm:block" />
                  <span className="text-sm font-semibold whitespace-nowrap">{step.label}</span>
                </div>
                {i < 3 && (
                  <ChevronRight
                    size={16}
                    className="mx-0.5 text-gray-300 flex-shrink-0"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left sidebar — Configuration */}
        <div className="lg:col-span-4 xl:col-span-3 space-y-4">
          <div className="bg-white rounded-2xl border border-leaf-100 shadow-sm overflow-hidden lg:sticky lg:top-20">
            <div className="px-5 py-4 border-b border-leaf-100 bg-gradient-to-r from-leaf-50 to-white">
              <h2 className="font-display font-bold text-bark-900 flex items-center gap-2">
                <SlidersHorizontal size={18} className="text-leaf-600" />
                Lesson Setup
              </h2>
            </div>
            <div className="p-5 space-y-5">
              {/* Class */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-bark-600 uppercase tracking-wide mb-2.5">
                  <Hash size={14} className="text-leaf-500" />
                  Select Class
                </label>
                <div className="flex gap-1.5 flex-wrap">
                  {CLASSES.map((c) => (
                    <button
                      key={c}
                      onClick={() => setClassLevel(c)}
                      className={`w-10 h-10 rounded-xl font-display font-bold text-base transition-all ${
                        classLevel === c
                          ? 'bg-leaf-600 text-white shadow-md shadow-leaf-600/30 scale-105'
                          : 'bg-leaf-50 text-leaf-700 hover:bg-leaf-100'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Subject */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-bark-600 uppercase tracking-wide mb-2.5">
                  <BookOpen size={14} className="text-leaf-500" />
                  Subject
                </label>
                <div className="space-y-1.5">
                  {SUBJECTS.map((s) => {
                    const Icon = ICON_MAP[SUBJECT_META[s].icon] ?? BookOpen;
                    const active = subject === s;
                    return (
                      <button
                        key={s}
                        onClick={() => setSubject(s)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                          active
                            ? 'bg-leaf-600 text-white shadow-md shadow-leaf-600/30'
                            : 'bg-leaf-50 text-leaf-700 hover:bg-leaf-100'
                        }`}
                      >
                        <Icon size={18} />
                        <span className="text-left flex-1">{s}</span>
                        {active && <Check size={16} />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Language */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-bark-600 uppercase tracking-wide mb-2.5">
                  <Languages size={14} className="text-leaf-500" />
                  Mother Tongue
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => setLang(l.code)}
                      className={`relative flex items-center justify-center px-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                        lang === l.code
                          ? 'bg-leaf-600 text-white shadow-md shadow-leaf-600/30'
                          : 'bg-leaf-50 text-leaf-700 hover:bg-leaf-100'
                      }`}
                    >
                      <span className={lang === l.code ? 'tamil' : ''}>{l.nativeLabel}</span>
                      {!l.supported && (
                        <span
                          className={`absolute top-1 right-1 text-[0.5rem] px-1 py-0.5 rounded-full font-bold ${
                            lang === l.code ? 'bg-white/25 text-white' : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          DEMO
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                {!langOpt.supported && (
                  <p className="mt-2 text-xs text-amber-600 bg-amber-50 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5">
                    <Sparkles size={12} className="flex-shrink-0" />
                    Tamil is fully functional. Other languages are in demo mode.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Sample lessons */}
          <div className="bg-white rounded-2xl border border-leaf-100 shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-leaf-100 bg-gradient-to-r from-amber-50 to-white">
              <h3 className="font-display font-bold text-sm text-bark-900 flex items-center gap-2">
                <FileText size={16} className="text-amber-500" />
                Quick Start Samples
              </h3>
            </div>
            <div className="p-3 space-y-1.5">
              <button
                onClick={loadSample}
                className="w-full flex items-center gap-3 p-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-colors text-left group"
              >
                <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 text-white flex-shrink-0">
                  <Sparkles size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-bark-900">Plants</p>
                  <p className="text-xs text-bark-500">Class 3 · Science · Tamil</p>
                </div>
                <ArrowRight size={16} className="text-amber-500 group-hover:translate-x-0.5 transition-transform" />
              </button>
              {SAMPLE_LESSONS.slice(1).map((s, i) => (
                <button
                  key={i}
                  onClick={() => loadSampleLesson(s)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-leaf-50 transition-colors text-left group"
                >
                  <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-leaf-100 text-leaf-600 flex-shrink-0">
                    <FileText size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-bark-900">{s.title}</p>
                    <p className="text-xs text-bark-500">
                      Class {s.classLevel} · {s.subject} · Tamil
                    </p>
                  </div>
                  <ArrowRight size={16} className="text-leaf-400 group-hover:translate-x-0.5 transition-transform" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right — Main content */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-4">
          {/* Lesson title + content */}
          <div className="bg-white rounded-2xl border border-leaf-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-leaf-100 flex items-center justify-between">
              <h2 className="font-display font-bold text-bark-900 flex items-center gap-2">
                <PenLine size={18} className="text-leaf-600" />
                Lesson Content
              </h2>
              {listening && (
                <span className="flex items-center gap-1.5 text-xs font-semibold text-rose-500">
                  <span className="flex gap-0.5">
                    {[0, 1, 2, 3].map((i) => (
                      <span
                        key={i}
                        className="w-1 bg-rose-500 rounded-full animate-wave"
                        style={{ height: '14px', animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </span>
                  Recording…
                </span>
              )}
            </div>

            <div className="p-5 space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-bark-600 uppercase tracking-wide mb-2">
                  Lesson Title
                </label>
                <input
                  type="text"
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  placeholder="e.g. Plants, Numbers, Our Body…"
                  className="w-full px-4 py-3 rounded-xl border border-leaf-200 focus:border-leaf-500 focus:ring-2 focus:ring-leaf-200 outline-none transition-all text-bark-900 font-medium"
                />
              </div>

              {/* Content textarea */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-bark-600 uppercase tracking-wide">
                    English Lesson Text
                  </label>
                  <button
                    onClick={handleVoiceInput}
                    className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl font-semibold text-sm transition-all ${
                      listening
                        ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30'
                        : 'bg-leaf-100 text-leaf-700 hover:bg-leaf-200'
                    }`}
                  >
                    {listening && (
                      <span className="absolute inset-0 rounded-xl bg-rose-400 animate-pulse-ring" />
                    )}
                    {listening ? <MicOff size={16} /> : <Mic size={16} />}
                    <span className="relative">{listening ? 'Stop' : 'Voice Input'}</span>
                  </button>
                </div>
                <textarea
                  value={lessonText}
                  onChange={(e) => setLessonText(e.target.value)}
                  placeholder="Type or paste the lesson here, or use the microphone to speak it…"
                  rows={6}
                  className="w-full px-4 py-3 rounded-xl border border-leaf-200 focus:border-leaf-500 focus:ring-2 focus:ring-leaf-200 outline-none transition-all text-bark-900 resize-y leading-relaxed"
                />
                {interimText && (
                  <div className="mt-2 flex items-start gap-2 text-sm text-leaf-700 bg-leaf-50 px-3 py-2 rounded-lg">
                    <Mic size={15} className="flex-shrink-0 mt-0.5 animate-pulse" />
                    <span className="italic">{interimText}…</span>
                  </div>
                )}
                {voiceError && (
                  <p className="mt-2 text-sm text-rose-600 bg-rose-50 px-3 py-2 rounded-lg">
                    {voiceError}
                  </p>
                )}
                <div className="mt-2 flex items-center justify-between text-xs text-bark-400">
                  <span>{lessonText.length} characters</span>
                  <span className="flex items-center gap-1">
                    <Mic size={11} />
                    Voice recognition: {langOpt.label}
                  </span>
                </div>
              </div>

              {/* Process button */}
              <button
                onClick={processLesson}
                disabled={!lessonText.trim() || processing}
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-gradient-to-r from-leaf-600 to-leaf-700 hover:from-leaf-700 hover:to-leaf-800 text-white font-bold text-base shadow-lg shadow-leaf-600/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:-translate-y-0.5 disabled:translate-y-0"
              >
                {processing ? (
                  <>
                    <Loader2 size={22} className="animate-spin" />
                    Processing with AI…
                  </>
                ) : (
                  <>
                    <Wand2 size={22} />
                    Process Lesson
                    <ArrowRight size={20} />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Processing skeleton */}
          {processing && <ProcessingSkeleton />}

          {/* Results */}
          {result && !processing && (
            <div className="space-y-4 animate-slide-up">
              {/* Results header / action bar */}
              <div className="bg-gradient-to-r from-leaf-600 to-leaf-700 rounded-2xl p-5 text-white shadow-lg shadow-leaf-600/20">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-white/15 backdrop-blur flex-shrink-0">
                      <Check size={26} className="text-white" />
                    </div>
                    <div>
                      <h2 className="font-display text-xl font-extrabold">{result.title}</h2>
                      <p className="text-sm text-leaf-100">
                        Class {result.classLevel} · {result.subject} · {langOpt.nativeLabel}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => onOpenStudentMode(result)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-leaf-700 font-bold text-sm shadow-md transition-all hover:-translate-y-0.5"
                    >
                      <PlayCircle size={18} />
                      Student Mode
                    </button>
                    <button
                      onClick={startQuiz}
                      disabled={quizLoading}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-900 font-bold text-sm shadow-md transition-all hover:-translate-y-0.5 disabled:opacity-60"
                    >
                      {quizLoading ? <Loader2 size={18} className="animate-spin" /> : <BrainCircuit size={18} />}
                      {quizLoading ? 'Generating…' : 'Generate Quiz'}
                    </button>
                    <button
                      onClick={reset}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm transition-all"
                    >
                      <RotateCcw size={18} />
                      New
                    </button>
                  </div>
                </div>
              </div>

              {/* Output cards grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ResultCard
                  number="1"
                  icon={<LangIcon size={18} />}
                  label="Original (English)"
                  text={result.originalText}
                  onCopy={() => copyToClipboard(result.originalText, 'original')}
                  copied={copied === 'original'}
                />
                <ResultCard
                  number="2"
                  icon={<Globe2 size={18} />}
                  label={`Translation · ${langOpt.nativeLabel}`}
                  text={result.translatedText}
                  isTamil={lang === 'ta'}
                  isDemo={!langOpt.supported}
                  onSpeak={() => handleSpeak('translated')}
                  speaking={speakingWhich === 'translated'}
                  onCopy={() => copyToClipboard(result.translatedText, 'translated')}
                  copied={copied === 'translated'}
                  accent
                />
                <ResultCard
                  number="3"
                  icon={<Smile size={18} />}
                  label={`Explanation · Class ${result.classLevel}`}
                  text={result.explanationEn}
                  onCopy={() => copyToClipboard(result.explanationEn, 'explEn')}
                  copied={copied === 'explEn'}
                />
                <ResultCard
                  number="4"
                  icon={<Smile size={18} />}
                  label={`Explanation · ${langOpt.nativeLabel}`}
                  text={result.explanationTranslated}
                  isTamil={lang === 'ta'}
                  isDemo={!langOpt.supported}
                  onSpeak={() => handleSpeak('explanation')}
                  speaking={speakingWhich === 'explanation'}
                  onCopy={() => copyToClipboard(result.explanationTranslated, 'explTa')}
                  copied={copied === 'explTa'}
                  accent
                />
              </div>
            </div>
          )}

          {/* Empty state */}
          {!result && !processing && (
            <div className="bg-white rounded-2xl border-2 border-dashed border-leaf-200 p-10 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-leaf-50 mb-4">
                <Wand2 size={32} className="text-leaf-400" />
              </div>
              <h3 className="font-display font-bold text-bark-700 text-lg">
                Ready to process your lesson
              </h3>
              <p className="text-bark-400 text-sm mt-1.5 max-w-sm mx-auto">
                Enter your lesson content above and click "Process Lesson" to see the AI
                translation, explanation, and quiz options appear here.
              </p>
              <button
                onClick={loadSample}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-800 font-semibold text-sm transition-colors"
              >
                <Sparkles size={16} />
                Try the sample lesson
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusChip({ icon: Icon, label, tamil }: { icon: typeof Hash; label: string; tamil?: boolean }) {
  return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-leaf-100 shadow-sm">
      <Icon size={14} className="text-leaf-600" />
      <span className={`text-sm font-bold text-bark-700 ${tamil ? 'tamil' : ''}`}>{label}</span>
    </div>
  );
}

function ProcessingSkeleton() {
  return (
    <div className="space-y-4 animate-fade-in">
      <div className="bg-white rounded-2xl border border-leaf-100 shadow-sm p-5">
        <div className="flex items-center gap-3 mb-4">
          <Loader2 size={20} className="animate-spin text-leaf-600" />
          <span className="font-semibold text-bark-700">AI is translating and explaining{isGeminiConfigured() ? ' with Gemini' : '…'}…</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-2.5">
              <div className="h-3 w-24 bg-leaf-100 rounded-full animate-pulse" />
              <div className="h-3 w-full bg-leaf-50 rounded-full animate-pulse" style={{ animationDelay: `${i * 100}ms` }} />
              <div className="h-3 w-4/5 bg-leaf-50 rounded-full animate-pulse" style={{ animationDelay: `${i * 100 + 50}ms` }} />
              <div className="h-3 w-2/3 bg-leaf-50 rounded-full animate-pulse" style={{ animationDelay: `${i * 100 + 100}ms` }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ResultCard({
  number,
  icon,
  label,
  text,
  isTamil,
  isDemo,
  onSpeak,
  speaking,
  onCopy,
  copied,
  accent,
}: {
  number: string;
  icon: React.ReactNode;
  label: string;
  text: string;
  isTamil?: boolean;
  isDemo?: boolean;
  onSpeak?: () => void;
  speaking?: boolean;
  onCopy?: () => void;
  copied?: boolean;
  accent?: boolean;
}) {
  return (
    <div
      className={`relative bg-white rounded-2xl border shadow-sm overflow-hidden transition-all hover:shadow-md ${
        accent ? 'border-leaf-200 ring-1 ring-leaf-100' : 'border-leaf-100'
      }`}
    >
      {accent && <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-leaf-400 to-leaf-600" />}
      <div className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-leaf-100 text-leaf-700 text-xs font-bold">
              {number}
            </span>
            <div className="flex items-center gap-1.5 text-bark-700 font-bold text-sm">
              {icon}
              {label}
            </div>
          </div>
          {isDemo && (
            <span className="text-[0.6rem] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-bold uppercase tracking-wide">
              Demo
            </span>
          )}
        </div>
        <p className={`text-bark-800 leading-relaxed text-sm sm:text-base ${isTamil ? 'tamil' : ''}`}>
          {text}
        </p>
        <div className="mt-3.5 flex items-center gap-2 pt-3 border-t border-leaf-50">
          {onSpeak && (
            <button
              onClick={onSpeak}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                speaking
                  ? 'bg-rose-100 text-rose-600'
                  : 'bg-leaf-100 text-leaf-700 hover:bg-leaf-200'
              }`}
            >
              {speaking ? (
                <>
                  <Square size={14} className="fill-current" />
                  Stop
                </>
              ) : (
                <>
                  <Volume2 size={14} />
                  Listen
                </>
              )}
            </button>
          )}
          {onCopy && (
            <button
              onClick={onCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-gray-50 text-bark-600 hover:bg-gray-100 transition-colors"
            >
              {copied ? (
                <>
                  <ClipboardCheck size={14} className="text-leaf-600" />
                  Copied
                </>
              ) : (
                <>
                  <Clipboard size={14} />
                  Copy
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function guessTitle(text: string): string {
  const first = text.trim().split(/[.]/)[0];
  const words = first.split(/\s+/).slice(0, 3);
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

