import type { QuizQuestion, ClassLevel, LanguageCode } from '../types';
import { isGeminiConfigured, geminiQuiz } from './gemini';

interface QuizTemplate {
  topic: string;
  questions: Omit<QuizQuestion, 'id'>[];
}

const QUIZZES: Record<string, QuizTemplate> = {
  plants: {
    topic: 'Plants',
    questions: [
      {
        questionEn: 'What do plants need to grow?',
        questionTranslated: 'தாவரங்கள் வளர எது தேவை?',
        optionsEn: ['Sunlight, water and air', 'Only soil', 'Only fire', 'Only wind'],
        optionsTranslated: ['சூரிய ஒளி, நீர் மற்றும் காற்று', 'மட்டும் மண்', 'மட்டும் நெருப்பு', 'மட்டும் காற்று'],
        correctIndex: 0,
      },
      {
        questionEn: 'Which part of the plant takes water from the soil?',
        questionTranslated: 'தாவரத்தின் எந்த பகுதி மண்ணிலிருந்து நீரை எடுக்கிறது?',
        optionsEn: ['Leaves', 'Roots', 'Flowers', 'Fruits'],
        optionsTranslated: ['இலைகள்', 'வேர்கள்', 'மலர்கள்', 'பழங்கள்'],
        correctIndex: 1,
      },
      {
        questionEn: 'How do plants make their food?',
        questionTranslated: 'தாவரங்கள் தங்கள் உணவை எப்படி தயாரிக்கின்றன?',
        optionsEn: ['By eating other animals', 'Using sunlight, water and air', 'By buying from shop', 'They do not make food'],
        optionsTranslated: ['மற்ற விலங்குகளை சாப்பிட்டு', 'சூரிய ஒளி, நீர் மற்றும் காற்று பயன்படுத்தி', 'கடையிலிருந்து வாங்கி', 'அவை உணவு தயாரிப்பதில்லை'],
        correctIndex: 1,
      },
      {
        questionEn: 'Plants are ______ things.',
        questionTranslated: 'தாவரங்கள் ______ உயிரினங்கள்.',
        optionsEn: ['non-living', 'living', 'dead', 'cold'],
        optionsTranslated: ['உயிரற்ற', 'உயிருள்ள', 'இறந்த', 'குளிர்ந்த'],
        correctIndex: 1,
      },
      {
        questionEn: 'Which part of the plant makes food using sunlight?',
        questionTranslated: 'தாவரத்தின் எந்த பகுதி சூரிய ஒளி கொண்டு உணவு தயாரிக்கிறது?',
        optionsEn: ['Roots', 'Stem', 'Leaves', 'Seeds'],
        optionsTranslated: ['வேர்கள்', 'தண்டு', 'இலைகள்', 'விதைகள்'],
        correctIndex: 2,
      },
    ],
  },
  animals: {
    topic: 'Animals',
    questions: [
      {
        questionEn: 'Where do fish live?',
        questionTranslated: 'மீன்கள் எங்கு வாழ்கின்றன?',
        optionsEn: ['In the sky', 'In water', 'Under the ground', 'In trees only'],
        optionsTranslated: ['வானத்தில்', 'நீரில்', 'நிலத்தடியில்', 'மரங்களில் மட்டும்'],
        correctIndex: 1,
      },
      {
        questionEn: 'What do animals need to live?',
        questionTranslated: 'விலங்குகள் வாழ எது தேவை?',
        optionsEn: ['Food, water and air', 'Only sunlight', 'Only soil', 'Nothing'],
        optionsTranslated: ['உணவு, நீர் மற்றும் காற்று', 'மட்டும் சூரிய ஒளி', 'மட்டும் மண்', 'எதுவும் இல்லை'],
        correctIndex: 0,
      },
      {
        questionEn: 'Which animal can fly?',
        questionTranslated: 'எந்த விலங்கு பறக்க முடியும்?',
        optionsEn: ['Cow', 'Bird', 'Fish', 'Snake'],
        optionsTranslated: ['மாடு', 'பறவை', 'மீன்', 'பாம்பு'],
        correctIndex: 1,
      },
    ],
  },
  water: {
    topic: 'Water',
    questions: [
      {
        questionEn: 'Why do we drink water?',
        questionTranslated: 'நாம் ஏன் நீர் குடிக்கிறோம்?',
        optionsEn: ['To stay healthy', 'To get cold', 'For fun only', 'We should not drink water'],
        optionsTranslated: ['ஆரோக்கியமாக இருக்க', 'குளிர்ச்சி பெற', 'வேடிக்கைக்கு மட்டும்', 'நீர் குடிக்கக் கூடாது'],
        correctIndex: 0,
      },
      {
        questionEn: 'Who also needs water to live?',
        questionTranslated: 'வாழ யாருக்கும் நீர் தேவை?',
        optionsEn: ['Only humans', 'Plants and animals', 'Only cars', 'Nobody'],
        optionsTranslated: ['மட்டும் மனிதர்களுக்கு', 'தாவரங்களுக்கும் விலங்குகளுக்கும்', 'மட்டும் கார்களுக்கு', 'யாருக்கும் இல்லை'],
        correctIndex: 1,
      },
    ],
  },
  numbers: {
    topic: 'Numbers',
    questions: [
      {
        questionEn: 'What is 2 + 3?',
        questionTranslated: '2 + 3 என்ன?',
        optionsEn: ['4', '5', '6', '3'],
        optionsTranslated: ['4', '5', '6', '3'],
        correctIndex: 1,
      },
      {
        questionEn: 'What is 7 - 2?',
        questionTranslated: '7 - 2 என்ன?',
        optionsEn: ['6', '4', '5', '9'],
        optionsTranslated: ['6', '4', '5', '9'],
        correctIndex: 2,
      },
      {
        questionEn: 'Numbers help us to ______.',
        questionTranslated: 'எண்கள் நமக்கு ______ உதவுகின்றன.',
        optionsEn: ['count things', 'fly', 'sleep', 'cook food'],
        optionsTranslated: ['பொருட்களை எண்ண', 'பறக்க', 'தூங்க', 'உணவு சமைக்க'],
        correctIndex: 0,
      },
    ],
  },
  body: {
    topic: 'Body',
    questions: [
      {
        questionEn: 'Which part helps us see?',
        questionTranslated: 'எந்த பகுதி நமக்கு பார்க்க உதவுகிறது?',
        optionsEn: ['Ears', 'Eyes', 'Nose', 'Hands'],
        optionsTranslated: ['காதுகள்', 'கண்கள்', 'மூக்கு', 'கைகள்'],
        correctIndex: 1,
      },
      {
        questionEn: 'How many legs do we have?',
        questionTranslated: 'நமக்கு எத்தனை கால்கள் உள்ளன?',
        optionsEn: ['One', 'Two', 'Four', 'Ten'],
        optionsTranslated: ['ஒன்று', 'இரண்டு', 'நான்கு', 'பத்து'],
        correctIndex: 1,
      },
      {
        questionEn: 'What should we do to keep our body healthy?',
        questionTranslated: 'நமது உடலை ஆரோக்கியமாக வைக்க நாம் என்ன செய்ய வேண்டும்?',
        optionsEn: ['Keep it clean and eat good food', 'Never bathe', 'Eat only sweets', 'Sleep all day'],
        optionsTranslated: ['சுத்தமாக வைத்து நல்ல உணவு சாப்பிடு', 'குளிக்காதே', 'மிட்டாய் மட்டும் சாப்பிடு', 'நாள் முழுதும் தூங்கு'],
        correctIndex: 0,
      },
    ],
  },
  lesson: {
    topic: 'Lesson',
    questions: [
      {
        questionEn: 'Learning new things helps us to ______.',
        questionTranslated: 'புதிய கற்றல் நம்மை ______ உதவுகிறது.',
        optionsEn: ['grow smarter', 'stay still', 'forget everything', 'sleep'],
        optionsTranslated: ['அறிவாளியாக வளர', 'அப்படியே இரு', 'அனைத்தையும் மறக்க', 'தூங்க'],
        correctIndex: 0,
      },
      {
        questionEn: 'Why is the mother tongue important in learning?',
        questionTranslated: 'கற்பித்தலில் தாய்மொழி ஏன் முக்கியம்?',
        optionsEn: ['It helps us understand better', 'It is not important', 'It is hard', 'It wastes time'],
        optionsTranslated: ['நன்கு புரிந்துகொள்ள உதவுகிறது', 'முக்கியம் இல்லை', 'கடினம்', 'நேரத்தை வீணாக்கும்'],
        correctIndex: 0,
      },
    ],
  },
};

function detectTopic(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes('plant')) return 'plants';
  if (lower.includes('animal')) return 'animals';
  if (lower.includes('water')) return 'water';
  if (lower.includes('number') || lower.includes('add') || lower.includes('subtract') || lower.includes('math'))
    return 'numbers';
  if (lower.includes('body')) return 'body';
  return 'lesson';
}

export function generateQuiz(
  text: string,
  _classLevel: ClassLevel,
  lang: LanguageCode
): QuizQuestion[] {
  const topic = detectTopic(text);
  const template = QUIZZES[topic] ?? QUIZZES.lesson;
  const count = Math.min(5, Math.max(3, template.questions.length));
  const selected = template.questions.slice(0, count);

  return selected.map((q, idx) => ({
    ...q,
    id: `q-${idx}`,
    // For non-Tamil languages, show demo marker on translated fields
    questionTranslated: lang === 'ta' ? q.questionTranslated : `[முன்னோட்டம்] ${q.questionEn}`,
    optionsTranslated: lang === 'ta' ? q.optionsTranslated : q.optionsEn,
  }));
}

export async function generateQuizAsync(
  text: string,
  classLevel: ClassLevel,
  lang: LanguageCode
): Promise<{ questions: QuizQuestion[]; source: 'gemini' | 'local' }> {
  if (isGeminiConfigured()) {
    try {
      const questions = await geminiQuiz(text, classLevel, lang);
      if (questions.length >= 3) {
        return { questions, source: 'gemini' };
      }
    } catch (err) {
      console.warn('Gemini quiz generation failed, falling back to local templates:', err);
    }
  }
  return { questions: generateQuiz(text, classLevel, lang), source: 'local' };
}
