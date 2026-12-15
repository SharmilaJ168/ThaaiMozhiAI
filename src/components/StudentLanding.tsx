import type { View, ProcessedLesson } from '../types';
import { translateText, generateExplanation } from '../lib/translate';
import { SAMPLE_LESSONS } from '../sampleLesson';
import { detectTopic, TOPIC_VISUALS } from '../lib/topicVisuals';
import {
  PlayCircle,
  Volume2,
  Sparkles,
  HelpCircle,
  BookOpen,
  ArrowRight,
  GraduationCap,
} from 'lucide-react';

interface StudentLandingProps {
  onNavigate: (view: View) => void;
  onOpenDemo: (lesson: ProcessedLesson) => void;
}

function buildLesson(
  title: string,
  classLevel: 1 | 2 | 3 | 4 | 5,
  subject: 'Science' | 'Mathematics' | 'English' | 'Social Science',
  text: string
): ProcessedLesson {
  const translated = translateText(text, 'ta');
  const explanation = generateExplanation(text, classLevel, 'ta');
  return {
    id: crypto.randomUUID(),
    title,
    classLevel,
    subject,
    language: 'ta',
    originalText: text,
    translatedText: translated,
    explanationEn: explanation.en,
    explanationTranslated: explanation.translated,
    createdAt: new Date().toISOString(),
  };
}

export function StudentLanding({ onNavigate, onOpenDemo }: StudentLandingProps) {
  function openSample(s: typeof SAMPLE_LESSONS[number]) {
    onOpenDemo(buildLesson(s.title, s.classLevel, s.subject, s.text));
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] animate-fade-in">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-b from-leaf-100 via-leaf-50 to-white">
        {/* Floating decorations */}
        <FloatingEmoji emoji="🌱" className="top-8 left-6 text-3xl sm:text-4xl" delay={0} />
        <FloatingEmoji emoji="☀️" className="top-12 right-10 text-2xl sm:text-3xl" delay={0.5} />
        <FloatingEmoji emoji="💧" className="bottom-20 left-12 text-2xl sm:text-3xl" delay={1} />
        <FloatingEmoji emoji="🌿" className="bottom-12 right-16 text-3xl sm:text-4xl" delay={1.5} />
        <FloatingEmoji emoji="🦋" className="top-24 right-1/3 text-2xl" delay={2} />

        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 pt-12 pb-16 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-leaf-400 to-leaf-600 shadow-xl shadow-leaf-500/30 mb-5 animate-bounce-in">
            <span className="text-4xl">📚</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-bark-900">
            Let&apos;s Learn Together!
          </h1>
          <p className="mt-3 text-lg text-leaf-700 font-semibold tamil">கற்க வாருங்கள்!</p>
          <p className="mt-2 text-bark-600 max-w-md mx-auto">
            Read fun lessons in your own language, listen with voice, and play quizzes to become a
            star learner! ⭐
          </p>

          {/* Quick features */}
          <div className="mt-8 grid grid-cols-3 gap-3 max-w-lg mx-auto">
            <FeatureBubble icon={<BookOpen size={22} />} label="Read" color="bg-leaf-100 text-leaf-700" />
            <FeatureBubble icon={<Volume2 size={22} />} label="Listen" color="bg-sky-100 text-sky-700" />
            <FeatureBubble icon={<HelpCircle size={22} />} label="Play Quiz" color="bg-amber-100 text-amber-700" />
          </div>
        </div>
      </div>

      {/* Lesson cards */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center gap-2 mb-6">
          <Sparkles size={22} className="text-amber-500" />
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-bark-900">
            Pick a Lesson to Start
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SAMPLE_LESSONS.map((s, i) => {
            const topic = detectTopic(s.text);
            const visual = TOPIC_VISUALS[topic];
            return (
              <button
                key={i}
                onClick={() => openSample(s)}
                className="group relative overflow-hidden bg-white rounded-3xl p-5 border-2 border-leaf-100 shadow-sm hover:shadow-xl hover:border-leaf-300 transition-all hover:-translate-y-1 text-left animate-slide-up"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                {/* Topic emoji header */}
                <div
                  className={`flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br ${visual.gradient} shadow-md mb-4 group-hover:scale-110 transition-transform`}
                >
                  <span className="text-2xl">{visual.emoji}</span>
                </div>
                <h3 className="font-display font-extrabold text-bark-900 text-lg">{s.title}</h3>
                <p className="text-sm text-bark-500 mt-1">
                  Class {s.classLevel} · {s.subject}
                </p>
                <div className="mt-3 flex items-center gap-1.5 text-leaf-600 font-bold text-sm">
                  <PlayCircle size={16} />
                  Start Learning
                  <ArrowRight
                    size={14}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </div>
                {/* Decorative corner emoji */}
                <span className="absolute bottom-2 right-3 text-xl opacity-20 group-hover:opacity-40 group-hover:scale-125 transition-all">
                  {visual.emojiSet[2]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Teacher link */}
        <div className="mt-10 flex items-center justify-center gap-2 text-sm text-bark-500">
          <GraduationCap size={18} className="text-leaf-500" />
          Are you a teacher?
          <button
            onClick={() => onNavigate('teacher')}
            className="text-leaf-600 font-bold hover:underline"
          >
            Go to Teacher Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

function FloatingEmoji({
  emoji,
  className,
  delay,
}: {
  emoji: string;
  className: string;
  delay: number;
}) {
  return (
    <span
      className={`absolute hidden sm:block animate-bounce select-none ${className}`}
      style={{ animationDelay: `${delay}s`, animationDuration: '3s' }}
    >
      {emoji}
    </span>
  );
}

function FeatureBubble({
  icon,
  label,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  color: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className={`flex items-center justify-center w-14 h-14 rounded-2xl ${color} shadow-sm`}
      >
        {icon}
      </div>
      <span className="text-xs font-bold text-bark-600">{label}</span>
    </div>
  );
}
