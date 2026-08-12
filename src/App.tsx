import { useState } from 'react'
import { ControlTicket } from './components/ControlTicket'
import { DownloadButton } from './components/DownloadButton'
import { FormatToggle } from './components/FormatToggle'
import { GenerateButton } from './components/GenerateButton'
import { ModeToggle } from './components/ModeToggle'
import { PaletteSwatches } from './components/PaletteSwatches'
import { SeedDisplay } from './components/SeedDisplay'
import { WallpaperCanvas } from './components/WallpaperCanvas'
import { downloadWallpaper } from './lib/download'
import { FORMATS, type Format } from './lib/formats'
import type { Mode } from './lib/generator'
import { PALETTES, type Palette } from './lib/palettes'
import { randomSeed } from './lib/seed'

const LABEL = 'font-mono text-[10px] uppercase tracking-widest text-neutral-500'

function App() {
  const [formatId, setFormatId] = useState<Format['id']>(FORMATS[0].id)
  const [paletteId, setPaletteId] = useState<Palette['id']>(PALETTES[0].id)
  const [mode, setMode] = useState<Mode>('dark')
  const [seed, setSeed] = useState<number>(randomSeed)
  const [downloading, setDownloading] = useState(false)

  const format = FORMATS.find((f) => f.id === formatId) ?? FORMATS[0]
  const palette = PALETTES.find((p) => p.id === paletteId) ?? PALETTES[0]

  const generate = () => setSeed(randomSeed())

  const handleDownload = () => {
    setDownloading(true)
    downloadWallpaper(format, palette, mode, seed)
      .catch((err) => console.error('Download failed:', err))
      .finally(() => setDownloading(false))
  }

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
          <WallpaperCanvas format={format} palette={palette} mode={mode} seed={seed} />

          <ControlTicket format={format} palette={palette} mode={mode} seed={seed}>
            <section className="space-y-5">
              <div>
                <span className={`mb-2 block ${LABEL}`}>Format</span>
                <FormatToggle value={formatId} onChange={setFormatId} />
              </div>

              <div>
                <span className={`mb-2 block ${LABEL}`}>Palette</span>
                <PaletteSwatches value={paletteId} onChange={setPaletteId} />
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
              </div>
            </section>
          </ControlTicket>
        </main>
      </div>
    </div>
  )
}

export default App
