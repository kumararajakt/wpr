export interface Format {
  id: string
  label: string
  w: number
  h: number
}

export const FORMATS: Format[] = [
  { id: 'desktop4k', label: 'Desktop 4K', w: 3840, h: 2160 },
  { id: 'ultrawide', label: 'Ultrawide', w: 3440, h: 1440 },
  { id: 'iphone', label: 'iPhone', w: 1290, h: 2796 },
  { id: 'tablet', label: 'Tablet', w: 2048, h: 2732 },
]
