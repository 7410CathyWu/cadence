// The portfolio runs the real reader without resuming an account or leaving
// personal records behind. Public catalogue data has its own cache in live.js.
export const portfolioVisit = typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('portfolio') === 'en';

const values = new Map();
const transient = {
  getItem(key) { return values.get(key) ?? null; },
  setItem(key, value) { values.set(key, String(value)); },
  removeItem(key) { values.delete(key); }
};

export function personalStorage() {
  return portfolioVisit ? transient : window.localStorage;
}
