import type { LanguageCode, ClassLevel } from '../types';
import { isGeminiConfigured, geminiTranslate, geminiExplain } from './gemini';

interface DictEntry {
  ta: string;
  hi?: string;
}

// Dictionary keyed by lowercase English word/phrase
const DICTIONARY: Record<string, DictEntry> = {
  // Core verbs
  grow: { ta: 'வளர', hi: 'बढ़ना' },
  grows: { ta: 'வளர்கிறது', hi: 'बढ़ता है' },
  need: { ta: 'தேவை', hi: 'ज़रूरत' },
  needs: { ta: 'தேவை', hi: 'ज़रूरत है' },
  make: { ta: 'தயாரி', hi: 'बनाना' },
  makes: { ta: 'தயாரிக்கிறது', hi: 'बनाता है' },
  use: { ta: 'பயன்படுத்து', hi: 'उपयोग' },
  uses: { ta: 'பயன்படுத்துகிறது', hi: 'उपयोग करता है' },
  is: { ta: 'ஆகும்', hi: 'है' },
  are: { ta: 'ஆகும்', hi: 'हैं' },
  have: { ta: 'வைத்திரு', hi: 'है' },
  has: { ta: 'வைத்துள்ளது', hi: 'है' },
  eat: { ta: 'சாப்பிடு', hi: 'खाना' },
  eats: { ta: 'சாப்பிடுகிறது', hi: 'खाता है' },
  live: { ta: 'வாழ்', hi: 'रहना' },
  lives: { ta: 'வாழ்கிறது', hi: 'रहता है' },
  breathe: { ta: 'மூச்சுவிடு', hi: 'साँस लेना' },
  breathe_s: { ta: 'மூச்சுவிடுகிறது' },
  drink: { ta: 'குடி', hi: 'पीना' },
  drinks: { ta: 'குடிக்கிறது', hi: 'पीता है' },
  see: { ta: 'பார்', hi: 'देखना' },
  sees: { ta: 'பார்க்கிறது', hi: 'देखता है' },
  learn: { ta: 'கற்றுக்கொள்', hi: 'सीखना' },
  learns: { ta: 'கற்கிறது', hi: 'सीखता है' },
  teach: { ta: 'கற்பி', hi: 'पढ़ाना' },
  teaches: { ta: 'கற்பிக்கிறது', hi: 'पढ़ाता है' },
  build: { ta: 'கட்டு', hi: 'बनाना' },
  builds: { ta: 'கட்டுகிறது', hi: 'बनाता है' },
  count: { ta: 'எண்ணு', hi: 'गिनना' },
  counts: { ta: 'எண்கிறது', hi: 'गिनता है' },
  add: { ta: 'கூட்டு', hi: 'जोड़ना' },
  subtract: { ta: 'கழி', hi: 'घटाना' },
  multiply: { ta: 'பெருக்கு', hi: 'गुणा' },
  divide: { ta: 'வகு', hi: 'भाग' },

  // Nature / science
  plants: { ta: 'தாவரங்கள்', hi: 'पौधे' },
  plant: { ta: 'தாவரம்', hi: 'पौधा' },
  animals: { ta: 'விலங்குகள்', hi: 'जानवर' },
  animal: { ta: 'விலங்கு', hi: 'जानवर' },
  sunlight: { ta: 'சூரிய ஒளி', hi: 'सूर्य का प्रकाश' },
  sun: { ta: 'சூரியன்', hi: 'सूरज' },
  water: { ta: 'நீர்', hi: 'पानी' },
  air: { ta: 'காற்று', hi: 'हवा' },
  soil: { ta: 'மண்', hi: 'मिट्टी' },
  seed: { ta: 'விதை', hi: 'बीज' },
  seeds: { ta: 'விதைகள்', hi: 'बीज' },
  root: { ta: 'வேர்', hi: 'जड़' },
  roots: { ta: 'வேர்கள்', hi: 'जड़ें' },
  leaf: { ta: 'இலை', hi: 'पत्ती' },
  leaves: { ta: 'இலைகள்', hi: 'पत्ते' },
  flower: { ta: 'மலர்', hi: 'फूल' },
  flowers: { ta: 'மலர்கள்', hi: 'फूल' },
  fruit: { ta: 'பழம்', hi: 'फल' },
  fruits: { ta: 'பழங்கள்', hi: 'फल' },
  tree: { ta: 'மரம்', hi: 'पेड़' },
  trees: { ta: 'மரங்கள்', hi: 'पेड़' },
  food: { ta: 'உணவு', hi: 'खाना' },
  earth: { ta: 'பூமி', hi: 'पृथ्वी' },
  sky: { ta: 'வானம்', hi: 'आकाश' },
  river: { ta: 'ஆறு', hi: 'नदी' },
  sea: { ta: 'கடல்', hi: 'समुद्र' },
  mountain: { ta: 'மலை', hi: 'पहाड़' },
  forest: { ta: 'காடு', hi: 'जंगल' },
  cloud: { ta: 'மேகம்', hi: 'बादल' },
  rain: { ta: 'மழை', hi: 'बारिश' },
  wind: { ta: 'காற்று', hi: 'हवा' },
  fire: { ta: 'நெருப்பு', hi: 'आग' },
  light: { ta: 'ஒளி', hi: 'प्रकाश' },
  energy: { ta: 'ஆற்றல்', hi: 'ऊर्जा' },

  // Body / living
  body: { ta: 'உடல்', hi: 'शरीर' },
  hand: { ta: 'கை', hi: 'हाथ' },
  hands: { ta: 'கைகள்', hi: 'हाथ' },
  leg: { ta: 'கால்', hi: 'पैर' },
  legs: { ta: 'கால்கள்', hi: 'पैर' },
  eye: { ta: 'கண்', hi: 'आँख' },
  eyes: { ta: 'கண்கள்', hi: 'आँखें' },
  ear: { ta: 'காது', hi: 'कान' },
  ears: { ta: 'காதுகள்', hi: 'कान' },
  nose: { ta: 'மூக்கு', hi: 'नाक' },
  mouth: { ta: 'வாய்', hi: 'मुँह' },
  heart: { ta: 'இதயம்', hi: 'दिल' },
  brain: { ta: 'மூளை', hi: 'दिमाग' },

  // Numbers
  one: { ta: 'ஒன்று', hi: 'एक' },
  two: { ta: 'இரண்டு', hi: 'दो' },
  three: { ta: 'மூன்று', hi: 'तीन' },
  four: { ta: 'நான்கு', hi: 'चार' },
  five: { ta: 'ஐந்து', hi: 'पाँच' },
  six: { ta: 'ஆறு', hi: 'छह' },
  seven: { ta: 'ஏழு', hi: 'सात' },
  eight: { ta: 'எட்டு', hi: 'आठ' },
  nine: { ta: 'ஒன்பது', hi: 'नौ' },
  ten: { ta: 'பத்து', hi: 'दस' },

  // Math
  number: { ta: 'எண்', hi: 'संख्या' },
  numbers: { ta: 'எண்கள்', hi: 'संख्याएँ' },
  addition: { ta: 'கூட்டல்', hi: 'जोड़' },
  subtraction: { ta: 'கழித்தல்', hi: 'घटाव' },
  multiplication: { ta: 'பெருக்கல்', hi: 'गुणा' },
  division: { ta: 'வகுத்தல்', hi: 'भाग' },
  sum: { ta: 'கூடுதல்', hi: 'योग' },
  total: { ta: 'மொத்தம்', hi: 'कुल' },
  shape: { ta: 'வடிவம்', hi: 'आकार' },
  circle: { ta: 'வட்டம்', hi: 'वृत्त' },
  square: { ta: 'சதுரம்', hi: 'वर्ग' },
  triangle: { ta: 'முக்கோணம்', hi: 'त्रिभुज' },
  big: { ta: 'பெரிய', hi: 'बड़ा' },
  small: { ta: 'சிறிய', hi: 'छोटा' },
  long: { ta: 'நீளமான', hi: 'लंबा' },
  short: { ta: 'குட்டை', hi: 'छोटा' },

  // People
  student: { ta: 'மாணவர்', hi: 'छात्र' },
  students: { ta: 'மாணவர்கள்', hi: 'छात्र' },
  teacher: { ta: 'ஆசிரியர்', hi: 'शिक्षक' },
  teachers: { ta: 'ஆசிரியர்கள்', hi: 'शिक्षक' },
  child: { ta: 'குழந்தை', hi: 'बच्चा' },
  children: { ta: 'குழந்தைகள்', hi: 'बच्चे' },
  people: { ta: 'மக்கள்', hi: 'लोग' },
  family: { ta: 'குடும்பம்', hi: 'परिवार' },
  mother: { ta: 'தாய்', hi: 'माँ' },
  father: { ta: 'தந்தை', hi: 'पिता' },

  // Connectors
  and: { ta: 'மற்றும்', hi: 'और' },
  or: { ta: 'அல்லது', hi: 'या' },
  but: { ta: 'ஆனால்', hi: 'लेकिन' },
  to: { ta: '', hi: 'को' },
  in: { ta: 'உள்', hi: 'में' },
  on: { ta: 'மேல்', hi: 'पर' },
  with: { ta: 'உடன்', hi: 'के साथ' },
  for: { ta: 'உதவி', hi: 'के लिए' },
  from: { ta: 'இருந்து', hi: 'से' },
  by: { ta: 'மூலம்', hi: 'द्वारा' },

  // Common
  a: { ta: 'ஒரு', hi: 'एक' },
  an: { ta: 'ஒரு', hi: 'एक' },
  the: { ta: '', hi: '' },
  this: { ta: 'இந்த', hi: 'यह' },
  that: { ta: 'அந்த', hi: 'वह' },
  we: { ta: 'நாம்', hi: 'हम' },
  they: { ta: 'அவர்கள்', hi: 'वे' },
  he: { ta: 'அவன்', hi: 'वह' },
  she: { ta: 'அவள்', hi: 'वह' },
  it: { ta: 'அது', hi: 'यह' },
  good: { ta: 'நல்ல', hi: 'अच्छा' },
  bad: { ta: 'மோசம்', hi: 'बुरा' },
  very: { ta: 'மிக', hi: 'बहुत' },
  important: { ta: 'முக்கியமான', hi: 'महत्वपूर्ण' },
  healthy: { ta: 'ஆரோக்கியமான', hi: 'स्वस्थ' },
  clean: { ta: 'சுத்தமான', hi: 'साफ' },
  dirty: { ta: 'அழுக்கான', hi: 'गंदा' },

  // Social science
  village: { ta: 'கிராமம்', hi: 'गाँव' },
  city: { ta: 'நகரம்', hi: 'शहर' },
  country: { ta: 'நாடு', hi: 'देश' },
  india: { ta: 'இந்தியா', hi: 'भारत' },
  river_c: { ta: 'ஆறு' },
  festival: { ta: 'திருவிழா', hi: 'त्योहार' },
  culture: { ta: 'பண்பாடு', hi: 'संस्कृति' },
  farming: { ta: 'விவசாயம்', hi: 'खेती' },
  farmer: { ta: 'விவசாயி', hi: 'किसान' },
};

// Multi-word phrases take priority
const PHRASES: Record<string, DictEntry> = {
  'need sunlight': { ta: 'சூரிய ஒளி தேவை' },
  'make food': { ta: 'உணவு தயாரிக்கின்றன' },
  'to grow': { ta: 'வளர' },
};

export function translateWord(word: string, lang: LanguageCode): string {
  const clean = word.toLowerCase().replace(/[^a-z\s]/g, '');
  const entry = DICTIONARY[clean];
  if (!entry) return word;
  if (lang === 'ta') return entry.ta;
  if (lang === 'hi' && entry.hi) return entry.hi;
  return word; // demo fallback
}

function translatePhrase(segment: string, lang: LanguageCode): string | null {
  const lower = segment.toLowerCase().replace(/[^a-z\s]/g, '');
  const entry = PHRASES[lower];
  if (!entry) return null;
  if (lang === 'ta') return entry.ta;
  if (lang === 'hi' && entry.hi) return entry.hi;
  return null;
}

export function translateText(text: string, lang: LanguageCode): string {
  if (lang === 'ta' || lang === 'hi') {
    // Try phrase-level first for known multi-word segments
    const phraseHit = translatePhrase(text, lang);
    if (phraseHit) return phraseHit + '.';
  }

  if (lang === 'ta') return translateTamil(text);
  // Other languages: clearly marked demo output
  return `[முன்னோட்டம்] ${text}`;
}

function translateTamil(text: string): string {
  const sentences = text.split(/(?<=[.!?])\s+/);
  const translatedSentences = sentences.map((sentence) => {
    const words = sentence.match(/[\w']+|[.,;!?]/g) || [];
    const out: string[] = [];
    for (let i = 0; i < words.length; i++) {
      const raw = words[i];
      if (/[.,;!?]/.test(raw)) {
        out.push(raw);
        continue;
      }
      // check two-word phrase
      const two = `${words[i]} ${words[i + 1] ?? ''}`.toLowerCase();
      const phrase = PHRASES[two.replace(/[^a-z\s]/g, '')];
      if (phrase) {
        out.push(phrase.ta);
        i++;
        continue;
      }
      const entry = DICTIONARY[raw.toLowerCase().replace(/[^a-z]/g, '')];
      out.push(entry ? entry.ta : raw);
    }
    let joined = out.join(' ').replace(/\s+([.,;!?])/g, '$1');
    // Tamil SOV-ish reordering heuristic: move connector words toward end is complex;
    // keep readable order for the prototype.
    joined = joined.replace(/\s+/g, ' ').trim();
    // Ensure ending punctuation
    if (joined && !/[.!?]$/.test(joined)) joined += '.';
    return joined;
  });
  return translatedSentences.join(' ').trim();
}

// Simple explanation generator tuned by class level
export function generateExplanation(
  text: string,
  classLevel: ClassLevel,
  lang: LanguageCode
): { en: string; translated: string } {
  const topic = extractTopic(text);
  const en = explanationEn(topic, classLevel);
  const translated =
    lang === 'ta'
      ? explanationTa(topic, classLevel)
      : `[முன்னோட்டம்] ${en}`;
  return { en, translated };
}

function extractTopic(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes('plant')) return 'plants';
  if (lower.includes('animal')) return 'animals';
  if (lower.includes('water')) return 'water';
  if (lower.includes('number') || lower.includes('add') || lower.includes('subtract'))
    return 'numbers';
  if (lower.includes('body')) return 'body';
  return 'lesson';
}

function explanationEn(topic: string, level: ClassLevel): string {
  const simple: Record<string, string> = {
    plants:
      'Plants are living things. They use sunlight, water, and air to grow and make their own food. Roots take water from the soil, and leaves make food using sunlight.',
    animals:
      'Animals are living things. They move, eat food, and breathe. Some animals live on land, some in water, and some can fly in the sky.',
    water:
      'Water is very important for all living things. We drink water to stay healthy. Plants and animals also need water to live.',
    numbers:
      'Numbers help us count things. We can add numbers to find the total, and subtract to find how many are left. Numbers are used everywhere in daily life.',
    body:
      'Our body has many parts like eyes, ears, nose, hands, and legs. Each part helps us do different things. We must keep our body clean and healthy.',
    lesson:
      'This lesson teaches us something new and important. Learning new things helps us grow smarter and understand the world around us better.',
  };
  const base = simple[topic] ?? simple.lesson;
  if (level <= 2) return base.split('.')[0] + '.';
  return base;
}

// ---- Async Gemini-powered versions with local fallback ----

export async function translateTextAsync(
  text: string,
  lang: LanguageCode
): Promise<{ text: string; source: 'gemini' | 'local' }> {
  if (isGeminiConfigured()) {
    try {
      const result = await geminiTranslate(text, lang);
      if (result && result.trim()) {
        return { text: result.trim(), source: 'gemini' };
      }
    } catch (err) {
      console.warn('Gemini translation failed, falling back to local dictionary:', err);
    }
  }
  return { text: translateText(text, lang), source: 'local' };
}

export async function generateExplanationAsync(
  text: string,
  classLevel: ClassLevel,
  lang: LanguageCode
): Promise<{ en: string; translated: string; source: 'gemini' | 'local' }> {
  if (isGeminiConfigured()) {
    try {
      const result = await geminiExplain(text, classLevel, lang);
      if (result.en && result.translated) {
        return { ...result, source: 'gemini' };
      }
    } catch (err) {
      console.warn('Gemini explanation failed, falling back to local:', err);
    }
  }
  const local = generateExplanation(text, classLevel, lang);
  return { ...local, source: 'local' };
}

function explanationTa(topic: string, level: ClassLevel): string {
  const simple: Record<string, string> = {
    plants:
      'தாவரங்கள் உயிருள்ளவை. அவை வளரவும் தங்கள் உணவை தயாரிக்கவும் சூரிய ஒளி, நீர் மற்றும் காற்று பயன்படுத்துகின்றன. வேர்கள் மண்ணிலிருந்து நீரை எடுக்கின்றன, இலைகள் சூரிய ஒளி கொண்டு உணவு தயாரிக்கின்றன.',
    animals:
      'விலங்குகள் உயிருள்ளவை. அவை நடக்கின்றன, உணவு சாப்பிடுகின்றன, மூச்சுவிடுகின்றன. சில விலங்குகள் நிலத்தில் வாழ்கின்றன, சில நீரில், சில வானத்தில் பறக்கின்றன.',
    water:
      'நீர் அனைத்து உயிரினங்களுக்கும் மிக முக்கியமானது. ஆரோக்கியமாக இருக்க நாம் நீர் குடிக்கிறோம். தாவரங்களுக்கும் விலங்குகளுக்கும் வாழ நீர் தேவை.',
    numbers:
      'எண்கள் பொருட்களை எண்ண உதவுகின்றன. மொத்தத்தை காண நாம் கூட்டல் செய்கிறோம், எஞ்சியதை காண கழித்தல் செய்கிறோம். எண்கள் தினசரி வாழ்க்கையில் எங்கும் பயன்படுகின்றன.',
    body:
      'நமது உடலில் கண்கள், காதுகள், மூக்கு, கைகள், கால்கள் போன்ற பல பாகங்கள் உள்ளன. ஒவ்வொரு பாகமும் வெவ்வேறு வேலை செய்ய உதவுகிறது. நமது உடலை சுத்தமாகவும் ஆரோக்கியமாகவும் வைத்திருக்க வேண்டும்.',
    lesson:
      'இந்த பாடம் நமக்கு புதிதாகவும் முக்கியமாகவும் ஒன்றை கற்பிக்கிறது. புதிய கற்றல் நம்மை அறிவாளியாக்கி உலகை நன்கு புரிந்துகொள்ள உதவுகிறது.',
  };
  const base = simple[topic] ?? simple.lesson;
  if (level <= 2) return base.split('.')[0] + '.';
  return base;
}

