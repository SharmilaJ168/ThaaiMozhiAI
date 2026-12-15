import { useState } from 'react';
import type { View, ProcessedLesson } from './types';
import { Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { TeacherDashboard } from './components/TeacherDashboard';
import { StudentLanding } from './components/StudentLanding';
import { StudentMode } from './components/StudentMode';

export default function App() {
  const [view, setView] = useState<View>('home');
  const [activeLesson, setActiveLesson] = useState<ProcessedLesson | null>(null);

  function navigate(v: View) {
    setView(v);
  }

  function openStudentMode(lesson: ProcessedLesson) {
    setActiveLesson(lesson);
    setView('student');
  }

  return (
    <div className="min-h-screen bg-leaf-50 flex flex-col">
      <Navbar view={view} onNavigate={navigate} />
      <main className="flex-1">
        {view === 'home' && <HomePage onNavigate={navigate} />}
        {view === 'teacher' && <TeacherDashboard onOpenStudentMode={openStudentMode} />}
        {view === 'student' &&
          (activeLesson ? (
            <StudentMode lesson={activeLesson} onBack={() => setActiveLesson(null)} />
          ) : (
            <StudentLanding onNavigate={navigate} onOpenDemo={openStudentMode} />
          ))}
      </main>

      <footer className="border-t border-leaf-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-sm text-bark-500">
          <p className="font-semibold text-bark-700">ThaaiMozhi AI</p>
          <p className="mt-1">
            AI-Powered Vernacular Learning Assistant
          </p>
        </div>
      </footer>
    </div>
  );
}
