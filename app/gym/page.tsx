'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, XCircle, Clock, RotateCcw, Minus, Flame, AlertTriangle, X } from 'lucide-react'
import { Card } from '@/components/Card'
import { ProgressBar } from '@/components/ProgressBar'
import { BottomNav } from '@/components/BottomNav'
import {
  getProfile,
  getWeekSessions,
  setSessionStatus,
  type SessionStatus,
  type WeekSessions,
} from '@/lib/store'

const containerVariants: Record<string, any> = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
}

const cardVariants: Record<string, any> = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 380, damping: 30 } },
}

const STATUS_CYCLE: SessionStatus[] = ['scheduled', 'done', 'missed', 'rescheduled', 'rest']

function cycleStatus(current: SessionStatus): SessionStatus {
  const idx = STATUS_CYCLE.indexOf(current)
  return STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length]
}

function getWeekDays(): { key: string; label: string; dayShort: string; dayNum: number }[] {
  const today = new Date()
  const dow = today.getDay() // 0=Sun
  // Start from Monday of current week
  const monday = new Date(today)
  monday.setDate(today.getDate() - ((dow === 0 ? 7 : dow) - 1))

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return {
      key: d.toISOString().split('T')[0],
      label: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
      dayShort: ['M', 'T', 'W', 'T', 'F', 'S', 'S'][i],
      dayNum: d.getDate(),
    }
  })
}

function getWeekKey(offset = 0): string {
  const today = new Date()
  const dow = today.getDay()
  const monday = new Date(today)
  monday.setDate(today.getDate() - ((dow === 0 ? 7 : dow) - 1) + offset * 7)
  return monday.toISOString().split('T')[0]
}

function getWeekCompletion(sessions: WeekSessions, weekOffset: number, target: number): number {
  const today = new Date()
  const dow = today.getDay()
  const monday = new Date(today)
  monday.setDate(today.getDate() - ((dow === 0 ? 7 : dow) - 1) + weekOffset * 7)

  let done = 0
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    const key = d.toISOString().split('T')[0]
    if (sessions[key] === 'done') done++
  }
  return target > 0 ? Math.min(done / target, 1) : 0
}

function StatusIcon({ status, size = 20 }: { status: SessionStatus; size?: number }) {
  if (status === 'done') return <CheckCircle2 size={size} color="var(--success)" />
  if (status === 'missed') return <XCircle size={size} color="var(--danger)" />
  if (status === 'rescheduled') return <RotateCcw size={size} color="var(--warning)" />
  if (status === 'rest') return <Minus size={size} color="var(--text-tertiary)" />
  return <Clock size={size} color="var(--accent)" strokeWidth={1.8} />
}

function statusBg(status: SessionStatus): string {
  if (status === 'done') return 'var(--success-light)'
  if (status === 'missed') return 'var(--danger-light)'
  if (status === 'rescheduled') return 'var(--warning-light)'
  if (status === 'rest') return 'var(--surface-2)'
  return 'var(--accent-light)'
}

export default function GymPage() {
  const [sessions, setSessions] = useState<WeekSessions>({})
  const [target, setTarget] = useState(4)
  const [streak, setStreak] = useState(0)
  const [dismissedRecovery, setDismissedRecovery] = useState<string[]>([])

  const weekDays = getWeekDays()
  const todayKey = new Date().toISOString().split('T')[0]

  useEffect(() => {
    const p = getProfile()
    setTarget(p.weeklyWorkoutTarget)
    setSessions(getWeekSessions())
    // Simple streak: check past 8 weeks
    const allSessions = getWeekSessions()
    let s = 0
    for (let w = -1; w >= -8; w--) {
      const pct = getWeekCompletion(allSessions, w, p.weeklyWorkoutTarget)
      if (pct >= 1) s++
      else break
    }
    setStreak(s)
  }, [])

  const handleDayTap = (key: string) => {
    const current = sessions[key] ?? 'scheduled'
    const next = cycleStatus(current)
    setSessionStatus(key, next)
    setSessions({ ...sessions, [key]: next })
  }

  const doneDays = weekDays.filter((d) => sessions[d.key] === 'done').length
  const missedDays = weekDays.filter((d) => sessions[d.key] === 'missed' && !dismissedRecovery.includes(d.key))

  // Recovery suggestion
  const restDays = weekDays.filter((d) => sessions[d.key] === 'rest' || (!sessions[d.key] && d.key > todayKey))
  const hasRecoverySlot = restDays.length > 0

  // 8-week heatmap
  const heatmapWeeks = Array.from({ length: 8 }, (_, i) => {
    const offset = -(7 - i)
    return getWeekCompletion(sessions, offset, target)
  })

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-md mx-auto px-4 pt-12">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          className="mb-6"
        >
          <h1 className="text-2xl font-bold text-text-primary">Gym Tracker</h1>
          <p className="text-sm text-text-tertiary mt-0.5">This week</p>
        </motion.div>

        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
          {/* Week Strip */}
          <motion.div variants={cardVariants}>
            <Card>
              <div className="flex justify-around gap-1">
                {weekDays.map((day) => {
                  const status = sessions[day.key] ?? 'scheduled'
                  const isToday = day.key === todayKey
                  const isFuture = day.key > todayKey
                  return (
                    <motion.button
                      key={day.key}
                      onClick={() => handleDayTap(day.key)}
                      whileTap={{ scale: 0.88 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      className="flex flex-col items-center gap-1.5 flex-1 py-2 rounded-xl relative"
                      style={{
                        background: statusBg(status),
                        opacity: isFuture && status === 'scheduled' ? 0.5 : 1,
                      }}
                    >
                      <span className="text-[10px] font-semibold text-text-tertiary">{day.label}</span>
                      <StatusIcon status={status} size={18} />
                      <span
                        className="text-xs font-bold tabular"
                        style={{ color: isToday ? 'var(--accent)' : 'var(--text-secondary)' }}
                      >
                        {day.dayNum}
                      </span>
                      {isToday && (
                        <div
                          className="absolute -bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                          style={{ background: 'var(--accent)' }}
                        />
                      )}
                    </motion.button>
                  )
                })}
              </div>
            </Card>
          </motion.div>

          {/* Weekly Progress */}
          <motion.div variants={cardVariants}>
            <Card>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-semibold text-text-primary">Weekly Progress</p>
                  <p className="text-2xl font-bold text-text-primary mt-1 tabular">
                    {doneDays} <span className="text-text-tertiary text-base font-medium">/ {target} sessions</span>
                  </p>
                </div>
                {doneDays >= target && (
                  <div className="rounded-2xl px-3 py-1.5" style={{ background: 'var(--success-light)' }}>
                    <span className="text-xs font-semibold" style={{ color: 'var(--success)' }}>Target met! 🎉</span>
                  </div>
                )}
              </div>
              <ProgressBar
                value={doneDays}
                max={target}
                color="var(--success)"
                height={10}
              />
            </Card>
          </motion.div>

          {/* Streak Card */}
          <motion.div variants={cardVariants}>
            <Card>
              <div className="flex items-center gap-4">
                <div
                  className="rounded-2xl p-4 flex-shrink-0"
                  style={{ background: streak > 0 ? '#FFF7ED' : 'var(--surface-2)' }}
                >
                  <Flame size={28} color={streak > 0 ? '#F97316' : 'var(--text-tertiary)'} />
                </div>
                <div>
                  <p className="text-3xl font-bold tabular text-text-primary">{streak}</p>
                  <p className="text-sm text-text-secondary mt-0.5">
                    {streak === 0 ? 'No streak yet' : streak === 1 ? '1 week streak' : `${streak} week streak`}
                  </p>
                  <p className="text-xs text-text-tertiary mt-0.5">Consecutive weeks at target</p>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Miss Recovery Card */}
          <AnimatePresence>
            {missedDays.length > 0 && hasRecoverySlot && (
              <motion.div
                variants={cardVariants}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              >
                <Card style={{ background: 'var(--warning-light)', boxShadow: 'none' }}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <AlertTriangle size={18} color="var(--warning)" className="flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-text-primary">Recovery suggestion</p>
                        <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                          You missed {missedDays.length} session{missedDays.length > 1 ? 's' : ''} this week.{' '}
                          {restDays[0]
                            ? `Add a session on ${weekDays.find((d) => d.key === restDays[0].key)?.label ?? 'an open day'} to stay on track.`
                            : 'Consider adding a makeup session.'}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setDismissedRecovery((prev) => [...prev, ...missedDays.map((d) => d.key)])}
                      className="flex-shrink-0 p-1"
                    >
                      <X size={16} color="var(--text-tertiary)" />
                    </button>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 8-Week Heatmap */}
          <motion.div variants={cardVariants}>
            <Card>
              <p className="text-sm font-semibold text-text-primary mb-3">Past 8 weeks</p>
              <div className="flex items-end gap-2">
                {heatmapWeeks.map((pct, i) => {
                  const opacity = 0.15 + pct * 0.85
                  const height = 8 + pct * 32
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <motion.div
                        className="w-full rounded-lg"
                        style={{
                          height,
                          background: pct >= 1 ? 'var(--success)' : pct > 0 ? `rgba(91,110,245,${opacity})` : 'var(--surface-3)',
                        }}
                        initial={{ height: 0 }}
                        animate={{ height }}
                        transition={{ type: 'spring', stiffness: 200, damping: 25, delay: i * 0.04 }}
                      />
                      <span className="text-[9px] text-text-tertiary font-medium">W{i + 1}</span>
                    </div>
                  )
                })}
                <div className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-full rounded-lg border-2"
                    style={{ height: 8 + (doneDays / Math.max(target, 1)) * 32, borderColor: 'var(--accent)', background: 'var(--accent-light)' }}
                  />
                  <span className="text-[9px] font-semibold" style={{ color: 'var(--accent)' }}>Now</span>
                </div>
              </div>
              <div className="flex items-center gap-3 mt-3 pt-3 border-t border-border">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm" style={{ background: 'var(--success)' }} />
                  <span className="text-xs text-text-tertiary">Target met</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm" style={{ background: 'rgba(91,110,245,0.5)' }} />
                  <span className="text-xs text-text-tertiary">Partial</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm" style={{ background: 'var(--surface-3)' }} />
                  <span className="text-xs text-text-tertiary">No sessions</span>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Status Legend */}
          <motion.div variants={cardVariants}>
            <Card style={{ background: 'var(--surface-2)', boxShadow: 'none' }}>
              <p className="text-xs font-semibold text-text-tertiary mb-2 uppercase tracking-wide">Tap a day to cycle status</p>
              <div className="flex flex-wrap gap-2">
                {([
                  { s: 'scheduled' as SessionStatus, label: 'Scheduled' },
                  { s: 'done' as SessionStatus, label: 'Done' },
                  { s: 'missed' as SessionStatus, label: 'Missed' },
                  { s: 'rescheduled' as SessionStatus, label: 'Rescheduled' },
                  { s: 'rest' as SessionStatus, label: 'Rest' },
                ] as { s: SessionStatus; label: string }[]).map(({ s, label }) => (
                  <div key={s} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ background: statusBg(s) }}>
                    <StatusIcon status={s} size={12} />
                    <span className="text-xs font-medium text-text-secondary">{label}</span>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </motion.div>
      </div>
      <BottomNav />
    </div>
  )
}
