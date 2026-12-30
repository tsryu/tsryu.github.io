import './base.css';
import { classic } from './classic';
import { rdr } from './rdr';
import { nyt } from './nyt';
import type { Theme } from './types';

/** 사이트에 적용할 테마. 이 값만 바꾸면 된다: 'nyt' | 'rdr' | 'classic' */
const DEFAULT_THEME_ID = 'nyt';

/** 새 테마는 폴더를 만들고 여기에 추가하면 끝난다. (README 참고) */
export const themes: Theme[] = [classic, rdr, nyt];

const findTheme = (id?: string | null) => themes.find(t => t.id === id);

/** 우선순위: ?theme= → REACT_APP_THEME → DEFAULT_THEME_ID */
export function resolveTheme(): Theme {
  const fromUrl = new URLSearchParams(window.location.search).get('theme');
  return (
    findTheme(fromUrl) ??
    findTheme(process.env.REACT_APP_THEME) ??
    findTheme(DEFAULT_THEME_ID) ??
    themes[0]
  );
}

export function applyTheme(theme: Theme): void {
  const { dataset } = document.documentElement;
  dataset.theme = theme.id;
  const isDark = dataset.mode === 'dark';
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute(
      'content',
      (isDark && theme.darkThemeColor) || theme.themeColor,
    );
}

export function themeUrl(id: string): string {
  const url = new URL(window.location.href);
  url.searchParams.set('theme', id);
  return url.toString();
}

export type { Theme };
