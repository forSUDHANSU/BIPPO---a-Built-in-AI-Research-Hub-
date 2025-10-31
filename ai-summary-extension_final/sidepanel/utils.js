// --- CONSTANTS ---
export const LANGUAGES = [
  { code: 'en', name: 'English' }, { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' }, { code: 'de', name: 'German' },
  { code: 'hi', name: 'Hindi' }, { code: 'it', name: 'Italian' },
  { code: 'ja', name: 'Japanese' }, { code: 'ko', name: 'Korean' },
  { code: 'pt', name: 'Portuguese' }, { code: 'ru', name: 'Russian' },
  { code: 'zh', name: 'Chinese' }, { code: 'ar', name: 'Arabic' },
  { code: 'bn', name: 'Bengali' }, { code: 'nl', name: 'Dutch' },
  { code: 'el', name: 'Greek' }, { code: 'he', name: 'Hebrew' },
  { code: 'id', name: 'Indonesian' }, { code: 'ms', name: 'Malay' },
  { code: 'pl', name: 'Polish' }, { code: 'sv', name: 'Swedish' },
  { code: 'th', name: 'Thai' }, { code: 'tr', name: 'Turkish' },
  { code: 'uk', name: 'Ukrainian' }, { code: 'vi', name: 'Vietnamese' },
  { code: 'kn', name: 'Kannada' }
];

// UPDATED: Added new writer tasks
export const WRITER_TASKS = {
  'paragraph': { name: 'Write a paragraph', context: 'Write a short, engaging paragraph about the given topic.' },
  'explain': { name: 'Explain this concept', context: 'Explain the following concept in simple terms:' },
  'social-post': { name: 'Write a social media post', context: 'Write a short, engaging social media post (e.g., for Twitter or LinkedIn) based on the following text:' },
  'counterpoint': { name: 'Argue the counter-point', context: 'Write a thoughtful paragraph that argues the counter-point to the following statement:' },
  'email': { name: 'Draft an email about this', context: 'Draft a professional email that includes the following as its key point:' },
  'brainstorm': { name: 'Brainstorm ideas', context: 'Brainstorm a list of ideas, strategies, or related topics based on the following:' },
  'find-keywords': { name: 'List keywords', context: 'List the main keywords and SEO terms from the following text.' }
};

/**
 * Converts a Blob to a base64 encoded data URL.
 * @param {Blob} blob The image blob to convert.
 * @returns {Promise<string>} A promise that resolves with the data URL.
 */
export function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}