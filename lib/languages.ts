export interface LanguageOption {
  name: string;
  bcp47: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { name: 'English', bcp47: 'en-IN' },
  { name: 'Hindi', bcp47: 'hi-IN' },
  { name: 'Marathi', bcp47: 'mr-IN' },
  { name: 'Tamil', bcp47: 'ta-IN' },
  { name: 'Punjabi', bcp47: 'pa-IN' },
  { name: 'Bengali', bcp47: 'bn-IN' },
  { name: 'Telugu', bcp47: 'te-IN' },
  { name: 'Kannada', bcp47: 'kn-IN' },
  { name: 'Malayalam', bcp47: 'ml-IN' },
  { name: 'Gujarati', bcp47: 'gu-IN' },
  { name: 'Odia', bcp47: 'or-IN' },
  { name: 'Assamese', bcp47: 'as-IN' },
  { name: 'Urdu', bcp47: 'ur-IN' },
];

export type Language = string;

export function getBcp47ForLanguage(language: string): string {
  const found = SUPPORTED_LANGUAGES.find((l) => l.name === language);
  return found ? found.bcp47 : 'en-IN';
}
