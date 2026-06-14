import * as Slider from '@radix-ui/react-slider'

interface SliderInputProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  label?: string
}

export function SliderInput({ value, onChange, min = 0, max = 100, step = 1, label }: SliderInputProps) {
  return (
    <div className="space-y-2">
      {label && (
        <div className="flex justify-between items-center">
          <span className="text-xs text-[var(--text-secondary)]">{label}</span>
          <span className="font-mono text-xs text-[var(--accent-green)]">{value}</span>
        </div>
      )}
      <Slider.Root value={[value]} onValueChange={([v]) => onChange(v)} min={min} max={max} step={step}
        className="relative flex items-center w-full h-5 touch-none select-none">
        <Slider.Track className="bg-white/8 relative grow rounded-full h-1">
          <Slider.Range className="absolute bg-[var(--accent-green)] rounded-full h-full" />
        </Slider.Track>
        <Slider.Thumb className="block w-4 h-4 bg-white rounded-full shadow-md hover:scale-110 transition-transform focus:outline-none focus:ring-2 focus:ring-[var(--accent-green)]/40" />
      </Slider.Root>
    </div>
  )
}
