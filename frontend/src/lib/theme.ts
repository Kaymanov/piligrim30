export type Theme = 'light' | 'dark';

// Start the redesigned site in light mode, ignoring legacy theme/system choices.
// A new explicit choice remains persistent across reloads.
export const THEME_STORAGE_KEY = 'piligrim-theme-v2';
export const THEME_INIT_SCRIPT = `(function(){var dark=false;try{dark=localStorage.getItem('${THEME_STORAGE_KEY}')==='dark';}catch(e){}document.documentElement.classList.toggle('dark',dark);})();`;

export function storedTheme(): Theme {
  try { if (localStorage.getItem(THEME_STORAGE_KEY) === 'dark') return 'dark'; } catch {}
  return 'light';
}
