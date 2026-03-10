'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Dumbbell, CheckCircle2, Clock, XCircle, ChevronRight, RefreshCw } from 'lucide-react'
import { Card } from '@/components/Card'
import { ProgressRing } from '@/components/ProgressRing'
import { Skeleton } from '@/components/Skeleton'
import { Button } from '@/components/Button'
import { FAB } from '@/components/FAB'
import { BottomNav } from '@/components/BottomNav'
import {
  getProfile,
  getTodayFoodLog,
  getWeekSessions,
  setSessionStatus,
  sumMacros,
  type SessionStatus,
  type FoodEntry,
} from '@/lib/store'

const containerVariants: Record<string, any> = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
}

const cardVariants: Record<string, any> = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 380, damping: 30 } },
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function formatDate() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}

function getTodayKey() {
  return new Date().toISOString().split('T')[0]
}

function sourceLabel(source: FoodEntry['source']) {
  const map: Record<FoodEntry['source'], string> = {
    photo: '📸 Photo',
    label: '🏷️ Label',
    manual: '✏️ Manual',
    saved: '⭐ Saved',
    voice: '🎙️ Voice',
  }
  return map[source]
}

interface RecommendData {
  action: string
  reason: string
  ctaLabel: string
  ctaRoute: string
}

export default function TodayPage() {
  const router = useRouter()
  const [loaded, setLoaded] = useState(false)
  const [macrosExpanded, setMacrosExpanded] = useState(false)
  const [recommend, setRecommend] = useState<RecommendData | null>(null)
  const [recommendLoading, setRecommendLoading] = useState(true)
  const [todayStatus, setTodayStatus] = useState<SessionStatus>('scheduled')
  const [foodLog, setFoodLog] = useState<FoodEntry[]>([])
  const [targets, setTargets] = useState({ calories: 2400, protein: 160, carbs: 240, fat: 80 })

  useEffect(() => {
    const p = getProfile()
    if (!p.onboardingComplete) {
      router.push('/onboarding')
      return
    }
    const log = getTodayFoodLog()
    setFoodLog(log)
    setTargets(p.macroTargets)
    const sessions = getWeekSessions()
    const key = getTodayKey()
    setTodayStatus(sessions[key] ?? 'scheduled')
    setLoaded(true)
  }, [router])

  const fetchRecommend = useCallback(async () => {
    const p = getProfile()
    const log = getTodayFoodLog()
    const consumed = sumMacros(log)
    const sessions = getWeekSessions()
    const key = getTodayKey()
    const status = sessions[key] ?? 'scheduled'
    setRecommendLoading(true)
    try {
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          macrosConsumed: consumed,
          macrosTarget: p.macroTargets,
          workoutStatus: status,
          timeOfDay: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          goal: p.goal,
        }),
      })
      const json = await res.json()
      if (json.success) setRecommend(json.data)
    } catch {
      // silent fallback handled by API
    } finally {
      setRecommendLoading(false)
    }
  }, [])

  useEffect(() => {
    if (loaded) fetchRecommend()
  }, [loaded, fetchRecommend])

  const handleMarkDone = () => {
    const key = getTodayKey()
    const next: SessionStatus = todayStatus === 'done' ? 'scheduled' : 'done'
    setSessionStatus(key, next)
    setTodayStatus(next)
    fetchRecommend()
  }

  const consumed = sumMacros(foodLog)

  const gap = {
    calories: Math.max(0, targets.calories - consumed.calories),
    protein: Math.max(0, targets.protein - consumed.protein),
    carbs: Math.max(0, targets.carbs - consumed.carbs),
    fat: Math.max(0, targets.fat - consumed.fat),
  }

  const recentMeals = [...foodLog].reverse().slice(0, 3)

  const workoutIcon = () => {
    if (todayStatus === 'done') return <CheckCircle2 size={20} color="var(--success)" />
    if (todayStatus === 'missed') return <XCircle size={20} color="var(--danger)" />
    if (todayStatus === 'rescheduled') return <Clock size={20} color="var(--warning)" />
    return <Dumbbell size={20} color="var(--accent)" />
  }

  const workoutLabel: Record<SessionStatus, string> = {
    scheduled: 'Session scheduled today',
    done: 'Session complete!',
    missed: 'Session missed',
    rescheduled: 'Session rescheduled',
    rest: 'Rest day',
  }

  if (!loaded) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <div className="max-w-md mx-auto px-4 pt-12 space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-40 w-full" rounded="rounded-2xl" />
          <Skeleton className="h-20 w-full" rounded="rounded-2xl" />
          <Skeleton className="h-24 w-full" rounded="rounded-2xl" />
          <Skeleton className="h-20 w-full" rounded="rounded-2xl" />
        </div>
        <BottomNav />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-md mx-auto px-4 pt-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          className="mb-6"
        >
          <h1 className="text-2xl font-bold text-text-primary">{getGreeting()}</h1>
          <p className="text-sm text-text-tertiary mt-0.5">{formatDate()}</p>
        </motion.div>

        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
          {/* Macro Summary Card */}
          <motion.div variants={cardVariants}>
            <Card className="cursor-pointer" onClick={() => setMacrosExpanded((v) => !v)}>
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-semibold text-text-primary">Today&apos;s Macros</span>
                <motion.div
                  animate={{ rotate: macrosExpanded ? 90 : 0 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                >
                  <ChevronRight size={16} color="var(--text-tertiary)" />
                </motion.div>
              </div>
              <div className="flex justify-around">
                <ProgressRing value={consumed.calories} max={targets.calories} size={72} color="var(--macro-calories)" label={`${consumed.calories.toFixed(0)}`} sublabel="kcal" />
                <ProgressRing value={consumed.protein} max={targets.protein} size={72} color="var(--macro-protein)" label={`${consumed.protein.toFixed(0)}g`} sublabel="protein" />
                <ProgressRing value={consumed.carbs} max={targets.carbs} size={72} color="var(--macro-carbs)" label={`${consumed.carbs.toFixed(0)}g`} sublabel="carbs" />
                <ProgressRing value={consumed.fat} max={targets.fat} size={72} color="var(--macro-fat)" label={`${consumed.fat.toFixed(0)}g`} sublabel="fat" />
              </div>
              <AnimatePresence>
                {macrosExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 35 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 pt-4 border-t border-border space-y-2">
                      {[
                        { label: 'Calories', v: consumed.calories, t: targets.calories, unit: 'kcal' },
                        { label: 'Protein', v: consumed.protein, t: targets.protein, unit: 'g' },
                        { label: 'Carbs', v: consumed.carbs, t: targets.carbs, unit: 'g' },
                        { label: 'Fat', v: consumed.fat, t: targets.fat, unit: 'g' },
                      ].map((m) => (
                        <div key={m.label} className="flex items-center justify-between text-sm">
                          <span className="text-text-secondary font-medium">{m.label}</span>
                          <span className="tabular text-text-primary font-semibold">
                            {m.v.toFixed(0)}{m.unit} / {m.t}{m.unit}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>

          {/* Gap Card */}
          {(gap.calories > 50 || gap.protein > 5 || gap.carbs > 10 || gap.fat > 5) && (
            <motion.div variants={cardVariants}>
              <div className="rounded-2xl px-5 py-4" style={{ background: 'var(--accent-light)' }}>
                <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--accent)' }}>
                  Still need today
                </p>
                <p className="text-sm text-text-primary font-medium leading-relaxed">
                  {[
                    gap.protein > 5 && `${gap.protein.toFixed(0)}g protein`,
                    gap.calories > 50 && `${gap.calories.toFixed(0)} kcal`,
                    gap.carbs > 10 && `${gap.carbs.toFixed(0)}g carbs`,
                    gap.fat > 5 && `${gap.fat.toFixed(0)}g fat`,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
            </motion.div>
          )}

          {/* Workout Card */}
          <motion.div variants={cardVariants}>
            <Card>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {workoutIcon()}
                  <div>
                    <p className="text-sm font-semibold text-text-primary">{workoutLabel[todayStatus]}</p>
                    <p className="text-xs text-text-tertiary mt-0.5">
                      {todayStatus === 'done' ? 'Great work today!' : 'Tap to mark as done'}
                    </p>
                  </div>
                </div>
                {todayStatus !== 'rest' && (
                  <Button
                    variant={todayStatus === 'done' ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={handleMarkDone}
                  >
                    {todayStatus === 'done' ? 'Undo' : 'Done'}
                  </Button>
                )}
              </div>
            </Card>
          </motion.div>

          {/* AI Recommendation Card */}
          <motion.div variants={cardVariants}>
            <div className="rounded-2xl p-5" style={{ background: 'linear-gradient(135deg, #5B6EF5 0%, #7C8CF8 100%)', boxShadow: '0 4px 20px rgba(91,110,245,0.35)' }}>
              <div className="flex items-start gap-3">
                <div className="rounded-xl p-2 flex-shrink-0" style={{ background: 'rgba(255,255,255,0.18)' }}>
                  <Sparkles size={18} color="white" />
                </div>
                <div className="flex-1 min-w-0">
                  {recommendLoading ? (
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-36" />
                      <Skeleton className="h-3 w-48" />
                    </div>
                  ) : recommend ? (
                    <>
                      <p className="text-sm font-semibold text-white">{recommend.action}</p>
                      <p className="text-xs mt-1 leading-relaxed" style={{ color: 'rgba(255,255,255,0.82)' }}>
                        {recommend.reason}
                      </p>
                      <div className="flex items-center justify-between mt-3">
                        <button
                          className="h-9 px-4 text-sm rounded-full font-semibold"
                          style={{ background: 'white', color: 'var(--accent)' }}
                          onClick={() => router.push(recommend.ctaRoute)}
                        >
                          {recommend.ctaLabel}
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); fetchRecommend() }}
                          className="p-1.5 rounded-full"
                          style={{ background: 'rgba(255,255,255,0.15)' }}
                        >
                          <RefreshCw size={14} color="white" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-white">Keep going — you&apos;re on track today.</p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Recent Meals */}
          {recentMeals.length > 0 && (
            <motion.div variants={cardVariants}>
              <Card>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-text-primary">Recent meals</span>
                  <button className="text-xs font-semibold" style={{ color: 'var(--accent)' }} onClick={() => router.push('/food')}>
                    See all
                  </button>
                </div>
                <div className="space-y-3">
                  {recentMeals.map((entry) => (
                    <div key={entry.id} className="flex items-center justify-between">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-text-primary truncate">{entry.name}</p>
                        <p className="text-xs text-text-tertiary mt-0.5">
                          {sourceLabel(entry.source)} · {new Date(entry.timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 ml-3 flex-shrink-0">
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>
                          {entry.calories.toFixed(0)} kcal
                        </span>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: '#FFF7ED', color: '#F97316' }}>
                          {entry.protein.toFixed(1)}g P
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          )}

          {/* Empty state */}
          {recentMeals.length === 0 && (
            <motion.div variants={cardVariants}>
              <div className="rounded-2xl border-2 border-dashed border-border p-8 text-center">
                <p className="text-sm font-medium text-text-secondary">No meals logged yet today</p>
                <p className="text-xs text-text-tertiary mt-1">Tap + Log Food to get started</p>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>

      <FAB onClick={() => router.push('/food')} label="Log Food" />
      <BottomNav />
    </div>
  )
}
