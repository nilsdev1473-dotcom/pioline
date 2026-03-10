'use client'
import { motion } from 'framer-motion'

interface ProgressBarProps {
  value: number
  max: number
  color?: string
  height?: number
  className?: string
  showLabel?: boolean
}

export function ProgressBar({ value, max, color = 'var(--accent)', height = 8, className = '', showLabel = false }: ProgressBarProps) {
  const pct = Math.min((value / Math.max(max, 1)) * 100, 100)
  const isOver = value > max

  return (
    <div className={className}>
      <div className="w-full rounded-full overflow-hidden" style={{ height, background: 'var(--surface-3)' }}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: isOver ? 'var(--danger)' : color }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between mt-1">
          <span className="text-xs text-text-tertiary tabular">{value}</span>
          <span className="text-xs text-text-tertiary tabular">{max}</span>
        </div>
      )}
    </div>
  )
}
