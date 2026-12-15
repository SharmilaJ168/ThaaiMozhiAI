import type { Subject, ClassLevel, LanguageCode } from './types';

export interface SampleLesson {
  title: string;
  classLevel: ClassLevel;
  subject: Subject;
  language: LanguageCode;
  text: string;
}

export const SAMPLE_LESSON: SampleLesson = {
  title: 'Plants',
  classLevel: 3,
  subject: 'Science',
  language: 'ta',
  text: 'Plants need sunlight, water and air to grow.',
};

export const SAMPLE_LESSONS: SampleLesson[] = [
  SAMPLE_LESSON,
  {
    title: 'Animals',
    classLevel: 2,
    subject: 'Science',
    language: 'ta',
    text: 'Animals need food, water and air to live. Some animals live on land and some live in water.',
  },
  {
    title: 'Numbers',
    classLevel: 1,
    subject: 'Mathematics',
    language: 'ta',
    text: 'Numbers help us count things. We can add numbers to find the total.',
  },
  {
    title: 'Our Body',
    classLevel: 4,
    subject: 'Science',
    language: 'ta',
    text: 'Our body has many parts. Eyes help us see, ears help us hear, and legs help us walk.',
  },
];
