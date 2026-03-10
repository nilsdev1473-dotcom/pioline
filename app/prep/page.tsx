'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChefHat, Loader2, RefreshCw, Clock, ShoppingCart, Calendar, Zap, ChevronDown, ChevronUp } from 'lucide-react'
import { Card } from '@/components/Card'
import { Button } from '@/components/Button'
import { BottomNav } from '@/components/BottomNav'
import { getProfile } from '@/lib/store'

const containerVariants: Record<string, any> = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
}

const cardVariants: Record<string, any> = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 380, damping: 30 } },
}

interface Meal {
  name: string
  prepTime: string
  calories: number
  protein: number
  carbs: number
  fat: number
  servings: number
  instructions: string
}

interface GroceryList {
  protein: string[]
  produce: string[]
  pantry: string[]
  dairy: string[]
}

interface PrepScheduleItem {
  day: string
  duration: string
  tasks: string[]
}

interface MealPlan {
  breakfasts: Meal[]
  lunches: Meal[]
  dinners: Meal[]
  snacks: Meal[]
  groceryList: GroceryList
  prepSchedule: PrepScheduleItem[]
  totalPrepTime: string
  weeklyEstimate: { calories: number; protein: number }
}

function MealCard({ meal }: { meal: Meal }) {
  return (
    <Card className="!p-4" hoverable>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-text-primary">{meal.name}</p>
          <div className="flex items-center gap-2 mt-1">
            <Clock size={12} color="var(--text-tertiary)" />
            <span className="text-xs text-text-tertiary">{meal.prepTime}</span>
            <span className="text-xs text-text-tertiary">· {meal.servings} serving{meal.servings !== 1 ? 's' : ''}</span>
          </div>
          <p className="text-xs text-text-secondary mt-1.5 leading-relaxed">{meal.instructions}</p>
        </div>
      </div>
      <div className="flex gap-1.5 mt-3 flex-wrap">
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>
          {meal.calories} kcal
        </span>
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: '#FFF7ED', color: '#F97316' }}>
          {meal.protein}g P
        </span>
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: '#FEFCE8', color: '#EAB308' }}>
          {meal.carbs}g C
        </span>
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: '#FDF2F8', color: '#EC4899' }}>
          {meal.fat}g F
        </span>
      </div>
    </Card>
  )
}

function MealSection({ title, meals, emoji }: { title: string; meals: Meal[]; emoji: string }) {
  const [open, setOpen] = useState(true)
  return (
    <motion.div variants={cardVariants}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center justify-between w-full mb-2 px-1"
      >
        <span className="text-sm font-semibold text-text-primary">{emoji} {title}</span>
        {open ? <ChevronUp size={16} color="var(--text-tertiary)" /> : <ChevronDown size={16} color="var(--text-tertiary)" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2 overflow-hidden"
          >
            {meals.map((meal, i) => <MealCard key={i} meal={meal} />)}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

const GROCERY_CATEGORIES = [
  { key: 'protein' as keyof GroceryList, label: 'Protein', emoji: '🥩' },
  { key: 'produce' as keyof GroceryList, label: 'Produce', emoji: '🥦' },
  { key: 'pantry' as keyof GroceryList, label: 'Pantry', emoji: '🫙' },
  { key: 'dairy' as keyof GroceryList, label: 'Dairy', emoji: '🥛' },
]

export default function PrepPage() {
  const [plan, setPlan] = useState<MealPlan | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [minimumEffort, setMinimumEffort] = useState(false)
  const [activeTab, setActiveTab] = useState<'meals' | 'grocery' | 'schedule'>('meals')
  const [profile, setProfile] = useState({
    goal: 'build_muscle',
    dietaryPreference: 'omnivore',
    macroTargets: { calories: 2400, protein: 160, carbs: 240, fat: 80 },
    cookingSkill: 'intermediate',
    prepTime: '1-2hr',
    budget: 'moderate',
  })

  useEffect(() => {
    const p = getProfile()
    setProfile({
      goal: p.goal,
      dietaryPreference: p.dietaryPreference,
      macroTargets: p.macroTargets,
      cookingSkill: 'intermediate',
      prepTime: '1-2hr',
      budget: 'moderate',
    })
    // Load saved plan
    const saved = localStorage.getItem('pioline_meal_plan')
    if (saved) {
      try { setPlan(JSON.parse(saved)) } catch {}
    }
  }, [])

  const handleGenerate = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/meal-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal: profile.goal,
          dietaryPreference: profile.dietaryPreference,
          cookingSkill: profile.cookingSkill,
          prepTime: profile.prepTime,
          budget: profile.budget,
          macroTargets: profile.macroTargets,
          minimumEffort,
        }),
      })
      const json = await res.json()
      if (!json.success) throw new Error(json.error || 'Generation failed')
      setPlan(json.data)
      localStorage.setItem('pioline_meal_plan', JSON.stringify(json.data))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate plan')
    } finally {
      setLoading(false)
    }
  }

  const goalLabels: Record<string, string> = {
    lose_fat: 'Lose Fat',
    build_muscle: 'Build Muscle',
    maintain: 'Maintain',
    body_recomp: 'Body Recomp',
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
          <h1 className="text-2xl font-bold text-text-primary">Meal Prep</h1>
          <p className="text-sm text-text-tertiary mt-0.5">Your weekly nutrition plan</p>
        </motion.div>

        {!plan ? (
          /* Empty State / Generation Flow */
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="space-y-4"
          >
            <div className="rounded-3xl p-8 text-center" style={{ background: 'var(--surface)' }}>
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--accent-light)' }}>
                <ChefHat size={32} color="var(--accent)" />
              </div>
              <h2 className="text-lg font-bold text-text-primary">Generate This Week&apos;s Plan</h2>
              <p className="text-sm text-text-secondary mt-2 leading-relaxed">
                AI will create a full meal prep plan tailored to your goal and preferences.
              </p>
            </div>

            {/* Profile Summary */}
            <Card>
              <p className="text-xs font-semibold text-text-tertiary uppercase tracking-wide mb-3">Your settings</p>
              <div className="space-y-2">
                {[
                  { label: 'Goal', value: goalLabels[profile.goal] ?? profile.goal },
                  { label: 'Diet', value: profile.dietaryPreference },
                  { label: 'Calories target', value: `${profile.macroTargets.calories} kcal` },
                  { label: 'Protein target', value: `${profile.macroTargets.protein}g` },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between text-sm">
                    <span className="text-text-secondary">{label}</span>
                    <span className="font-semibold text-text-primary capitalize">{value}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Minimum Effort Toggle */}
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Zap size={16} color="var(--warning)" />
                    <p className="text-sm font-semibold text-text-primary">Minimum effort mode</p>
                  </div>
                  <p className="text-xs text-text-tertiary mt-0.5">Max 4 ingredients, no complex cooking</p>
                </div>
                <button
                  onClick={() => setMinimumEffort((v) => !v)}
                  className="relative w-12 h-6 rounded-full transition-colors"
                  style={{ background: minimumEffort ? 'var(--accent)' : 'var(--surface-3)' }}
                >
                  <motion.div
                    animate={{ x: minimumEffort ? 24 : 2 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className="absolute top-1 w-4 h-4 bg-white rounded-full shadow"
                  />
                </button>
              </div>
            </Card>

            {error && (
              <div className="rounded-2xl p-4" style={{ background: 'var(--danger-light)' }}>
                <p className="text-sm text-danger font-medium">{error}</p>
              </div>
            )}

            <Button className="w-full" size="lg" onClick={handleGenerate} loading={loading}>
              {loading ? 'Generating your plan...' : 'Generate This Week\'s Plan'}
            </Button>
            {loading && (
              <p className="text-xs text-text-tertiary text-center">This may take 10-15 seconds — Claude is building your plan</p>
            )}
          </motion.div>
        ) : (
          /* Plan Display */
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
            {/* Header stats */}
            <motion.div variants={cardVariants}>
              <Card style={{ background: 'linear-gradient(135deg, #5B6EF5 0%, #7C8CF8 100%)' }}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold mb-1" style={{ color: 'rgba(255,255,255,0.7)' }}>Total prep time</p>
                    <p className="text-xl font-bold text-white">{plan.totalPrepTime}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold mb-1" style={{ color: 'rgba(255,255,255,0.7)' }}>Avg daily protein</p>
                    <p className="text-xl font-bold text-white">{Math.round(plan.weeklyEstimate.protein / 7)}g</p>
                  </div>
                </div>
              </Card>
            </motion.div>

            {/* Tab Navigation */}
            <motion.div variants={cardVariants}>
              <div className="flex rounded-2xl p-1 gap-1" style={{ background: 'var(--surface-2)' }}>
                {[
                  { id: 'meals' as const, label: 'Meals' },
                  { id: 'grocery' as const, label: 'Groceries' },
                  { id: 'schedule' as const, label: 'Schedule' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className="flex-1 py-2 rounded-xl text-xs font-semibold transition-all"
                    style={{
                      background: activeTab === tab.id ? 'var(--surface)' : 'transparent',
                      color: activeTab === tab.id ? 'var(--text-primary)' : 'var(--text-tertiary)',
                      boxShadow: activeTab === tab.id ? 'var(--shadow-sm-val)' : 'none',
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </motion.div>

            <AnimatePresence mode="wait">
              {activeTab === 'meals' && (
                <motion.div
                  key="meals"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="space-y-4"
                >
                  <MealSection title="Breakfasts" meals={plan.breakfasts} emoji="🌅" />
                  <MealSection title="Lunches" meals={plan.lunches} emoji="☀️" />
                  <MealSection title="Dinners" meals={plan.dinners} emoji="🌙" />
                  <MealSection title="Snacks" meals={plan.snacks} emoji="🍎" />
                </motion.div>
              )}

              {activeTab === 'grocery' && (
                <motion.div
                  key="grocery"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="space-y-3"
                >
                  {GROCERY_CATEGORIES.map(({ key, label, emoji }) => (
                    <Card key={key}>
                      <p className="text-sm font-semibold text-text-primary mb-2">{emoji} {label}</p>
                      <ul className="space-y-1.5">
                        {(plan.groceryList[key] || []).map((item, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm text-text-secondary">
                            <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--accent)' }} />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </Card>
                  ))}
                </motion.div>
              )}

              {activeTab === 'schedule' && (
                <motion.div
                  key="schedule"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="space-y-3"
                >
                  {plan.prepSchedule.map((item, i) => (
                    <Card key={i}>
                      <div className="flex items-center gap-3 mb-2">
                        <Calendar size={16} color="var(--accent)" />
                        <span className="text-sm font-semibold text-text-primary">{item.day}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full font-semibold" style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>
                          {item.duration}
                        </span>
                      </div>
                      <ul className="space-y-1.5">
                        {item.tasks.map((task, j) => (
                          <li key={j} className="flex items-center gap-2 text-sm text-text-secondary">
                            <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--success)' }} />
                            {task}
                          </li>
                        ))}
                      </ul>
                    </Card>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Regenerate */}
            <motion.div variants={cardVariants} className="pt-2">
              <Button
                variant="secondary"
                className="w-full"
                onClick={handleGenerate}
                loading={loading}
              >
                <RefreshCw size={16} />
                Regenerate Plan
              </Button>
            </motion.div>
          </motion.div>
        )}
      </div>
      <BottomNav />
    </div>
  )
}
