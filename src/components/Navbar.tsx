import { Logo } from './Logo';
import type { View } from '../types';
import { Home, GraduationCap, Users } from 'lucide-react';

interface NavbarProps {
  view: View;
  onNavigate: (view: View) => void;
}

export function Navbar({ view, onNavigate }: NavbarProps) {
  const links: { id: View; label: string; icon: typeof Home }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'teacher', label: 'Teacher', icon: GraduationCap },
    { id: 'student', label: 'Student', icon: Users },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-leaf-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <button onClick={() => onNavigate('home')} className="flex-shrink-0">
            <Logo size="sm" />
          </button>
          <nav className="flex items-center gap-1">
            {links.map((link) => {
              const Icon = link.icon;
              const active = view === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => onNavigate(link.id)}
                  className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl font-semibold text-sm transition-all ${
                    active
                      ? 'bg-leaf-600 text-white shadow-md shadow-leaf-600/30'
                      : 'text-bark-700 hover:bg-leaf-100'
                  }`}
                >
                  <Icon size={18} />
                  <span className="hidden sm:inline">{link.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
