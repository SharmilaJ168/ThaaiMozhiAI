import type { LanguageOption, LanguageCode, Subject, ClassLevel } from './types';

export const LANGUAGES: LanguageOption[] = [
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்', flag: '🇮🇳', bcp47: 'ta-IN', supported: true },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', flag: '🇮🇳', bcp47: 'hi-IN', supported: false },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', flag: '🇮🇳', bcp47: 'te-IN', supported: false },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം', flag: '🇮🇳', bcp47: 'ml-IN', supported: false },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', flag: '🇮🇳', bcp47: 'kn-IN', supported: false },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা', flag: '🇮🇳', bcp47: 'bn-IN', supported: false },
];

export const CLASSES: ClassLevel[] = [1, 2, 3, 4, 5];

export const SUBJECTS: Subject[] = ['Science', 'Mathematics', 'English', 'Social Science'];

export const SUBJECT_META: Record<Subject, { icon: string; color: string }> = {
  Science: { icon: 'FlaskConical', color: 'emerald' },
  Mathematics: { icon: 'Calculator', color: 'blue' },
  English: { icon: 'BookOpen', color: 'amber' },
  'Social Science': { icon: 'Globe2', color: 'rose' },
};

export function getLanguage(code: LanguageCode): LanguageOption {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}
