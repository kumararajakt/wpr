import { useState } from 'react'

const THEME_KEY = 'wllpr-theme'

type Theme = 'dark' | 'light'

function initialTheme(): Theme {
  const saved = localStorage.getItem(THEME_KEY)
  if (saved === 'dark' || saved === 'light') return saved
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

function setActiveTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  localStorage.setItem(THEME_KEY, theme)
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => {
    const initial = initialTheme()
    setActiveTheme(initial)
    return initial
  })

  const dark = theme === 'dark'
  const select = (next: Theme) => {
    setActiveTheme(next)
    setTheme(next)
  }

  return (
    <div className="flex items-center gap-1 rounded-full border border-edge bg-panel p-1">
      <button
        type="button"
        onClick={() => select('dark')}
        aria-pressed={dark}
        aria-label="Dark theme"
        title="Escuro"
        className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
          dark ? 'bg-accent-bg text-accent-text' : 'text-btn-text hover:text-text'
        }`}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      </button>
      <button
        type="button"
        onClick={() => select('light')}
        aria-pressed={!dark}
        aria-label="Light theme"
        title="Claro"
        className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
          !dark ? 'bg-accent-bg text-accent-text' : 'text-btn-text hover:text-text'
        }`}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      </button>
    </div>
  )
}
