'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera, Tag, PenLine, Star, Trash2, X, Check, ChevronRight } from 'lucide-react'
import { Card } from '@/components/Card'
import { ProgressRing } from '@/components/ProgressRing'
import { Button } from '@/components/Button'
import { FAB } from '@/components/FAB'
import { BottomNav } from '@/components/BottomNav'
import { Skeleton } from '@/components/Skeleton'
import {
  getProfile,
  getTodayFoodLog,
  addFoodEntry,
  removeFoodEntry,
  getFavorites,
  addFavorite,
  removeFavorite,
  sumMacros,
  type FoodEntry,
  type FavoriteMeal,
} from '@/lib/store'

const containerVariants: Record<string, any> = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
}

const itemVariants: Record<string, any> = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 380, damping: 30 } },
}

type LogMethod = 'photo' | 'label' | 'manual' | 'favorites' | null

interface ManualForm {
  name: string
  calories: string
  protein: string
  carbs: string
  fat: string
  saveAsFav: boolean
}

function MacroChip({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <span
      className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
      style={{ background: `${color}18`, color }}
    >
      {value.toFixed(0)}{label === 'kcal' ? '' : 'g'} {label}
    </span>
  )
}

function sourceLabel(source: FoodEntry['source']) {
  const map: Record<FoodEntry['source'], string> = {
    photo: '📸', label: '🏷️', manual: '✏️', saved: '⭐', voice: '🎙️',
  }
  return map[source]
}

export default function FoodPage() {
  const router = useRouter()
  const [loaded, setLoaded] = useState(false)
  const [foodLog, setFoodLog] = useState<FoodEntry[]>([])
  const [favorites, setFavorites] = useState<FavoriteMeal[]>([])
  const [targets, setTargets] = useState({ calories: 2400, protein: 160, carbs: 240, fat: 80 })
  const [logMethod, setLogMethod] = useState<LogMethod>(null)
  const [manualForm, setManualForm] = useState<ManualForm>({
    name: '', calories: '', protein: '', carbs: '', fat: '', saveAsFav: false,
  })
  const [manualError, setManualError] = useState('')

  useEffect(() => {
    const p = getProfile()
    setTargets(p.macroTargets)
    setFoodLog(getTodayFoodLog())
    setFavorites(getFavorites())
    setLoaded(true)
  }, [])

  const refreshLog = () => {
    setFoodLog(getTodayFoodLog())
    setFavorites(getFavorites())
  }

  const handleDelete = (id: string) => {
    removeFoodEntry(id)
    refreshLog()
  }

  const handleFavDelete = (id: string) => {
    removeFavorite(id)
    refreshLog()
  }

  const handleRelogFav = (fav: FavoriteMeal) => {
    const entry: FoodEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: fav.name,
      calories: fav.calories,
      protein: fav.protein,
      carbs: fav.carbs,
      fat: fav.fat,
      timestamp: Date.now(),
      source: 'saved',
    }
    addFoodEntry(entry)
    refreshLog()
  }

  const handleManualSubmit = () => {
    if (!manualForm.name.trim()) { setManualError('Name is required'); return }
    const cal = parseFloat(manualForm.calories)
    if (isNaN(cal) || cal < 0) { setManualError('Enter a valid calorie amount'); return }

    const entry: FoodEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: manualForm.name.trim(),
      calories: cal,
      protein: parseFloat(manualForm.protein) || 0,
      carbs: parseFloat(manualForm.carbs) || 0,
      fat: parseFloat(manualForm.fat) || 0,
      timestamp: Date.now(),
      source: 'manual',
    }
    if (manualForm.saveAsFav) {
      addFavorite({ id: entry.id, name: entry.name, calories: entry.calories, protein: entry.protein, carbs: entry.carbs, fat: entry.fat })
    }
    addFoodEntry(entry)
    setLogMethod(null)
    setManualForm({ name: '', calories: '', protein: '', carbs: '', fat: '', saveAsFav: false })
    setManualError('')
    refreshLog()
  }

  const consumed = sumMacros(foodLog)

  if (!loaded) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <div className="max-w-md mx-auto px-4 pt-12 space-y-4">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-24 w-full" rounded="rounded-2xl" />
          <Skeleton className="h-16 w-full" rounded="rounded-2xl" />
          <Skeleton className="h-16 w-full" rounded="rounded-2xl" />
        </div>
        <BottomNav />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-md mx-auto px-4 pt-12">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          className="mb-6"
        >
          <h1 className="text-2xl font-bold text-text-primary">Food Log</h1>
          <p className="text-sm text-text-tertiary mt-0.5">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </motion.div>

        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
          {/* Mini Macro Summary */}
          <motion.div variants={itemVariants}>
            <Card>
              <div className="flex justify-around">
                <ProgressRing value={consumed.calories} max={targets.calories} size={60} color="var(--macro-calories)" label={`${consumed.calories.toFixed(0)}`} sublabel="kcal" />
                <ProgressRing value={consumed.protein} max={targets.protein} size={60} color="var(--macro-protein)" label={`${consumed.protein.toFixed(0)}g`} sublabel="protein" />
                <ProgressRing value={consumed.carbs} max={targets.carbs} size={60} color="var(--macro-carbs)" label={`${consumed.carbs.toFixed(0)}g`} sublabel="carbs" />
                <ProgressRing value={consumed.fat} max={targets.fat} size={60} color="var(--macro-fat)" label={`${consumed.fat.toFixed(0)}g`} sublabel="fat" />
              </div>
            </Card>
          </motion.div>

          {/* Favorites */}
          {favorites.length > 0 && (
            <motion.div variants={itemVariants}>
              <div className="flex items-center justify-between mb-2 px-1">
                <p className="text-sm font-semibold text-text-primary">Quick Add Favorites</p>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {favorites.map((fav) => (
                  <motion.div
                    key={fav.id}
                    className="flex-shrink-0 rounded-2xl p-3 flex flex-col gap-1"
                    style={{ background: 'var(--surface)', boxShadow: 'var(--shadow-sm-val)', minWidth: 120 }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-text-primary truncate max-w-[80px]">{fav.name}</p>
                      <button onClick={() => handleFavDelete(fav.id)} className="flex-shrink-0">
                        <X size={12} color="var(--text-tertiary)" />
                      </button>
                    </div>
                    <p className="text-xs text-text-tertiary">{fav.calories.toFixed(0)} kcal</p>
                    <button
                      className="mt-1 h-7 rounded-full text-xs font-semibold"
                      style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}
                      onClick={() => handleRelogFav(fav)}
                    >
                      + Add
                    </button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Today's Log */}
          <motion.div variants={itemVariants}>
            <div className="flex items-center justify-between mb-2 px-1">
              <p className="text-sm font-semibold text-text-primary">Today&apos;s entries</p>
              <span className="text-xs text-text-tertiary">{foodLog.length} items</span>
            </div>
            {foodLog.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-border p-8 text-center">
                <p className="text-sm font-medium text-text-secondary">No food logged yet</p>
                <p className="text-xs text-text-tertiary mt-1">Tap + to add your first meal</p>
              </div>
            ) : (
              <div className="space-y-2">
                <AnimatePresence>
                  {[...foodLog].reverse().map((entry) => (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 8, height: 0 }}
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    >
                      <Card className="!p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm">{sourceLabel(entry.source)}</span>
                              <p className="text-sm font-semibold text-text-primary truncate">{entry.name}</p>
                            </div>
                            <p className="text-xs text-text-tertiary mt-0.5">
                              {new Date(entry.timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                            </p>
                            <div className="flex flex-wrap gap-1 mt-2">
                              <MacroChip label="kcal" value={entry.calories} color="var(--macro-calories)" />
                              <MacroChip label="P" value={entry.protein} color="var(--macro-protein)" />
                              <MacroChip label="C" value={entry.carbs} color="var(--macro-carbs)" />
                              <MacroChip label="F" value={entry.fat} color="var(--macro-fat)" />
                            </div>
                          </div>
                          <button
                            onClick={() => handleDelete(entry.id)}
                            className="p-1.5 rounded-lg flex-shrink-0"
                            style={{ background: 'var(--danger-light)' }}
                          >
                            <Trash2 size={14} color="var(--danger)" />
                          </button>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        </motion.div>
      </div>

      {/* Log Method Modal */}
      <AnimatePresence>
        {logMethod === null ? null : logMethod === 'manual' ? (
          <motion.div
            key="manual-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center"
            style={{ background: 'rgba(0,0,0,0.4)' }}
            onClick={(e) => e.target === e.currentTarget && setLogMethod(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 35 }}
              className="w-full max-w-md rounded-t-3xl p-6 pb-10"
              style={{ background: 'var(--surface)' }}
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-base font-bold text-text-primary">Manual Entry</h3>
                <button onClick={() => setLogMethod(null)}>
                  <X size={20} color="var(--text-tertiary)" />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-text-secondary mb-1 block">Food name *</label>
                  <input
                    type="text"
                    value={manualForm.name}
                    onChange={(e) => setManualForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Chicken breast 200g"
                    className="w-full rounded-xl px-4 py-3 text-sm text-text-primary outline-none"
                    style={{ background: 'var(--surface-2)', border: '1.5px solid var(--border)' }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { key: 'calories', label: 'Calories (kcal) *', placeholder: '350' },
                    { key: 'protein', label: 'Protein (g)', placeholder: '30' },
                    { key: 'carbs', label: 'Carbs (g)', placeholder: '20' },
                    { key: 'fat', label: 'Fat (g)', placeholder: '12' },
                  ].map(({ key, label, placeholder }) => (
                    <div key={key}>
                      <label className="text-xs font-semibold text-text-secondary mb-1 block">{label}</label>
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        value={manualForm[key as keyof typeof manualForm] as string}
                        onChange={(e) => setManualForm((f) => ({ ...f, [key]: e.target.value }))}
                        placeholder={placeholder}
                        className="w-full rounded-xl px-4 py-3 text-sm text-text-primary outline-none tabular"
                        style={{ background: 'var(--surface-2)', border: '1.5px solid var(--border)' }}
                      />
                    </div>
                  ))}
                </div>
                {manualError && <p className="text-xs text-danger font-medium">{manualError}</p>}
                {/* Save as favorite toggle */}
                <button
                  onClick={() => setManualForm((f) => ({ ...f, saveAsFav: !f.saveAsFav }))}
                  className="flex items-center gap-2.5 w-full py-2"
                >
                  <div
                    className="w-5 h-5 rounded-md flex items-center justify-center"
                    style={{ background: manualForm.saveAsFav ? 'var(--accent)' : 'var(--surface-3)', border: `1.5px solid ${manualForm.saveAsFav ? 'var(--accent)' : 'var(--border)'}` }}
                  >
                    {manualForm.saveAsFav && <Check size={12} color="white" strokeWidth={3} />}
                  </div>
                  <span className="text-sm text-text-secondary font-medium flex items-center gap-1.5">
                    <Star size={14} color="var(--warning)" /> Save as favorite
                  </span>
                </button>
                <Button className="w-full" onClick={handleManualSubmit}>
                  Add to Log
                </Button>
              </div>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="method-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center"
            style={{ background: 'rgba(0,0,0,0.4)' }}
            onClick={(e) => e.target === e.currentTarget && setLogMethod(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 35 }}
              className="w-full max-w-md rounded-t-3xl p-6 pb-10"
              style={{ background: 'var(--surface)' }}
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-base font-bold text-text-primary">Log Food</h3>
                <button onClick={() => setLogMethod(null)}>
                  <X size={20} color="var(--text-tertiary)" />
                </button>
              </div>
              <div className="space-y-3">
                {[
                  {
                    id: 'photo' as LogMethod,
                    icon: <Camera size={24} color="var(--accent)" />,
                    title: 'Photo Analysis',
                    desc: 'Take a photo — AI estimates macros',
                    bg: 'var(--accent-light)',
                    action: () => router.push('/food/log'),
                  },
                  {
                    id: 'label' as LogMethod,
                    icon: <Tag size={24} color="#10B981" />,
                    title: 'Scan Nutrition Label',
                    desc: 'Read exact values from packaging',
                    bg: '#ECFDF5',
                    action: () => router.push('/food/log?mode=label'),
                  },
                  {
                    id: 'manual' as LogMethod,
                    icon: <PenLine size={24} color="var(--warning)" />,
                    title: 'Manual Entry',
                    desc: 'Type name and macros directly',
                    bg: 'var(--warning-light)',
                    action: () => setLogMethod('manual'),
                  },
                ].map((opt) => (
                  <motion.button
                    key={opt.id}
                    whileTap={{ scale: 0.97 }}
                    onClick={opt.action}
                    className="w-full flex items-center gap-4 rounded-2xl p-4"
                    style={{ background: 'var(--surface-2)' }}
                  >
                    <div className="rounded-xl p-3 flex-shrink-0" style={{ background: opt.bg }}>
                      {opt.icon}
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-semibold text-text-primary">{opt.title}</p>
                      <p className="text-xs text-text-tertiary mt-0.5">{opt.desc}</p>
                    </div>
                    <ChevronRight size={16} color="var(--text-tertiary)" />
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <FAB onClick={() => setLogMethod('select' as LogMethod)} label="Log Food" />
      <BottomNav />
    </div>
  )
}
