'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import { Home, Dumbbell, Apple, ChefHat } from 'lucide-react'

const tabs = [
  { href: '/', label: 'Today', icon: Home },
  { href: '/gym', label: 'Gym', icon: Dumbbell },
  { href: '/food', label: 'Food', icon: Apple },
  { href: '/prep', label: 'Prep', icon: ChefHat },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-surface border-t border-border safe-bottom"
      style={{ boxShadow: '0 -1px 0 var(--border)' }}
    >
      <div className="max-w-md mx-auto flex items-center justify-around h-16 px-2">
        {tabs.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href
          return (
            <Link key={href} href={href} className="flex-1 flex flex-col items-center justify-center gap-1 py-2 relative">
              <motion.div
                animate={{ scale: isActive ? 1.1 : 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              >
                <Icon
                  size={22}
                  strokeWidth={isActive ? 2.2 : 1.8}
                  color={isActive ? 'var(--accent)' : 'var(--text-tertiary)'}
                />
              </motion.div>
              <span
                className="text-[10px] font-semibold"
                style={{ color: isActive ? 'var(--accent)' : 'var(--text-tertiary)' }}
              >
                {label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute -top-px left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-accent"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
