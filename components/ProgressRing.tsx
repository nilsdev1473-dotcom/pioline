'use client'
import { motion } from 'framer-motion'

interface ProgressRingProps {
  value: number
  max: number
  size?: number
  strokeWidth?: number
  color?: string
  label?: string
  sublabel?: string
  className?: string
}

export function ProgressRing({
  value,
  max,
  size = 72,
  strokeWidth = 6,
  color = 'var(--accent)',
  label,
  sublabel,
  className = '',
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const pct = Math.min(value / Math.max(max, 1), 1)
  const offset = circumference * (1 - pct)
  const isOver = value > max

  return (
    <div className={`flex flex-col items-center gap-1 ${className}`}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--surface-3)"
            strokeWidth={strokeWidth}
          />
          {/* Fill */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={isOver ? 'var(--danger)' : color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ type: 'spring', stiffness: 80, damping: 20, duration: 1 }}
          />
        </svg>
        {label && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-sm font-bold tabular" style={{ color: isOver ? 'var(--danger)' : 'var(--text-primary)' }}>
              {label}
            </span>
          </div>
        )}
      </div>
      {sublabel && (
        <span className="text-xs font-medium" style={{ color: 'var(--text-tertiary)' }}>
          {sublabel}
        </span>
      )}
    </div>
  )
}
