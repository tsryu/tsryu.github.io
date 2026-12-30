import '@fontsource/newsreader/600.css';
import '@fontsource/newsreader/600-italic.css';
import '@fontsource/newsreader/700.css';
import '@fontsource/newsreader/700-italic.css';
import '@fontsource/nanum-myeongjo/700.css';
import './nyt.css';
import { pagePeel } from '../transitions';
import type { Theme } from '../types';

export const nyt: Theme = {
  id: 'nyt',
  label: 'New York Times',
  themeColor: '#eae5d2',
  darkThemeColor: '#1b1a17',
  transition: pagePeel,
  copy: {
    title: 'Tominews',
    ears: ['“All the News\nThat’s Fit to Click”', 'Late Edition\nSeoul, Korea'],
    showDate: true,
  },
};
