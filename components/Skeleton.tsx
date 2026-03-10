'use client'
import { motion } from 'framer-motion'

interface SkeletonProps {
  className?: string
  rounded?: string
}

export function Skeleton({ className = '', rounded = 'rounded-md' }: SkeletonProps) {
  return (
    <motion.div
      className={`bg-surface-3 ${rounded} ${className}`}
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
    />
  )
}
