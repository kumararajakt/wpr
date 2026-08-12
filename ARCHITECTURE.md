# WLLPR — Architecture

Concluded design for the React rebuild. Source of truth: `features.md`, `todo.md`.

## Core Principle

`drawWallpaper(ctx, w, h, palette, mode, seed)` is a **pure function** with no DOM
dependencies. All blob positions/sizes are **normalized (0–1)** and scaled to `w`/`h`.
Preview and full-res export call the same function with different canvas dimensions,
so the composition always matches.

## Layers

```
src/
  lib/            # pure, testable, no DOM
    rng.ts        # mulberry32 seeded RNG
    color.ts      # hexToRgb, lighten, mix helpers
    palettes.ts   # typed Palette { id, name, colors: [2 blob, mid, base] }
    formats.ts    # typed Format { id, label, w, h }
    noise.ts      # cached grain tile (generated once, reused across frames)
    generator.ts  # drawWallpaper(): bg gradient → blobs → vignette → grain
    seed.ts       # random 4-digit seed + formatting
  components/
    WallpaperCanvas   # <canvas> + useRef, redraws via useEffect on state change
    ControlTicket     # perforated-edge panel wrapping controls
    FormatToggle      # segmented control (Desktop 4K / iPhone)
    ModeToggle        # segmented control (Escuro / Claro)
    PaletteSwatches   # clickable swatches, active state
    SeedDisplay       # monospace seed readout
    GenerateButton    # reseeds + re-renders
    DownloadButton    # offscreen full-res canvas → toBlob → <a download>
  App.tsx        # owns { format, palette, mode, seed }; wires everything
```

## State

Local `useState` in `App` — no reducer, no backend.

```
{ format: FormatKey, palette: PaletteKey, mode: 'escuro' | 'claro', seed: number }
```

- `generate()` → new random 4-digit seed.
- `download()` → offscreen canvas at exact format resolution → `canvas.toBlob` →
  trigger `<a download>` with `wllpr-{format}-{seed}.png`.

## Canvas Sizing

- **Preview**: CSS pixels × devicePixelRatio, capped ~1280px wide. Canvas element
  sized to the format's aspect ratio. Capped resolution keeps re-renders fast.
- **Export**: hidden/offscreen canvas at exact target resolution (e.g. 3840×2160).
  Same `drawWallpaper` call — normalized drawing guarantees identical composition.

## Rendering Pipeline (`drawWallpaper`)

1. Fill base gradient background (dark or light, derived from palette base color).
2. Draw 5–6 radial-gradient blobs at random normalized positions/sizes/alphas
   (palette accent colors), `screen` blend in dark mode, `multiply` in light mode.
3. Radial vignette (stronger in dark mode).
4. Overlay cached noise tile (`overlay` dark / `soft-light` light).

## Styling

Tailwind CSS v4 via `@theme` tokens in `src/index.css`:

- Dark photo-lab shell (independent of wallpaper's own dark/light mode).
- Fonts: Space Grotesk (display/logo), Inter (UI body), JetBrains Mono (labels/seed).
- Perforated edge on `ControlTicket` (dashed border + notch effect).

## Output

- PNG only, generated client-side (canvas → blob → download), no backend.
- Filename: `wllpr-{format}-{seed}.png`.
