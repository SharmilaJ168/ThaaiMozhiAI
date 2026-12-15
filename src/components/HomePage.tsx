import type { View } from '../types';
import { Logo } from './Logo';
import {
  Languages,
  Smile,
  Mic,
  BrainCircuit,
  ArrowRight,
  BookHeart,
  Globe2,
  ShieldCheck,
} from 'lucide-react';

interface HomePageProps {
  onNavigate: (view: View) => void;
}

const FEATURES = [
  {
    icon: Languages,
    title: 'AI Translation',
    desc: 'Translate English lessons into Tamil and other Indian languages instantly.',
    color: 'from-leaf-500 to-leaf-700',
  },
  {
    icon: Smile,
    title: 'Child-Friendly Explanation',
    desc: 'Get simple explanations matched to the class level of your students.',
    color: 'from-amber-500 to-orange-600',
  },
  {
    icon: Mic,
    title: 'Voice Learning',
    desc: 'Speak the lesson or listen to translated content with natural voice output.',
    color: 'from-sky-500 to-blue-600',
  },
  {
    icon: BrainCircuit,
    title: 'AI Quiz',
    desc: 'Auto-generate multiple-choice quizzes to test understanding in the mother tongue.',
    color: 'from-rose-500 to-pink-600',
  },
];

const STATS = [
  { value: '6', label: 'Indian Languages' },
  { value: '5', label: 'Class Levels' },
  { value: '4', label: 'Subjects' },
];

export function HomePage({ onNavigate }: HomePageProps) {
  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-leaf-100 via-leaf-50 to-white" />
        <div className="absolute top-10 right-10 w-72 h-72 bg-leaf-300/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-10 w-96 h-96 bg-amber-200/20 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-24 sm:pb-28">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-bark-900 leading-tight animate-slide-up">
              ThaaiMozhi <span className="text-leaf-600">AI</span>
            </h1>
            <p className="mt-4 text-lg sm:text-xl text-leaf-700 font-semibold animate-slide-up">
              AI-Powered Vernacular Learning Assistant
            </p>
            <p className="mt-5 text-base sm:text-lg text-bark-700 leading-relaxed max-w-2xl mx-auto animate-slide-up">
              Helping primary-school teachers teach concepts in the student's mother tongue.
              Translate lessons, generate child-friendly explanations, and create quizzes — all
              powered by AI, built for inclusive classrooms.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 animate-slide-up">
              <button
                onClick={() => onNavigate('teacher')}
                className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-leaf-600 hover:bg-leaf-700 text-white font-bold text-base shadow-lg shadow-leaf-600/30 transition-all hover:shadow-xl hover:shadow-leaf-600/40 hover:-translate-y-0.5"
              >
                Get Started
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => onNavigate('student')}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-white hover:bg-leaf-50 text-leaf-700 font-bold text-base border-2 border-leaf-200 transition-all hover:-translate-y-0.5"
              >
                Student Mode
              </button>
            </div>

            {/* Stats */}
            <div className="mt-12 flex items-center justify-center gap-8 sm:gap-16">
              {STATS.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="font-display text-3xl sm:text-4xl font-extrabold text-leaf-600">
                    {stat.value}
                  </div>
                  <div className="text-xs sm:text-sm text-bark-600 font-medium mt-1">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-bark-900">
            Everything a classroom needs
          </h2>
          <p className="mt-3 text-bark-600 max-w-xl mx-auto">
            Four powerful tools that make mother-tongue learning simple and joyful.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group bg-white rounded-3xl p-6 border border-leaf-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all animate-slide-up"
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                <div
                  className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} shadow-lg mb-4`}
                >
                  <Icon className="text-white" size={26} strokeWidth={2.2} />
                </div>
                <h3 className="font-display text-lg font-bold text-bark-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-bark-600 leading-relaxed">{feature.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white border-y border-leaf-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-bark-900">
              How it works
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: BookHeart,
                title: 'Teacher enters lesson',
                desc: 'Select class, subject and mother tongue, then type or speak the lesson content.',
              },
              {
                step: '02',
                icon: Globe2,
                title: 'AI translates & explains',
                desc: 'The lesson is translated into the chosen language with a simple, class-appropriate explanation.',
              },
              {
                step: '03',
                icon: ShieldCheck,
                title: 'Students learn & quiz',
                desc: 'Students read, listen, and take an auto-generated quiz in their mother tongue.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="relative text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-leaf-100 text-leaf-700 mb-4">
                    <Icon size={28} />
                  </div>
                  <div className="font-display text-sm font-bold text-leaf-500 mb-1">
                    STEP {item.step}
                  </div>
                  <h3 className="font-display text-xl font-bold text-bark-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-bark-600 text-sm leading-relaxed max-w-xs mx-auto">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-leaf-600 to-leaf-800 p-8 sm:p-12 text-center">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <Logo size="md" showText={false} />
            <h2 className="mt-4 font-display text-2xl sm:text-3xl font-extrabold text-white">
              Ready to bring mother-tongue learning to your classroom?
            </h2>
            <p className="mt-3 text-leaf-100 max-w-xl mx-auto">
              Try the complete workflow with our sample lesson on Plants.
            </p>
            <button
              onClick={() => onNavigate('teacher')}
              className="mt-6 inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-white text-leaf-700 font-bold text-base shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl"
            >
              Start Teaching
              <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
