import '@testing-library/jest-dom/vitest';
import { beforeEach } from 'vitest';

// Deterministic in-memory localStorage so the mock persistence layer works the
// same in tests regardless of the jsdom build.
class MemoryStorage implements Storage {
  private store = new Map<string, string>();
  get length() {
    return this.store.size;
  }
  clear() {
    this.store.clear();
  }
  getItem(key: string) {
    return this.store.has(key) ? this.store.get(key)! : null;
  }
  key(index: number) {
    return Array.from(this.store.keys())[index] ?? null;
  }
  removeItem(key: string) {
    this.store.delete(key);
  }
  setItem(key: string, value: string) {
    this.store.set(key, String(value));
  }
}

const memory = new MemoryStorage();
Object.defineProperty(globalThis, 'localStorage', { value: memory, configurable: true });
if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'localStorage', { value: memory, configurable: true });
}

beforeEach(() => {
  memory.clear();
});

if (typeof crypto !== 'undefined' && !('randomUUID' in crypto)) {
  // @ts-expect-error test stub
  crypto.randomUUID = () => `test-${Math.random().toString(36).slice(2)}`;
}

if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as unknown as MediaQueryList;
}
