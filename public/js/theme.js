// The theme of the page: Studio (pastel colours, rounded corners) is the default. The FUI theme (fictional user interface) is switched
// on with the switch in the sidebar, and every theme can be chosen with the parameter ?theme=studio, ?theme=fui or ?theme=classic in the
// address (?theme=light still works as an older name of the classic theme). The choice is remembered in this browser.
// index.html applies it before the first paint.

const KEY = 'org-theme';
const DEFAULT = 'studio';
const THEMES = ['studio', 'fui', 'classic'];
const root = document.documentElement;

const normalise = (value) => (value === 'light' ? 'classic' : value);
const stored = () => {
  try { return normalise(localStorage.getItem(KEY)); } catch { return null; }
};
const store = (value) => {
  try { localStorage.setItem(KEY, value); } catch { /* The choice is then only kept until the page is closed. */ }
};

export const isFui = () => root.dataset.theme === 'fui';

// Sets the theme ('studio', 'fui' or 'classic') and updates the switch.
export function setTheme(name, button) {
  const theme = THEMES.includes(name) ? name : DEFAULT;
  if (theme === 'classic') delete root.dataset.theme; else root.dataset.theme = theme;
  store(theme);
  if (button) {
    button.setAttribute('aria-checked', String(theme === 'fui'));
    button.title = theme === 'fui' ? 'Switch back to the standard theme' : 'Switch to the FUI theme';
  }
}

export function initThemeSwitch(button) {
  const requested = normalise(new URLSearchParams(location.search).get('theme'));
  setTheme(THEMES.includes(requested) ? requested : stored(), button);
  button.addEventListener('click', () => setTheme(isFui() ? DEFAULT : 'fui', button));
}
