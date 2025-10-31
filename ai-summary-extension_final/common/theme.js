/**
 * Shared module for managing light/dark theme.
 */

/**
 * Applies the given theme ('dark' or 'light') to the document.
 * @param {string} theme 
 */
export function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

/**
 * Saves the user's theme preference to sync storage.
 * @param {string} theme 
 */
export async function saveTheme(theme) {
  await chrome.storage.sync.set({ theme: theme });
}

/**
 * Loads the saved theme from storage or uses the system preference.
 * @returns {Promise<string>} The loaded theme ('light' or 'dark').
 */
export async function loadTheme() {
  const { theme } = await chrome.storage.sync.get('theme');
  if (theme) {
    applyTheme(theme);
    return theme;
  }
  
  // No theme saved, check system preference
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const defaultTheme = prefersDark ? 'dark' : 'light';
  applyTheme(defaultTheme);
  return defaultTheme;
}