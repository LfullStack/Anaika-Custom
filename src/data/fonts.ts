export interface FontOption {
  label: string
  value: string
  sample?: string
}

export const fontOptions: FontOption[] = [
  { label: 'DM Sans', value: '"DM Sans", sans-serif', sample: 'Aa' },
  { label: 'Syne', value: '"Syne", sans-serif', sample: 'Aa' },
  { label: 'Instrument Serif', value: '"Instrument Serif", serif', sample: 'Aa' },
  { label: 'Bebas Neue', value: '"Bebas Neue", sans-serif', sample: 'AA' },
  { label: 'Caveat', value: '"Caveat", cursive', sample: 'Aa' },
  { label: 'Georgia', value: 'Georgia, serif', sample: 'Aa' },
  { label: 'Courier', value: '"Courier New", monospace', sample: 'Aa' },
  { label: 'Arial', value: 'Arial, Helvetica, sans-serif', sample: 'Aa' },
]

export const printColors = [
  '#0b0b0c',
  '#ffffff',
  '#f2077e',
  '#e9dfce',
  '#9fbccc',
  '#d90a74',
  '#a6a29c',
  '#5a1c2b',
  '#1c4b3c',
  '#f2b544',
]
