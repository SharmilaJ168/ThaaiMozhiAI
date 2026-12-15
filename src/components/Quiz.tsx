import { useState } from 'react';
import type { QuizQuestion, LanguageCode } from '../types';
import { getLanguage } from '../config';
import { speak } from '../lib/speech';
import {
  CheckCircle2,
  XCircle,
  Trophy,
  RotateCcw,
  Volume2,
  ArrowRight,
  PartyPopper,
  Heart,
  Star,
} from 'lucide-react';

interface QuizProps {
  questions: QuizQuestion[];
  lang: LanguageCode;
  onRetake: () => void;
  onExit: () => void;
}

const OPTION_COLORS = [
  'from-leaf-400 to-leaf-600',
  'from-sky-400 to-blue-600',
  'from-amber-400 to-orange-500',
  'from-rose-400 to-pink-600',
];

const OPTION_EMOJIS = ['🟢', '🔵', '🟡', '🔴'];

export function Quiz({ questions, lang, onRetake, onExit }: QuizProps) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(
    new Array(questions.length).fill(null)
  );
  const [submitted, setSubmitted] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  const langOpt = getLanguage(lang);
  const isTamil = lang === 'ta';
  const q = questions[current];
  const allAnswered = answers.every((a) => a !== null);
  const score = answers.reduce<number>(
    (acc, a, i) => (a === questions[i].correctIndex ? acc + 1 : acc),
    0
  );

  function selectAnswer(idx: number) {
    if (submitted) return;
    const next = [...answers];
    next[current] = idx;
    setAnswers(next);
    setShowFeedback(true);
    setTimeout(() => setShowFeedback(false), 1200);
  }

  async function listenQuestion() {
    setSpeakingIdx(current);
    const text = isTamil
      ? `${q.questionTranslated} ${q.optionsTranslated.join(', ')}`
      : `${q.questionEn} ${q.optionsEn.join(', ')}`;
    await speak(text, lang);
    setSpeakingIdx(null);
  }

  if (submitted) {
    const pct = Math.round((score / questions.length) * 100);
    const praise =
      pct === 100
        ? isTamil
          ? 'அருமெய்! எல்லா பதில்களும் சரி!'
          : 'Perfect! You got every answer right!'
        : pct >= 60
        ? isTamil
          ? 'மிக நன்று! நீங்கள் அருமை!'
          : 'Great job! You did so well!'
        : isTamil
        ? 'கவலைப்படாதே! மீண்டும் முயற்சி செய்!'
        : "Don't worry! Try again, you can do it!";
    const stars = pct === 100 ? 3 : pct >= 60 ? 2 : 1;

    return (
      <div className="animate-bounce-in">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-leaf-100 shadow-xl text-center max-w-md mx-auto relative overflow-hidden">
          {/* Confetti emojis */}
          <div className="absolute top-2 left-3 text-2xl animate-bounce" style={{ animationDuration: '2s' }}>🎉</div>
          <div className="absolute top-3 right-4 text-xl animate-bounce" style={{ animationDuration: '2.5s', animationDelay: '0.3s' }}>⭐</div>
          <div className="absolute bottom-16 left-2 text-xl animate-bounce" style={{ animationDuration: '3s', animationDelay: '0.5s' }}>🌟</div>

          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg mb-4">
            <Trophy className="text-white" size={40} />
          </div>

          {/* Stars */}
          <div className="flex items-center justify-center gap-1 mb-3">
            {[0, 1, 2].map((i) => (
              <Star
                key={i}
                size={28}
                className={`${
                  i < stars ? 'fill-amber-400 text-amber-400 animate-bounce-in' : 'text-gray-200'
                }`}
                style={{ animationDelay: `${i * 150}ms` }}
              />
            ))}
          </div>

          <h3 className="font-display text-2xl font-extrabold text-bark-900">
            {isTamil ? 'உங்கள் மதிப்பெண்' : 'Your Score'}
          </h3>
          <div className="my-3 font-display text-5xl font-extrabold text-leaf-600">
            {score}
            <span className="text-2xl text-bark-400">/{questions.length}</span>
          </div>
          <p className="text-bark-600 font-semibold mb-5 flex items-center justify-center gap-1.5">
            <PartyPopper size={18} className="text-amber-500" />
            {praise}
          </p>

          {/* Review */}
          <div className="text-left space-y-2.5 mb-5 max-h-52 overflow-y-auto scrollbar-thin">
            {questions.map((qq, i) => {
              const correct = answers[i] === qq.correctIndex;
              return (
                <div
                  key={qq.id}
                  className={`p-3 rounded-2xl border-2 text-sm flex items-start gap-2 ${
                    correct
                      ? 'bg-leaf-50 border-leaf-200'
                      : 'bg-rose-50 border-rose-200'
                  }`}
                >
                  {correct ? (
                    <CheckCircle2 size={20} className="text-leaf-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <XCircle size={20} className="text-rose-500 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <span className={`font-semibold ${isTamil ? 'tamil' : ''}`}>
                      {isTamil ? qq.questionTranslated : qq.questionEn}
                    </span>
                    {!correct && (
                      <p className={`mt-1 text-xs text-leaf-700 ${isTamil ? 'tamil' : ''}`}>
                        {isTamil
                          ? `✓ ${qq.optionsTranslated[qq.correctIndex]}`
                          : `✓ ${qq.optionsEn[qq.correctIndex]}`}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex gap-3">
            <button
              onClick={onRetake}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-leaf-600 hover:bg-leaf-700 text-white font-bold transition-colors shadow-md shadow-leaf-600/30"
            >
              <RotateCcw size={20} />
              {isTamil ? 'மீண்டும்' : 'Play Again'}
            </button>
            <button
              onClick={onExit}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-leaf-100 hover:bg-leaf-200 text-leaf-700 font-bold transition-colors"
            >
              <Heart size={20} className="text-rose-400 fill-rose-400" />
              {isTamil ? 'முடி' : 'Done'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const selected = answers[current];
  const isCorrect = selected === q.correctIndex;

  return (
    <div className="animate-fade-in">
      <div className="bg-white rounded-3xl p-5 sm:p-8 border-2 border-leaf-100 shadow-xl max-w-2xl mx-auto">
        {/* Progress with stars */}
        <div className="flex items-center justify-between mb-4">
          <span className="font-display text-base font-extrabold text-bark-700">
            {isTamil ? 'கேள்வி' : 'Question'} {current + 1}
            <span className="text-bark-400"> / {questions.length}</span>
          </span>
          <div className="flex items-center gap-1">
            {questions.map((_, i) => (
              <span
                key={i}
                className={`text-sm ${i === current ? 'scale-125' : ''} transition-transform`}
              >
                {answers[i] !== null
                  ? answers[i] === questions[i].correctIndex
                    ? '⭐'
                    : '💫'
                  : i === current
                  ? '🔵'
                  : '⚪'}
              </span>
            ))}
          </div>
        </div>
        <div className="h-3 bg-leaf-100 rounded-full mb-6 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-leaf-400 to-leaf-600 rounded-full transition-all duration-300"
            style={{ width: `${((current + 1) / questions.length) * 100}%` }}
          />
        </div>

        {/* Question */}
        <div className="bg-leaf-50 rounded-2xl p-4 sm:p-5 mb-4 border border-leaf-100">
          <h3
            className={`font-display text-lg sm:text-xl font-bold text-bark-900 ${isTamil ? 'tamil' : ''}`}
          >
            {isTamil ? q.questionTranslated : q.questionEn}
          </h3>
        </div>
        <button
          onClick={listenQuestion}
          className="mb-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-100 text-sky-700 font-bold text-sm hover:bg-sky-200 transition-colors"
        >
          <Volume2 size={18} className={speakingIdx === current ? 'animate-pulse' : ''} />
          {isTamil ? 'கேட்க' : 'Listen to Question'}
        </button>

        {/* Options */}
        <div className="space-y-3">
          {(isTamil ? q.optionsTranslated : q.optionsEn).map((opt, idx) => {
            const isSelected = selected === idx;
            const colorIdx = idx % OPTION_COLORS.length;
            return (
              <button
                key={idx}
                onClick={() => selectAnswer(idx)}
                className={`w-full text-left p-4 rounded-2xl border-2 font-semibold transition-all flex items-center gap-3 ${
                  isSelected
                    ? 'border-leaf-500 bg-leaf-50 scale-[1.02] shadow-md'
                    : 'border-leaf-100 hover:border-leaf-300 hover:bg-leaf-50/50 bg-white'
                } ${isTamil ? 'tamil' : ''}`}
              >
                <span
                  className={`flex items-center justify-center w-10 h-10 rounded-xl text-lg font-bold flex-shrink-0 transition-all ${
                    isSelected
                      ? `bg-gradient-to-br ${OPTION_COLORS[colorIdx]} text-white shadow-md`
                      : 'bg-leaf-100 text-leaf-600'
                  }`}
                >
                  {OPTION_EMOJIS[colorIdx]}
                </span>
                <span className="text-base sm:text-lg">{opt}</span>
                {isSelected && <CheckCircle2 size={22} className="text-leaf-500 ml-auto" />}
              </button>
            );
          })}
        </div>

        {/* Instant feedback */}
        {showFeedback && selected !== null && (
          <div
            className={`mt-4 p-3 rounded-2xl text-center font-bold text-sm animate-bounce-in flex items-center justify-center gap-2 ${
              isCorrect
                ? 'bg-leaf-100 text-leaf-700'
                : 'bg-amber-50 text-amber-700'
            }`}
          >
            {isCorrect ? (
              <>
                <span className="text-xl">🎉</span>
                {isTamil ? 'சரி! அருமை!' : 'Correct! Awesome!'}
              </>
            ) : (
              <>
                <span className="text-xl">🤔</span>
                {isTamil ? 'மீண்டும் யோசிக்கவும்!' : 'Good try! Think again!'}
              </>
            )}
          </div>
        )}

        {/* Nav */}
        <div className="flex items-center justify-between mt-6">
          <button
            onClick={() => setCurrent((c) => Math.max(0, c - 1))}
            disabled={current === 0}
            className="px-4 py-3 rounded-2xl font-bold text-bark-600 disabled:opacity-30 hover:bg-leaf-50 transition-colors"
          >
            {isTamil ? '← பின்' : '← Back'}
          </button>
          {current < questions.length - 1 ? (
            <button
              onClick={() => {
                setCurrent((c) => c + 1);
                setShowFeedback(false);
              }}
              disabled={selected === null}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-leaf-600 hover:bg-leaf-700 text-white font-bold disabled:opacity-40 transition-all shadow-md shadow-leaf-600/30"
            >
              {isTamil ? 'அடுத்தது' : 'Next'}
              <ArrowRight size={20} />
            </button>
          ) : (
            <button
              onClick={() => setSubmitted(true)}
              disabled={!allAnswered}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white font-bold disabled:opacity-40 transition-all shadow-md shadow-amber-500/30"
            >
              <Trophy size={20} />
              {isTamil ? 'முடி' : 'See Results!'}
            </button>
          )}
        </div>
        <p className="mt-4 text-center text-xs text-bark-400">
          {langOpt.nativeLabel} {langOpt.supported ? '' : '· Demo mode'}
        </p>
      </div>
    </div>
  );
}
