// The theme of the page: the current design is the default, and the FUI theme (fictional user interface) is switched on
// with the switch in the sidebar, or with the parameter ?theme=fui in the address (?theme=light turns it off again).
// The choice is remembered in this browser. index.html applies it before the first paint.

const KEY = 'org-theme';
const root = document.documentElement;

const stored = () => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};
const store = (value) => {
  try { value ? localStorage.setItem(KEY, value) : localStorage.removeItem(KEY); } catch { /* The choice is then only kept until the page is closed. */ }
};

export const isFui = () => root.dataset.theme === 'fui';

export function setFui(on, button) {
  if (on) root.dataset.theme = 'fui'; else delete root.dataset.theme;
  store(on ? 'fui' : null);
  if (button) {
    button.setAttribute('aria-checked', String(on));
    button.title = on ? 'Switch back to the standard theme' : 'Switch to the FUI theme';
  }
}

export function initThemeSwitch(button) {
  const requested = new URLSearchParams(location.search).get('theme');
  if (requested === 'fui' || requested === 'light') store(requested === 'fui' ? 'fui' : null);
  setFui(stored() === 'fui', button);
  button.addEventListener('click', () => setFui(!isFui(), button));
}
