'use client'
import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'

interface FABProps {
  onClick: () => void
  label?: string
}

export function FAB({ onClick, label }: FABProps) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.92 }}
      whileHover={{ scale: 1.04 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className="fixed bottom-24 right-5 z-40 flex items-center gap-2 bg-accent text-white rounded-full shadow-lg font-semibold text-sm"
      style={{ boxShadow: '0 4px 20px rgba(91,110,245,0.4)', padding: label ? '12px 20px 12px 14px' : '16px' }}
    >
      <Plus size={20} strokeWidth={2.5} />
      {label && <span>{label}</span>}
    </motion.button>
  )
}
