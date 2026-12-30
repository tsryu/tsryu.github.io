import { useState } from 'react';
import { applyTheme, Theme } from './themes';

const root = document.documentElement;

/** 저장된 값은 첫 화면이 그려지기 전에 public/index.html 에서 읽는다 */
export function ColorModeToggle({ theme }: { theme: Theme }) {
  const [isDark, setIsDark] = useState(root.dataset.mode === 'dark');

  const handleToggle = () => {
    const mode = isDark ? 'light' : 'dark';
    root.dataset.mode = mode;
    applyTheme(theme);
    setIsDark(!isDark);
    try {
      localStorage.setItem('color-mode', mode);
    } catch {
      // 저장소가 차단된 브라우저에서는 이번 방문에만 적용한다
    }
  };

  const label = isDark ? '라이트 모드로 전환' : '다크 모드로 전환';
  return (
    <button
      type="button"
      className="mode-toggle"
      aria-label={label}
      title={label}
      onClick={handleToggle}
    >
      <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
        {isDark ? (
          <>
            <circle cx="8" cy="8" r="3.2" fill="currentColor" />
            <path
              d="M8 .5v2.6M8 12.9v2.6M.5 8h2.6M12.9 8h2.6M2.7 2.7l1.8 1.8M11.5 11.5l1.8 1.8M2.7 13.3l1.8-1.8M11.5 4.5l1.8-1.8"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          </>
        ) : (
          <path
            d="M10.5 1.2a7 7 0 1 0 4.3 9.6A6 6 0 0 1 10.5 1.2z"
            fill="currentColor"
          />
        )}
      </svg>
      {isDark ? 'Day' : 'Night'}
      <span className="mode-toggle-suffix">Edition</span>
    </button>
  );
}
