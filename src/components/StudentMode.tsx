import { useState, useEffect } from 'react';
import type { ProcessedLesson, QuizQuestion, LanguageCode } from '../types';
import { getLanguage } from '../config';
import { generateQuizAsync } from '../lib/quiz';
import { speak, stopSpeaking } from '../lib/speech';
import { getTopicVisual } from '../lib/topicVisuals';
import { Quiz } from './Quiz';
import {
  ArrowLeft,
  Volume2,
  BrainCircuit,
  BookOpen,
  Languages,
  Smile,
  GraduationCap,
  Sparkles,
  Star,
  CheckCircle2,
  Loader2,
} from 'lucide-react';

interface StudentModeProps {
  lesson: ProcessedLesson;
  onBack: () => void;
}

type ReadingStep = 'original' | 'translated' | 'explanation';

export function StudentMode({ lesson, onBack }: StudentModeProps) {
  const [quiz, setQuiz] = useState<QuizQuestion[] | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [speakingWhich, setSpeakingWhich] = useState<ReadingStep | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Set<ReadingStep>>(new Set());
  const [activeStep, setActiveStep] = useState<ReadingStep>('original');

  const langOpt = getLanguage(lesson.language);
  const isTamil = lesson.language === 'ta';
  const visual = getTopicVisual(lesson);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  async function handleSpeak(which: ReadingStep) {
    if (speakingWhich) {
      stopSpeaking();
      setSpeakingWhich(null);
      return;
    }
    setSpeakingWhich(which);
    const textMap: Record<ReadingStep, string> = {
      original: lesson.originalText,
      translated: lesson.translatedText,
      explanation: isTamil ? lesson.explanationTranslated : lesson.explanationEn,
    };
    const langMap: Record<ReadingStep, LanguageCode> = {
      original: 'en' as LanguageCode,
      translated: lesson.language,
      explanation: lesson.language,
    };
    await speak(textMap[which], langMap[which]);
    setSpeakingWhich(null);
    setCompletedSteps((prev) => new Set(prev).add(which));
  }

  function markRead(step: ReadingStep) {
    setCompletedSteps((prev) => new Set(prev).add(step));
    const order: ReadingStep[] = ['original', 'translated', 'explanation'];
    const next = order[order.indexOf(step) + 1];
    if (next) setActiveStep(next);
  }

  const [quizLoading, setQuizLoading] = useState(false);

  async function startQuiz() {
    setQuizLoading(true);
    const { questions } = await generateQuizAsync(lesson.originalText, lesson.classLevel, lesson.language);
    setQuiz(questions);
    setQuizLoading(false);
    setShowQuiz(true);
  }

  if (showQuiz && quiz) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-amber-50 via-leaf-50 to-white animate-fade-in">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <button
            onClick={() => setShowQuiz(false)}
            className="inline-flex items-center gap-2 text-leaf-700 hover:text-leaf-800 font-bold mb-4"
          >
            <ArrowLeft size={20} />
            Back to Lesson
          </button>
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg mb-3 animate-bounce-in">
              <span className="text-3xl">🎯</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-bark-900">
              {isTamil ? 'விளையாடுவோம்!' : 'Quiz Time!'}
            </h2>
            <p className="text-bark-500 text-sm mt-1">{lesson.title}</p>
          </div>
          <Quiz
            questions={quiz}
            lang={lesson.language}
            onRetake={() => {
              setShowQuiz(false);
              setQuiz(null);
            }}
            onExit={() => setShowQuiz(false)}
          />
        </div>
      </div>
    );
  }

  const allRead = completedSteps.size >= 3;
  const order: ReadingStep[] = ['original', 'translated', 'explanation'];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-leaf-50 via-white to-leaf-50 animate-fade-in">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Back button */}
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-leaf-700 hover:text-leaf-800 font-bold mb-4"
        >
          <ArrowLeft size={20} />
          Back to Lessons
        </button>

        {/* Lesson hero card */}
        <div
          className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${visual.gradient} p-6 sm:p-8 text-white shadow-xl mb-6`}
        >
          {/* Decorative emojis */}
          <span className="absolute top-3 right-4 text-3xl opacity-30 animate-bounce" style={{ animationDuration: '3s' }}>
            {visual.emojiSet[0]}
          </span>
          <span className="absolute bottom-3 right-12 text-2xl opacity-20 animate-bounce" style={{ animationDuration: '4s', animationDelay: '1s' }}>
            {visual.emojiSet[1]}
          </span>
          <span className="absolute top-8 right-20 text-xl opacity-20 hidden sm:block animate-bounce" style={{ animationDuration: '3.5s', animationDelay: '0.5s' }}>
            {visual.emojiSet[2]}
          </span>

          <div className="relative">
            <div className="flex items-center gap-2 text-white/90 text-sm font-bold mb-3">
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur">
                <GraduationCap size={16} />
                Class {lesson.classLevel}
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur">
                {lesson.subject}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-4xl sm:text-5xl">{visual.emoji}</span>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold">{lesson.title}</h1>
            </div>
            <p className="mt-3 text-white/90 font-semibold">
              {isTamil ? 'தாய்மொழியில் கற்றுக்கொள்ளுங்கள்' : 'Learn in your mother tongue'} ·{' '}
              <span className="tamil">{langOpt.nativeLabel}</span>
            </p>
          </div>
        </div>

        {/* Progress tracker */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {order.map((step, i) => {
            const done = completedSteps.has(step);
            const active = activeStep === step;
            return (
              <div key={step} className="flex items-center">
                <button
                  onClick={() => setActiveStep(step)}
                  className={`flex items-center justify-center w-9 h-9 rounded-full font-bold text-sm transition-all ${
                    done
                      ? 'bg-leaf-500 text-white'
                      : active
                      ? 'bg-leaf-600 text-white ring-4 ring-leaf-200 scale-110'
                      : 'bg-leaf-100 text-leaf-500'
                  }`}
                >
                  {done ? <CheckCircle2 size={18} /> : i + 1}
                </button>
                {i < order.length - 1 && (
                  <div className={`w-6 sm:w-10 h-0.5 ${done ? 'bg-leaf-400' : 'bg-leaf-100'}`} />
                )}
              </div>
            );
          })}
        </div>

        {/* Reading cards */}
        <div className="space-y-4">
          {/* Step 1 — Original */}
          <ReadingCard
            stepNum={1}
            icon={<BookOpen size={22} />}
            emoji="📖"
            label="The Lesson"
            sublabel="English"
            text={lesson.originalText}
            isActive={activeStep === 'original'}
            isDone={completedSteps.has('original')}
            onSpeak={() => handleSpeak('original')}
            speaking={speakingWhich === 'original'}
            onMarkRead={() => markRead('original')}
          />

          {/* Step 2 — Translation */}
          <ReadingCard
            stepNum={2}
            icon={<Languages size={22} />}
            emoji="🌍"
            label="In Your Language"
            sublabel={langOpt.nativeLabel}
            text={lesson.translatedText}
            isTamil={isTamil}
            isDemo={!langOpt.supported}
            isActive={activeStep === 'translated'}
            isDone={completedSteps.has('translated')}
            onSpeak={() => handleSpeak('translated')}
            speaking={speakingWhich === 'translated'}
            onMarkRead={() => markRead('translated')}
          />

          {/* Step 3 — Explanation */}
          <ReadingCard
            stepNum={3}
            icon={<Smile size={22} />}
            emoji="💡"
            label="Easy to Understand"
            sublabel={`Class ${lesson.classLevel} · ${langOpt.nativeLabel}`}
            text={isTamil ? lesson.explanationTranslated : lesson.explanationEn}
            isTamil={isTamil}
            isDemo={!langOpt.supported}
            isActive={activeStep === 'explanation'}
            isDone={completedSteps.has('explanation')}
            onSpeak={() => handleSpeak('explanation')}
            speaking={speakingWhich === 'explanation'}
            onMarkRead={() => markRead('explanation')}
          />
        </div>

        {/* Quiz CTA */}
        <div className="mt-8">
          {!allRead ? (
            <div className="bg-amber-50 border-2 border-dashed border-amber-200 rounded-2xl p-5 text-center">
              <p className="text-amber-700 font-bold flex items-center justify-center gap-2">
                <Star size={18} className="fill-amber-400 text-amber-400" />
                {isTamil
                  ? 'மூன்று அட்டைகளையும் படித்து விளையாட்டை திறக்கவும்!'
                  : 'Read all three cards to unlock the quiz!'}
              </p>
              <div className="mt-2 flex justify-center gap-1.5">
                {order.map((s) => (
                  <span
                    key={s}
                    className={`text-lg ${completedSteps.has(s) ? 'opacity-100' : 'opacity-30 grayscale'}`}
                  >
                    {completedSteps.has(s) ? '⭐' : '☆'}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <button
              onClick={startQuiz}
              disabled={quizLoading}
              className="w-full inline-flex items-center justify-center gap-3 px-6 py-5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white font-display font-bold text-lg sm:text-xl shadow-xl shadow-amber-500/30 transition-all hover:-translate-y-0.5 animate-bounce-in disabled:opacity-70"
            >
              {quizLoading ? (
                <>
                  <Loader2 size={26} className="animate-spin" />
                  {isTamil ? 'உருவாக்குகிறது…' : 'Generating…'}
                </>
              ) : (
                <>
                  <span className="text-2xl">🎯</span>
                  {isTamil ? 'விளையாடுவோம்!' : 'Play the Quiz!'}
                  <BrainCircuit size={26} />
                </>
              )}
            </button>
          )}
        </div>

        {/* Encouragement footer */}
        <div className="mt-6 text-center">
          <p className="text-bark-400 text-sm flex items-center justify-center gap-1.5">
            <Sparkles size={14} className="text-leaf-400" />
            {isTamil ? 'நீங்கள் அருமை!' : 'You are doing great!'}
          </p>
        </div>
      </div>
    </div>
  );
}

function ReadingCard({
  stepNum,
  icon,
  emoji,
  label,
  sublabel,
  text,
  isTamil,
  isDemo,
  isActive,
  isDone,
  onSpeak,
  speaking,
  onMarkRead,
}: {
  stepNum: number;
  icon: React.ReactNode;
  emoji: string;
  label: string;
  sublabel: string;
  text: string;
  isTamil?: boolean;
  isDemo?: boolean;
  isActive: boolean;
  isDone: boolean;
  onSpeak: () => void;
  speaking: boolean;
  onMarkRead: () => void;
}) {
  return (
    <div
      className={`relative bg-white rounded-3xl p-5 sm:p-6 border-2 shadow-sm transition-all overflow-hidden ${
        isActive
          ? 'border-leaf-400 shadow-lg ring-2 ring-leaf-100'
          : isDone
          ? 'border-leaf-200'
          : 'border-leaf-100'
      }`}
    >
      {/* Step number badge */}
      <div className="flex items-start gap-3 mb-3">
        <div
          className={`flex items-center justify-center w-11 h-11 rounded-2xl flex-shrink-0 transition-all ${
            isDone
              ? 'bg-leaf-500 text-white'
              : isActive
              ? 'bg-leaf-100 text-leaf-700'
              : 'bg-gray-50 text-gray-400'
          }`}
        >
          {isDone ? <CheckCircle2 size={22} /> : <span className="text-lg font-bold">{stepNum}</span>}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xl">{emoji}</span>
            <h3 className="font-display font-extrabold text-bark-900 text-lg">{label}</h3>
            {isDone && (
              <span className="text-xs font-bold text-leaf-600 bg-leaf-50 px-2 py-0.5 rounded-full">
                Read ✓
              </span>
            )}
            {isDemo && (
              <span className="text-[0.6rem] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-bold uppercase">
                Demo
              </span>
            )}
          </div>
          <p className={`text-xs text-bark-400 font-semibold mt-0.5 ${isTamil ? 'tamil' : ''}`}>
            {sublabel}
          </p>
        </div>
      </div>

      {/* Content */}
      <div
        className={`rounded-2xl p-4 sm:p-5 ${
          isTamil
            ? 'bg-leaf-50/50 border border-leaf-100'
            : 'bg-amber-50/40 border border-amber-100'
        }`}
      >
        <p
          className={`text-bark-800 text-base sm:text-lg leading-relaxed ${isTamil ? 'tamil' : ''}`}
        >
          {text}
        </p>
      </div>

      {/* Actions */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          onClick={onSpeak}
          className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-sm transition-all ${
            speaking
              ? 'bg-rose-100 text-rose-600 shadow-md'
              : 'bg-sky-500 text-white hover:bg-sky-600 shadow-md shadow-sky-500/30'
          }`}
        >
          {speaking ? (
            <>
              <span className="flex gap-0.5">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="w-1 bg-rose-500 rounded-full animate-wave"
                    style={{ height: '16px', animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </span>
              Stop
            </>
          ) : (
            <>
              <Volume2 size={20} />
              Listen
            </>
          )}
        </button>

        {!isDone && (
          <button
            onClick={onMarkRead}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-sm bg-leaf-100 text-leaf-700 hover:bg-leaf-200 transition-all"
          >
            <CheckCircle2 size={20} />
            I Read It!
          </button>
        )}
      </div>
    </div>
  );
}
