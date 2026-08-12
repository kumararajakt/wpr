import { useEffect, useMemo, useState } from 'react'
import { ControlTicket } from './components/ControlTicket'
import { CustomPaletteEditor } from './components/CustomPaletteEditor'
import { DownloadButton } from './components/DownloadButton'
import { FormatToggle } from './components/FormatToggle'
import { GenerateButton } from './components/GenerateButton'
import { HistoryStrip, type HistoryEntry } from './components/HistoryStrip'
import { ModeToggle } from './components/ModeToggle'
import { PaletteSwatches } from './components/PaletteSwatches'
import { SeedDisplay } from './components/SeedDisplay'
import { WallpaperCanvas } from './components/WallpaperCanvas'
import { downloadWallpaper } from './lib/download'
import { FORMATS, type Format } from './lib/formats'
import type { Mode } from './lib/generator'
import { PALETTES, type Palette } from './lib/palettes'
import { randomSeed } from './lib/seed'
import {
  DEFAULT_CUSTOM_COLORS,
  readShareState,
  writeShareState,
} from './lib/share'

const LABEL = 'font-mono text-[10px] uppercase tracking-widest text-neutral-500'
const MAX_HISTORY = 6

function App() {
  const initial = useMemo(
    () =>
      readShareState({
        seed: randomSeed(),
        paletteId: PALETTES[0].id,
        mode: 'dark',
        customColors: DEFAULT_CUSTOM_COLORS,
      }),
    [],
  )

  const [formatId, setFormatId] = useState<Format['id']>(FORMATS[0].id)
  const [paletteId, setPaletteId] = useState<Palette['id']>(initial.paletteId)
  const [mode, setMode] = useState<Mode>(initial.mode)
  const [seed, setSeed] = useState<number>(initial.seed)
  const [customColors, setCustomColors] = useState<[string, string, string, string]>(
    initial.customColors,
  )
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [downloading, setDownloading] = useState(false)
  const [copied, setCopied] = useState(false)

  const format = FORMATS.find((f) => f.id === formatId) ?? FORMATS[0]
  const palette: Palette =
    paletteId === 'custom'
      ? { id: 'custom', name: 'Custom', colors: customColors }
      : PALETTES.find((p) => p.id === paletteId) ?? PALETTES[0]

  useEffect(() => {
    writeShareState({ seed, paletteId, mode, customColors })
  }, [seed, paletteId, mode, customColors])

  const generate = () => {
    setHistory((h) =>
      [
        { seed, palette: { ...palette, colors: [...palette.colors] as [string, string, string, string] }, mode, format },
        ...h,
      ].slice(0, MAX_HISTORY),
    )
    setSeed(randomSeed())
  }

  const handleDownload = () => {
    setDownloading(true)
    downloadWallpaper(format, palette, mode, seed)
      .catch((err) => console.error('Download failed:', err))
      .finally(() => setDownloading(false))
  }

  const restore = (entry: HistoryEntry) => {
    setSeed(entry.seed)
    setPaletteId(entry.palette.id)
    if (entry.palette.id === 'custom') setCustomColors([...entry.palette.colors])
    setMode(entry.mode)
    setFormatId(entry.format.id)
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
    <div className="min-h-svh bg-neutral-950 font-sans text-neutral-200 antialiased">
      <div className="mx-auto max-w-6xl px-4 py-8 lg:px-8">
        <header className="mb-8 flex items-baseline justify-between">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-neutral-100">
            WLLPR
          </h1>
          <p className="font-mono text-[11px] uppercase tracking-widest text-neutral-500">
            Generative wallpapers
          </p>
        </header>

        <main className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <WallpaperCanvas format={format} palette={palette} mode={mode} seed={seed} />
            {history.length > 0 && (
              <HistoryStrip history={history} onSelect={restore} />
            )}
          </div>

          <ControlTicket format={format} palette={palette} mode={mode} seed={seed}>
            <section className="space-y-5">
              <div>
                <span className={`mb-2 block ${LABEL}`}>Format</span>
                <FormatToggle value={formatId} onChange={setFormatId} />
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

              <div className="flex items-end justify-between">
                <SeedDisplay seed={seed} />
                <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-600">
                  unique
                </span>
              </div>

              <div className="space-y-2">
                <GenerateButton onClick={generate} />
                <DownloadButton onClick={handleDownload} disabled={downloading} />
                <button
                  type="button"
                  onClick={copyLink}
                  className="w-full rounded-lg border border-dashed border-neutral-800 px-4 py-2 text-xs font-medium text-neutral-400 transition-colors hover:border-neutral-600 hover:text-neutral-200"
                >
                  {copied ? 'Link copied!' : 'Copy link'}
                </button>
              </div>

              <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-600">
                Space = generate · D = download
              </p>
            </section>
          </ControlTicket>
        </main>
      </div>
    </div>
  )
}

export default App
