// The theme of the page: the Studio design (pastel colours, rounded corners) is the design of the app. The FUI theme (fictional user
// interface) can be switched on with the switch in the sidebar or with the parameter ?theme=fui in the address. The choice is remembered
// in this browser. index.html applies it before the first paint.

const KEY = 'org-theme';
const root = document.documentElement;

const stored = () => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};
const store = (value) => {
  try { value ? localStorage.setItem(KEY, value) : localStorage.removeItem(KEY); } catch { /* The choice is then only kept until the page is closed. */ }
};

export const isFui = () => root.dataset.theme === 'fui';

// Turns the FUI theme on or off and updates the switch.
export function setFui(on, button) {
  if (on) root.dataset.theme = 'fui'; else delete root.dataset.theme;
  store(on ? 'fui' : null);
  if (button) {
    button.setAttribute('aria-checked', String(on));
    button.title = on ? 'Switch back to the standard theme' : 'Switch to the FUI theme';
  }
}

export function initThemeSwitch(button) {
  if (new URLSearchParams(location.search).get('theme') === 'fui') store('fui');
  setFui(stored() === 'fui', button);
  button.addEventListener('click', () => setFui(!isFui(), button));
}
