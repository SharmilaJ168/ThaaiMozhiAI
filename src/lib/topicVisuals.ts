import type { ProcessedLesson } from '../types';

export type Topic = 'plants' | 'animals' | 'water' | 'numbers' | 'body' | 'lesson';

export interface TopicVisual {
  emoji: string;
  emojiSet: string[];
  gradient: string;
  label: string;
}

export const TOPIC_VISUALS: Record<Topic, TopicVisual> = {
  plants: {
    emoji: '🌱',
    emojiSet: ['🌱', '☀️', '💧', '🌿', '🌸', '🌳'],
    gradient: 'from-leaf-400 to-leaf-600',
    label: 'Plants',
  },
  animals: {
    emoji: '🦁',
    emojiSet: ['🦁', '🐘', '🐦', '🐟', '🐰', '🦊'],
    gradient: 'from-amber-400 to-orange-500',
    label: 'Animals',
  },
  water: {
    emoji: '💧',
    emojiSet: ['💧', '🌊', '🚿', '🥤', '🌧️', '🐳'],
    gradient: 'from-sky-400 to-blue-500',
    label: 'Water',
  },
  numbers: {
    emoji: '🔢',
    emojiSet: ['🔢', '➕', '➖', '✖️', '🔟', '1️⃣'],
    gradient: 'from-purple-400 to-pink-500',
    label: 'Numbers',
  },
  body: {
    emoji: '👤',
    emojiSet: ['👤', '👀', '👂', '👃', '✋', '🦶'],
    gradient: 'from-rose-400 to-pink-500',
    label: 'Our Body',
  },
  lesson: {
    emoji: '📚',
    emojiSet: ['📚', '✏️', '🎒', '🌟', '💡', '🧠'],
    gradient: 'from-leaf-400 to-leaf-600',
    label: 'Lesson',
  },
};

export function detectTopic(text: string): Topic {
  const lower = text.toLowerCase();
  if (lower.includes('plant')) return 'plants';
  if (lower.includes('animal')) return 'animals';
  if (lower.includes('water')) return 'water';
  if (lower.includes('number') || lower.includes('add') || lower.includes('subtract') || lower.includes('math'))
    return 'numbers';
  if (lower.includes('body') || lower.includes('eye') || lower.includes('ear') || lower.includes('leg'))
    return 'body';
  return 'lesson';
}

export function getTopicVisual(lesson: ProcessedLesson): TopicVisual {
  return TOPIC_VISUALS[detectTopic(lesson.originalText)] ?? TOPIC_VISUALS.lesson;
}
