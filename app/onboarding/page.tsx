'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Target, Dumbbell, ChefHat, BarChart3, Check, ChevronRight, ChevronLeft, Minus, Plus } from 'lucide-react'
import { Button } from '@/components/Button'
import { saveProfile, getProfile } from '@/lib/store'

type Goal = 'lose_fat' | 'build_muscle' | 'maintain' | 'body_recomp'
type Sex = 'male' | 'female' | 'other'
type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'very_active'
type DietaryPref = 'omnivore' | 'vegetarian' | 'vegan' | 'other'
type CookingSkill = 'beginner' | 'intermediate' | 'advanced'
type PrepTime = '<1hr' | '1-2hr' | '2+hr'
type Budget = 'budget' | 'moderate' | 'premium'

interface OnboardingData {
  goal: Goal
  age: string
  sex: Sex
  heightCm: string
  weightKg: string
  activityLevel: ActivityLevel
  weeklyWorkoutTarget: number
  dietaryPreference: DietaryPref
  cookingSkill: CookingSkill
  prepTime: PrepTime
  budget: Budget
  calories: string
  protein: string
  carbs: string
  fat: string
}

function calcMacros(data: Partial<OnboardingData>): { calories: number; protein: number; carbs: number; fat: number } {
  const age = parseInt(data.age ?? '30') || 30
  const weight = parseFloat(data.weightKg ?? '75') || 75
  const height = parseFloat(data.heightCm ?? '170') || 170
  const sex = data.sex ?? 'male'
  const activity = data.activityLevel ?? 'moderate'
  const goal = data.goal ?? 'maintain'

  // Mifflin-St Jeor BMR
  const bmr = sex === 'female'
    ? 10 * weight + 6.25 * height - 5 * age - 161
    : 10 * weight + 6.25 * height - 5 * age + 5

  const activityMultipliers = { sedentary: 1.2, light: 1.375, moderate: 1.55, very_active: 1.725 }
  const tdee = bmr * (activityMultipliers[activity] ?? 1.55)

  let calories = Math.round(tdee)
  if (goal === 'lose_fat') calories = Math.round(tdee * 0.8)
  if (goal === 'build_muscle') calories = Math.round(tdee * 1.1)
  if (goal === 'body_recomp') calories = Math.round(tdee)

  const protein = Math.round(weight * (goal === 'lose_fat' ? 2.2 : goal === 'build_muscle' ? 2.0 : 1.8))
  const fat = Math.round((calories * 0.25) / 9)
  const carbs = Math.round((calories - protein * 4 - fat * 9) / 4)

  return { calories, protein, carbs: Math.max(0, carbs), fat }
}

const steps = [
  { label: 'Goal', icon: Target },
  { label: 'About', icon: BarChart3 },
  { label: 'Lifestyle', icon: Dumbbell },
  { label: 'Targets', icon: ChefHat },
]

const GOALS: { id: Goal; label: string; desc: string; emoji: string }[] = [
  { id: 'lose_fat', label: 'Lose Fat', desc: 'Reduce body fat while preserving muscle', emoji: '🔥' },
  { id: 'build_muscle', label: 'Build Muscle', desc: 'Gain lean mass with progressive overload', emoji: '💪' },
  { id: 'body_recomp', label: 'Body Recomp', desc: 'Lose fat and build muscle simultaneously', emoji: '⚡' },
  { id: 'maintain', label: 'Maintain', desc: 'Stay at current weight and composition', emoji: '🎯' },
]

const ACTIVITY_LEVELS: { id: ActivityLevel; label: string; desc: string }[] = [
  { id: 'sedentary', label: 'Sedentary', desc: 'Desk job, little exercise' },
  { id: 'light', label: 'Light', desc: '1-3 days exercise/week' },
  { id: 'moderate', label: 'Moderate', desc: '3-5 days exercise/week' },
  { id: 'very_active', label: 'Very Active', desc: '6-7 days hard exercise' },
]

function PillButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="px-4 py-2.5 rounded-full text-sm font-semibold"
      style={{
        background: active ? 'var(--accent)' : 'var(--surface-2)',
        color: active ? 'white' : 'var(--text-secondary)',
      }}
    >
      {children}
    </motion.button>
  )
}

function Stepper({ value, onChange, min = 1, max = 7 }: { value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  return (
    <div className="flex items-center gap-4">
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        className="w-10 h-10 rounded-full flex items-center justify-center"
        style={{ background: 'var(--surface-2)' }}
        disabled={value <= min}
      >
        <Minus size={18} color="var(--text-primary)" />
      </button>
      <span className="text-2xl font-bold tabular text-text-primary w-8 text-center">{value}</span>
      <button
        onClick={() => onChange(Math.min(max, value + 1))}
        className="w-10 h-10 rounded-full flex items-center justify-center"
        style={{ background: 'var(--surface-2)' }}
        disabled={value >= max}
      >
        <Plus size={18} color="var(--text-primary)" />
      </button>
    </div>
  )
}

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [data, setData] = useState<OnboardingData>({
    goal: 'build_muscle',
    age: '28',
    sex: 'male',
    heightCm: '175',
    weightKg: '75',
    activityLevel: 'moderate',
    weeklyWorkoutTarget: 4,
    dietaryPreference: 'omnivore',
    cookingSkill: 'intermediate',
    prepTime: '1-2hr',
    budget: 'moderate',
    calories: '2400',
    protein: '160',
    carbs: '240',
    fat: '80',
  })

  const updateData = (patch: Partial<OnboardingData>) => setData((d) => ({ ...d, ...patch }))

  const goNext = () => {
    if (step === 1) {
      // Calculate macros after about-you step
      const m = calcMacros(data)
      updateData({ calories: String(m.calories), protein: String(m.protein), carbs: String(m.carbs), fat: String(m.fat) })
    }
    setStep((s) => Math.min(3, s + 1))
  }

  const goPrev = () => setStep((s) => Math.max(0, s - 1))

  const handleComplete = () => {
    const existing = getProfile()
    saveProfile({
      ...existing,
      goal: data.goal === 'body_recomp' ? 'build_muscle' : data.goal,
      macroTargets: {
        calories: parseInt(data.calories) || 2400,
        protein: parseInt(data.protein) || 160,
        carbs: parseInt(data.carbs) || 240,
        fat: parseInt(data.fat) || 80,
      },
      weeklyWorkoutTarget: data.weeklyWorkoutTarget,
      dietaryPreference: data.dietaryPreference === 'other' ? 'omnivore' : data.dietaryPreference,
      onboardingComplete: true,
    })
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="max-w-md w-full mx-auto px-4 pt-12 flex-1 flex flex-col">
        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {steps.map((s, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full h-1 rounded-full transition-all duration-300"
                style={{ background: i <= step ? 'var(--accent)' : 'var(--surface-3)' }}
              />
              <span
                className="text-[10px] font-semibold"
                style={{ color: i === step ? 'var(--accent)' : i < step ? 'var(--text-secondary)' : 'var(--text-tertiary)' }}
              >
                {s.label}
              </span>
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ type: 'spring', stiffness: 380, damping: 35 }}
            className="flex-1"
          >
            {/* Step 0: Goal */}
            {step === 0 && (
              <div>
                <h1 className="text-2xl font-bold text-text-primary mb-1">What&apos;s your goal?</h1>
                <p className="text-sm text-text-secondary mb-6">This determines your calorie and macro targets.</p>
                <div className="space-y-3">
                  {GOALS.map((g) => (
                    <motion.button
                      key={g.id}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => updateData({ goal: g.id })}
                      className="w-full flex items-center gap-4 rounded-2xl p-4 text-left"
                      style={{
                        background: data.goal === g.id ? 'var(--accent)' : 'var(--surface)',
                        boxShadow: data.goal === g.id ? '0 4px 20px rgba(91,110,245,0.3)' : 'var(--shadow-sm-val)',
                      }}
                    >
                      <span className="text-2xl">{g.emoji}</span>
                      <div className="flex-1">
                        <p className="text-sm font-semibold" style={{ color: data.goal === g.id ? 'white' : 'var(--text-primary)' }}>
                          {g.label}
                        </p>
                        <p className="text-xs mt-0.5" style={{ color: data.goal === g.id ? 'rgba(255,255,255,0.8)' : 'var(--text-tertiary)' }}>
                          {g.desc}
                        </p>
                      </div>
                      {data.goal === g.id && <Check size={18} color="white" />}
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 1: About You */}
            {step === 1 && (
              <div>
                <h1 className="text-2xl font-bold text-text-primary mb-1">About you</h1>
                <p className="text-sm text-text-secondary mb-6">Used to estimate your calorie needs accurately.</p>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-text-secondary mb-1 block">Age</label>
                      <input
                        type="number"
                        inputMode="numeric"
                        value={data.age}
                        onChange={(e) => updateData({ age: e.target.value })}
                        className="w-full rounded-xl px-4 py-3 text-sm outline-none tabular"
                        style={{ background: 'var(--surface)', border: '1.5px solid var(--border)', color: 'var(--text-primary)' }}
                        placeholder="28"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-text-secondary mb-1 block">Sex</label>
                      <div className="flex gap-1">
                        {([['male', 'Male'], ['female', 'Female'], ['other', 'Other']] as [Sex, string][]).map(([id, label]) => (
                          <button
                            key={id}
                            onClick={() => updateData({ sex: id })}
                            className="flex-1 py-3 rounded-xl text-xs font-semibold"
                            style={{
                              background: data.sex === id ? 'var(--accent)' : 'var(--surface)',
                              color: data.sex === id ? 'white' : 'var(--text-secondary)',
                              border: `1.5px solid ${data.sex === id ? 'var(--accent)' : 'var(--border)'}`,
                            }}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-text-secondary mb-1 block">Height (cm)</label>
                      <input
                        type="number"
                        inputMode="numeric"
                        value={data.heightCm}
                        onChange={(e) => updateData({ heightCm: e.target.value })}
                        className="w-full rounded-xl px-4 py-3 text-sm outline-none tabular"
                        style={{ background: 'var(--surface)', border: '1.5px solid var(--border)', color: 'var(--text-primary)' }}
                        placeholder="175"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-text-secondary mb-1 block">Weight (kg)</label>
                      <input
                        type="number"
                        inputMode="decimal"
                        value={data.weightKg}
                        onChange={(e) => updateData({ weightKg: e.target.value })}
                        className="w-full rounded-xl px-4 py-3 text-sm outline-none tabular"
                        style={{ background: 'var(--surface)', border: '1.5px solid var(--border)', color: 'var(--text-primary)' }}
                        placeholder="75"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-text-secondary mb-2 block">Activity level</label>
                    <div className="space-y-2">
                      {ACTIVITY_LEVELS.map((a) => (
                        <button
                          key={a.id}
                          onClick={() => updateData({ activityLevel: a.id })}
                          className="w-full flex items-center justify-between rounded-xl px-4 py-3"
                          style={{
                            background: data.activityLevel === a.id ? 'var(--accent-light)' : 'var(--surface)',
                            border: `1.5px solid ${data.activityLevel === a.id ? 'var(--accent)' : 'var(--border)'}`,
                          }}
                        >
                          <div className="text-left">
                            <p className="text-sm font-semibold" style={{ color: data.activityLevel === a.id ? 'var(--accent)' : 'var(--text-primary)' }}>
                              {a.label}
                            </p>
                            <p className="text-xs text-text-tertiary">{a.desc}</p>
                          </div>
                          {data.activityLevel === a.id && <Check size={16} color="var(--accent)" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Workout + Kitchen */}
            {step === 2 && (
              <div>
                <h1 className="text-2xl font-bold text-text-primary mb-1">Workout &amp; Kitchen</h1>
                <p className="text-sm text-text-secondary mb-6">Helps us tailor your workout tracker and meal plan.</p>
                <div className="space-y-5">
                  <div>
                    <label className="text-xs font-semibold text-text-secondary mb-3 block">Weekly workout target</label>
                    <Stepper value={data.weeklyWorkoutTarget} onChange={(v) => updateData({ weeklyWorkoutTarget: v })} min={1} max={7} />
                    <p className="text-xs text-text-tertiary mt-2">sessions per week</p>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-text-secondary mb-2 block">Dietary preference</label>
                    <div className="flex flex-wrap gap-2">
                      {(['omnivore', 'vegetarian', 'vegan', 'other'] as DietaryPref[]).map((d) => (
                        <PillButton key={d} active={data.dietaryPreference === d} onClick={() => updateData({ dietaryPreference: d })}>
                          {d.charAt(0).toUpperCase() + d.slice(1)}
                        </PillButton>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-text-secondary mb-2 block">Cooking skill</label>
                    <div className="flex gap-2">
                      {(['beginner', 'intermediate', 'advanced'] as CookingSkill[]).map((s) => (
                        <PillButton key={s} active={data.cookingSkill === s} onClick={() => updateData({ cookingSkill: s })}>
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </PillButton>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-text-secondary mb-2 block">Weekly prep time</label>
                    <div className="flex gap-2">
                      {([['<1hr', '< 1 hr'], ['1-2hr', '1–2 hr'], ['2+hr', '2+ hr']] as [PrepTime, string][]).map(([id, label]) => (
                        <PillButton key={id} active={data.prepTime === id} onClick={() => updateData({ prepTime: id })}>
                          {label}
                        </PillButton>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-text-secondary mb-2 block">Budget</label>
                    <div className="flex gap-2">
                      {(['budget', 'moderate', 'premium'] as Budget[]).map((b) => (
                        <PillButton key={b} active={data.budget === b} onClick={() => updateData({ budget: b })}>
                          {b.charAt(0).toUpperCase() + b.slice(1)}
                        </PillButton>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Targets */}
            {step === 3 && (
              <div>
                <h1 className="text-2xl font-bold text-text-primary mb-1">Your targets</h1>
                <p className="text-sm text-text-secondary mb-2">Based on your goal and stats. All editable.</p>
                <div
                  className="rounded-2xl px-4 py-3 mb-5"
                  style={{ background: 'var(--accent-light)' }}
                >
                  <p className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                    Calculated using Mifflin-St Jeor formula based on your age, weight, height, sex, and activity level.
                  </p>
                </div>
                <div className="space-y-3">
                  {[
                    { key: 'calories', label: 'Daily Calories', unit: 'kcal', placeholder: '2400' },
                    { key: 'protein', label: 'Protein', unit: 'g / day', placeholder: '160' },
                    { key: 'carbs', label: 'Carbohydrates', unit: 'g / day', placeholder: '240' },
                    { key: 'fat', label: 'Fat', unit: 'g / day', placeholder: '80' },
                  ].map(({ key, label, unit, placeholder }) => (
                    <div key={key} className="flex items-center gap-4 rounded-2xl px-4 py-3" style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}>
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-text-secondary">{label}</p>
                        <p className="text-xs text-text-tertiary">{unit}</p>
                      </div>
                      <input
                        type="number"
                        inputMode="numeric"
                        value={data[key as keyof OnboardingData] as string}
                        onChange={(e) => updateData({ [key]: e.target.value })}
                        className="w-24 text-right text-lg font-bold outline-none tabular"
                        style={{ background: 'transparent', color: 'var(--text-primary)' }}
                        placeholder={placeholder}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center gap-3 pt-6 pb-10">
          {step > 0 && (
            <button
              onClick={goPrev}
              className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--surface-2)' }}
            >
              <ChevronLeft size={20} color="var(--text-primary)" />
            </button>
          )}
          {step < 3 ? (
            <Button className="flex-1" size="lg" onClick={goNext}>
              Continue <ChevronRight size={18} />
            </Button>
          ) : (
            <Button className="flex-1" size="lg" onClick={handleComplete}>
              Looks good — Let&apos;s go!
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
