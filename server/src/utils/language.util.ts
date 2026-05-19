const PIDGIN_MARKERS = [
  'dey', 'na', 'wey', 'don', 'abeg', 'oga', 'wahala', 'no be', 'wetin',
  'how far', 'sabi', 'chop', 'naija', 'e dey', 'e don', 'dem', 'abi',
];

const YORUBA_MARKERS = [
  'ẹ', 'ọ', 'ṣ', 'bawo', 'ẹ káàárọ̀', 'ẹ káalẹ́', 'pẹlẹ', 'jọwọ',
  'mo fẹ́', 'kí ni', 'ire', 'adupe', 'e kaaro', 'e kaale',
];

const HAUSA_MARKERS = [
  'sannu', 'barka', 'kake', 'kina', 'ina', 'yaya', 'nagode', 'lafiya',
  'menene', 'wane', 'kai', 'ki', 'suna', 'mai', 'ba', 'ko',
];

export type DetectedLanguage = 'english' | 'pidgin' | 'yoruba' | 'hausa';

export function detectLanguage(text: string): DetectedLanguage {
  const lower = text.toLowerCase();

  let pidginScore = 0;
  let yorubaScore = 0;
  let hausaScore = 0;

  for (const marker of PIDGIN_MARKERS) {
    if (lower.includes(marker)) pidginScore++;
  }
  for (const marker of YORUBA_MARKERS) {
    if (lower.includes(marker)) yorubaScore++;
  }
  for (const marker of HAUSA_MARKERS) {
    if (lower.includes(marker)) hausaScore++;
  }

  const max = Math.max(pidginScore, yorubaScore, hausaScore);
  if (max === 0) return 'english';
  if (max === pidginScore) return 'pidgin';
  if (max === yorubaScore) return 'yoruba';
  return 'hausa';
}

export function getLanguageInstructions(lang: DetectedLanguage): string {
  switch (lang) {
    case 'pidgin':
      return `Respond in Nigerian Pidgin English. Use authentic Naija grammar: "How far?", "Wetin you wan order?", "E dey available o", "Na ₦2,500 be the price", "Abeg drop your number make we reach you", "No wahala", "I go help you".`;
    case 'yoruba':
      return `Respond in standard written Yoruba with proper tone marks. Use: "Ẹ káàárọ̀" (good morning), "Ẹ káalẹ́" (good evening), "Ẹ jọwọ" (please), "Kí ni ẹ fẹ́?" (what do you want?), "Owó rẹ̀ ni ₦2,500".`;
    case 'hausa':
      return `Respond in standard Hausa. Use: "Sannu da zuwa" (welcome), "Barka da safiya" (good morning), "Menene kuke bukata?" (what do you need?), "Farashin shi ne ₦2,500", "Nagode" (thank you).`;
    default:
      return `Respond in professional but warm Nigerian English.`;
  }
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB) || 1);
}
