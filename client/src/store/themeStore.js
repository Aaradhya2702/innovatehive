import { create } from 'zustand';

const stored = localStorage.getItem('ih_theme') || 'dark';
// Apply on load before React paints
document.documentElement.setAttribute('data-theme', stored);

const useThemeStore = create((set) => ({
  theme: stored,

  toggleTheme: () => {
    set((state) => {
      const next = state.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('ih_theme', next);
      document.documentElement.setAttribute('data-theme', next);
      return { theme: next };
    });
  },
}));

export default useThemeStore;
