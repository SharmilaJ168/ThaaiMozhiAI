export type LanguageCode = 'ta' | 'hi' | 'te' | 'ml' | 'kn' | 'bn';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  flag: string;
  bcp47: string;
  supported: boolean;
}

export type ClassLevel = 1 | 2 | 3 | 4 | 5;

export type Subject = 'Science' | 'Mathematics' | 'English' | 'Social Science';

export interface ProcessedLesson {
  id: string;
  title: string;
  classLevel: ClassLevel;
  subject: Subject;
  language: LanguageCode;
  originalText: string;
  translatedText: string;
  explanationEn: string;
  explanationTranslated: string;
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  questionEn: string;
  questionTranslated: string;
  optionsEn: string[];
  optionsTranslated: string[];
  correctIndex: number;
}

export type View = 'home' | 'teacher' | 'student';
