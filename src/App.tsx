import { useEffect, useMemo, useState } from 'react'
import { ControlTicket } from './components/ControlTicket'
import { CustomPaletteEditor } from './components/CustomPaletteEditor'
import { CustomSizeEditor } from './components/CustomSizeEditor'
import { DownloadButton } from './components/DownloadButton'
import { FavoriteButton } from './components/FavoriteButton'
import { FormatToggle } from './components/FormatToggle'
import { GenerateButton } from './components/GenerateButton'
import { HistoryStrip } from './components/HistoryStrip'
import { ModeToggle } from './components/ModeToggle'
import { PaletteSwatches } from './components/PaletteSwatches'
import { SeedDisplay } from './components/SeedDisplay'
import { StyleToggle } from './components/StyleToggle'
import { ThemeToggle } from './components/ThemeToggle'
import { WallpaperCanvas } from './components/WallpaperCanvas'
import { downloadWallpaper } from './lib/download'
import { loadFavorites, saveFavorites } from './lib/favorites'
import {
  CUSTOM_FORMAT_ID,
  FORMATS,
  makeCustomFormat,
  type Format,
} from './lib/formats'
import { resolveStyle, type Mode, type Style } from './lib/generator'
import { PALETTES, type Palette } from './lib/palettes'
import { formatSeed, randomSeed } from './lib/seed'
import {
  DEFAULT_CUSTOM_COLORS,
  readShareState,
  writeShareState,
} from './lib/share'
import { cloneSnapshot, snapshotsEqual, type Snapshot } from './lib/snapshot'

const LABEL = 'font-mono text-[10px] uppercase tracking-widest text-muted'
const MAX_HISTORY = 6

function App() {
  const initial = useMemo(
    () =>
      readShareState({
        seed: randomSeed(),
        paletteId: PALETTES[0].id,
        mode: 'dark',
        style: 'blobs',
        formatId: FORMATS[0].id,
        customSize: { w: 1920, h: 1080 },
        customColors: DEFAULT_CUSTOM_COLORS,
      }),
    [],
  )

  const [formatId, setFormatId] = useState<Format['id']>(initial.formatId)
  const [paletteId, setPaletteId] = useState<Palette['id']>(initial.paletteId)
  const [mode, setMode] = useState<Mode>(initial.mode)
  const [style, setStyle] = useState<Style>(initial.style)
  const [seed, setSeed] = useState<number>(initial.seed)
  const [customSize, setCustomSize] = useState<{ w: number; h: number }>(
    initial.customSize,
  )
  const [customColors, setCustomColors] = useState<string[]>(initial.customColors)
  const [history, setHistory] = useState<Snapshot[]>([])
  const [favorites, setFavorites] = useState<Snapshot[]>(loadFavorites)
  const [downloading, setDownloading] = useState(false)
  const [copied, setCopied] = useState(false)

  const format =
    formatId === CUSTOM_FORMAT_ID
      ? makeCustomFormat(customSize.w, customSize.h)
      : FORMATS.find((f) => f.id === formatId) ?? FORMATS[0]
  const palette: Palette =
    paletteId === 'custom'
      ? { id: 'custom', name: 'Custom', colors: customColors }
      : PALETTES.find((p) => p.id === paletteId) ?? PALETTES[0]

  const current: Snapshot = { seed, palette, mode, style, format }
  const displayStyle = resolveStyle(seed, style)
  const isFavorite = favorites.some((f) => snapshotsEqual(f, current))

  useEffect(() => {
    writeShareState({
      seed,
      paletteId,
      mode,
      style,
      formatId,
      customSize,
      customColors,
    })
  }, [seed, paletteId, mode, style, formatId, customSize, customColors])

  useEffect(() => {
    saveFavorites(favorites)
  }, [favorites])

  const generate = () => {
    setHistory((h) => [cloneSnapshot(current), ...h].slice(0, MAX_HISTORY))
    setSeed(randomSeed())
  }

  const handleDownload = () => {
    setDownloading(true)
    downloadWallpaper(format, palette, mode, seed, style)
      .catch((err) => console.error('Download failed:', err))
      .finally(() => setDownloading(false))
  }

  const restore = (entry: Snapshot) => {
    setSeed(entry.seed)
    setPaletteId(entry.palette.id)
    if (entry.palette.id === 'custom') setCustomColors([...entry.palette.colors])
    setMode(entry.mode)
    setStyle(entry.style)
    setFormatId(entry.format.id)
    if (entry.format.id === CUSTOM_FORMAT_ID) {
      setCustomSize({ w: entry.format.w, h: entry.format.h })
    }
  }

  const toggleFavorite = () => {
    if (isFavorite) {
      setFavorites((prev) => prev.filter((f) => !snapshotsEqual(f, current)))
    } else {
      setFavorites((prev) => [cloneSnapshot(current), ...prev].slice(0, 12))
    }
  }

  const removeFavorite = (entry: Snapshot) => {
    setFavorites((prev) => prev.filter((f) => !snapshotsEqual(f, entry)))
  }

  const copyLink = () => {
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      })
      .catch((err) => console.error('Copy failed:', err))
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return
      const target = e.target as HTMLElement
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target instanceof HTMLButtonElement ||
        target.isContentEditable
      )
        return
      if (e.code === 'Space') {
        e.preventDefault()
        generate()
      }
      if (e.key === 'd' || e.key === 'D') handleDownload()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-bg font-sans text-text antialiased">
      <header className="relative z-10 shrink-0 border-b border-edge bg-nav backdrop-blur-xl">
        <div className="flex h-16 w-full items-center justify-between gap-3 px-4 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-text font-display text-[10px] font-bold tracking-wider text-bg">
              WPR
            </span>
            <h1 className="font-display text-[15px] font-semibold tracking-wide text-text">
              WLLPR
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            <DownloadButton
              onClick={handleDownload}
              disabled={downloading}
              className="px-4 py-2 text-xs"
            />
            <GenerateButton onClick={generate} className="px-4 py-2 text-xs" />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex min-h-0 w-full flex-1 flex-col px-4 pb-4 pt-4 lg:flex-row lg:gap-6 lg:px-8 lg:pt-6">
          <div className="flex min-h-0 flex-1 flex-col gap-4 lg:gap-6">
            <div className="flex min-h-0 flex-1 items-center justify-center">
              <WallpaperCanvas
                format={format}
                palette={palette}
                mode={mode}
                style={style}
                seed={seed}
              />
            </div>
            {history.length > 0 && (
              <div className="shrink-0">
                <HistoryStrip history={history} onSelect={restore} />
              </div>
            )}
          </div>

          <aside className="h-2/5 min-h-0 shrink-0 overflow-y-auto overscroll-contain lg:h-auto lg:w-80 lg:shrink-0">
            <ControlTicket
              format={format}
              palette={palette}
              mode={mode}
              style={displayStyle}
              seed={seed}
            >
              <section className="space-y-5">
                <div>
                  <span className={`mb-2 block ${LABEL}`}>Format</span>
                  <FormatToggle value={formatId} onChange={setFormatId} />
                  {formatId === CUSTOM_FORMAT_ID && (
                    <div className="mt-3">
                      <CustomSizeEditor
                        width={customSize.w}
                        height={customSize.h}
                        onChange={(w, h) => setCustomSize({ w, h })}
                      />
                    </div>
                  )}
                </div>

                <div>
                  <span className={`mb-2 block ${LABEL}`}>Palette</span>
                  <PaletteSwatches
                    value={paletteId}
                    onChange={setPaletteId}
                    customColors={customColors}
                  />
                  {paletteId === 'custom' && (
                    <div className="mt-3">
                      <CustomPaletteEditor colors={customColors} onChange={setCustomColors} />
                    </div>
                  )}
                </div>

                <div>
                  <span className={`mb-2 block ${LABEL}`}>Mode</span>
                  <ModeToggle value={mode} onChange={setMode} />
                </div>

                <div>
                  <span className={`mb-2 block ${LABEL}`}>Style</span>
                  <StyleToggle value={style} onChange={setStyle} />
                </div>

                <div className="flex items-end justify-between">
                  <SeedDisplay seed={seed} />
                  <span className="font-mono text-[10px] uppercase tracking-widest text-faint">
                    unique
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <FavoriteButton active={isFavorite} onClick={toggleFavorite} />
                  <button
                    type="button"
                    onClick={copyLink}
                    className="rounded-full border border-dashed border-edge px-4 py-2 text-xs font-medium text-btn-text transition-colors hover:border-edge-strong hover:text-text"
                  >
                    {copied ? 'Link copied!' : 'Copy link'}
                  </button>
                </div>

                {favorites.length > 0 && (
                  <div>
                    <span className={`mb-2 block ${LABEL}`}>Favorites</span>
                    <ul className="space-y-1.5">
                      {favorites.map((favorite, i) => (
                        <li
                          key={`${favorite.seed}-${i}`}
                        className="flex items-center justify-between gap-2 rounded-lg border border-edge bg-panel-deep px-3 py-2"
                      >
                        <button
                          type="button"
                          onClick={() => restore(favorite)}
                          className="flex min-w-0 items-baseline gap-2 font-mono text-xs text-text transition-colors hover:text-text-hover"
                        >
                          <span className="shrink-0">{formatSeed(favorite.seed)}</span>
                          <span className="truncate text-muted">
                            {favorite.palette.name} · {favorite.mode} · {favorite.style}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFavorite(favorite)}
                          aria-label={`Remove favorite ${favorite.seed}`}
                          className="shrink-0 text-faint transition-colors hover:text-text-hover"
                        >
                            ×
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="font-mono text-[10px] uppercase tracking-widest text-faint">
                  Space = generate · D = download
                </p>
              </section>
            </ControlTicket>
          </aside>
      </div>
    </div>
  )
}

export default App
