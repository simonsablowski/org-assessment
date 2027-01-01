// The theme of the page: the standard design is the default. The FUI theme (fictional user interface) is switched on with the
// switch in the sidebar, and every theme can be chosen with the parameter ?theme=fui, ?theme=studio or ?theme=light in the address.
// The choice is remembered in this browser. index.html applies it before the first paint.

const KEY = 'org-theme';
const THEMES = ['fui', 'studio'];
const root = document.documentElement;

const stored = () => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};
const store = (value) => {
  try { value ? localStorage.setItem(KEY, value) : localStorage.removeItem(KEY); } catch { /* The choice is then only kept until the page is closed. */ }
};

export const isFui = () => root.dataset.theme === 'fui';

// Sets the theme ('fui', 'studio' or null for the standard theme) and updates the switch.
export function setTheme(name, button) {
  if (THEMES.includes(name)) root.dataset.theme = name; else delete root.dataset.theme;
  store(THEMES.includes(name) ? name : null);
  if (button) {
    button.setAttribute('aria-checked', String(name === 'fui'));
    button.title = name === 'fui' ? 'Switch back to the standard theme' : 'Switch to the FUI theme';
  }
}

export function initThemeSwitch(button) {
  const requested = new URLSearchParams(location.search).get('theme');
  if (THEMES.includes(requested) || requested === 'light') store(THEMES.includes(requested) ? requested : null);
  setTheme(stored(), button);
  button.addEventListener('click', () => setTheme(isFui() ? null : 'fui', button));
}
