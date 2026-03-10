'use client'
import { motion, HTMLMotionProps } from 'framer-motion'

interface CardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode
  className?: string
  hoverable?: boolean
}

export function Card({ children, className = '', hoverable = false, ...props }: CardProps) {
  return (
    <motion.div
      className={`bg-surface rounded-lg p-5 shadow-sm ${className}`}
      whileHover={hoverable ? { y: -2, boxShadow: 'var(--shadow-md-val)' } : undefined}
      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
      {...props}
    >
      {children}
    </motion.div>
  )
}
