import { themes, themeUrl } from './themes';

export function ThemeSwitcher({ current }: { current: string }) {
  return (
    <select
      className="theme-switcher"
      aria-label="테마"
      value={current}
      onChange={e => window.location.assign(themeUrl(e.target.value))}
    >
      {themes.map(({ id, label }) => (
        <option key={id} value={id}>
          {label}
        </option>
      ))}
    </select>
  );
}
