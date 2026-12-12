import { Minus, Plus } from 'lucide-react'

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  label?: string
  compact?: boolean
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 10,
  label = 'Cantidad',
  compact,
}: QuantityStepperProps) {
  return (
    <div className={`quantity ${compact ? 'quantity--compact' : ''}`} role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Disminuir cantidad"
      >
        <Minus size={14} />
      </button>
      <span aria-live="polite">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Aumentar cantidad"
      >
        <Plus size={14} />
      </button>
    </div>
  )
}
