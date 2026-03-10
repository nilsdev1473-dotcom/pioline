'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { User, Target, Dumbbell, ChefHat, Settings2, ChevronRight, Minus, Plus } from 'lucide-react'
import { Card } from '@/components/Card'
import { Button } from '@/components/Button'
import { BottomNav } from '@/components/BottomNav'
import { getProfile, saveProfile, type UserProfile } from '@/lib/store'

const containerVariants: Record<string, any> = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
}

const sectionVariants: Record<string, any> = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 380, damping: 30 } },
}

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-3 px-1">
      {icon}
      <h2 className="text-sm font-bold text-text-primary">{title}</h2>
    </div>
  )
}

function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
      <span className="text-sm text-text-secondary">{label}</span>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  )
}

function PillSelect<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { id: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="flex flex-wrap gap-1.5 mt-1">
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className="px-3 py-1.5 rounded-full text-xs font-semibold"
          style={{
            background: value === o.id ? 'var(--accent)' : 'var(--surface-2)',
            color: value === o.id ? 'white' : 'var(--text-secondary)',
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function NumberField({ value, onChange, min = 0, step = 1 }: { value: number | string; onChange: (v: string) => void; min?: number; step?: number }) {
  return (
    <input
      type="number"
      inputMode="decimal"
      value={value}
      min={min}
      step={step}
      onChange={(e) => onChange(e.target.value)}
      className="w-20 text-right text-sm font-semibold rounded-xl px-3 py-2 outline-none tabular"
      style={{ background: 'var(--surface-2)', color: 'var(--text-primary)', border: '1.5px solid var(--border)' }}
    />
  )
}

export default function SettingsPage() {
  const router = useRouter()
  const [profile, setProfile] = useState<UserProfile>({
    goal: 'build_muscle',
    units: 'metric',
    macroTargets: { calories: 2400, protein: 160, carbs: 240, fat: 80 },
    weeklyWorkoutTarget: 4,
    dietaryPreference: 'omnivore',
    onboardingComplete: true,
  })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setProfile(getProfile())
  }, [])

  const update = (patch: Partial<UserProfile>) => {
    const updated = { ...profile, ...patch }
    setProfile(updated)
    saveProfile(updated)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  const updateMacro = (key: keyof UserProfile['macroTargets'], value: string) => {
    const n = parseFloat(value) || 0
    update({ macroTargets: { ...profile.macroTargets, [key]: n } })
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-md mx-auto px-4 pt-12">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          className="flex items-center justify-between mb-6"
        >
          <div>
            <h1 className="text-2xl font-bold text-text-primary">Settings</h1>
            <p className="text-sm text-text-tertiary mt-0.5">Your profile and preferences</p>
          </div>
          {saved && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="px-3 py-1.5 rounded-full text-xs font-semibold"
              style={{ background: 'var(--success-light)', color: 'var(--success)' }}
            >
              Saved
            </motion.div>
          )}
        </motion.div>

        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
          {/* Profile */}
          <motion.div variants={sectionVariants}>
            <SectionHeader icon={<User size={16} color="var(--accent)" />} title="Profile" />
            <Card>
              <div>
                <p className="text-xs font-semibold text-text-tertiary uppercase tracking-wide mb-1">Goal</p>
                <PillSelect
                  value={profile.goal}
                  options={[
                    { id: 'lose_fat', label: 'Lose Fat' },
                    { id: 'build_muscle', label: 'Build Muscle' },
                    { id: 'maintain', label: 'Maintain' },
                  ]}
                  onChange={(v) => update({ goal: v })}
                />
              </div>
              <div className="mt-4">
                <p className="text-xs font-semibold text-text-tertiary uppercase tracking-wide mb-1">Units</p>
                <PillSelect
                  value={profile.units}
                  options={[
                    { id: 'metric', label: 'Metric (kg, cm)' },
                    { id: 'imperial', label: 'Imperial (lbs, ft)' },
                  ]}
                  onChange={(v) => update({ units: v })}
                />
              </div>
            </Card>
          </motion.div>

          {/* Macro Targets */}
          <motion.div variants={sectionVariants}>
            <SectionHeader icon={<Target size={16} color="var(--macro-calories)" />} title="Daily Macro Targets" />
            <Card>
              <FieldRow label="Calories (kcal)">
                <NumberField
                  value={profile.macroTargets.calories}
                  onChange={(v) => updateMacro('calories', v)}
                />
              </FieldRow>
              <FieldRow label="Protein (g)">
                <NumberField
                  value={profile.macroTargets.protein}
                  onChange={(v) => updateMacro('protein', v)}
                />
              </FieldRow>
              <FieldRow label="Carbohydrates (g)">
                <NumberField
                  value={profile.macroTargets.carbs}
                  onChange={(v) => updateMacro('carbs', v)}
                />
              </FieldRow>
              <FieldRow label="Fat (g)">
                <NumberField
                  value={profile.macroTargets.fat}
                  onChange={(v) => updateMacro('fat', v)}
                />
              </FieldRow>
            </Card>
          </motion.div>

          {/* Gym */}
          <motion.div variants={sectionVariants}>
            <SectionHeader icon={<Dumbbell size={16} color="var(--macro-protein)" />} title="Gym" />
            <Card>
              <FieldRow label="Weekly workout target">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => update({ weeklyWorkoutTarget: Math.max(1, profile.weeklyWorkoutTarget - 1) })}
                    className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ background: 'var(--surface-2)' }}
                  >
                    <Minus size={14} color="var(--text-primary)" />
                  </button>
                  <span className="text-base font-bold tabular text-text-primary w-6 text-center">
                    {profile.weeklyWorkoutTarget}
                  </span>
                  <button
                    onClick={() => update({ weeklyWorkoutTarget: Math.min(7, profile.weeklyWorkoutTarget + 1) })}
                    className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ background: 'var(--surface-2)' }}
                  >
                    <Plus size={14} color="var(--text-primary)" />
                  </button>
                </div>
              </FieldRow>
            </Card>
          </motion.div>

          {/* Preferences */}
          <motion.div variants={sectionVariants}>
            <SectionHeader icon={<ChefHat size={16} color="var(--macro-carbs)" />} title="Kitchen Preferences" />
            <Card>
              <div>
                <p className="text-xs font-semibold text-text-tertiary uppercase tracking-wide mb-1">Dietary preference</p>
                <PillSelect
                  value={profile.dietaryPreference}
                  options={[
                    { id: 'omnivore', label: 'Omnivore' },
                    { id: 'vegetarian', label: 'Vegetarian' },
                    { id: 'vegan', label: 'Vegan' },
                  ]}
                  onChange={(v) => update({ dietaryPreference: v })}
                />
              </div>
            </Card>
          </motion.div>

          {/* Advanced */}
          <motion.div variants={sectionVariants}>
            <SectionHeader icon={<Settings2 size={16} color="var(--text-tertiary)" />} title="Advanced" />
            <Card>
              <button
                onClick={() => router.push('/onboarding')}
                className="flex items-center justify-between w-full py-1"
              >
                <span className="text-sm text-text-primary font-medium">Re-run onboarding</span>
                <ChevronRight size={16} color="var(--text-tertiary)" />
              </button>
            </Card>
          </motion.div>

          {/* Clear data */}
          <motion.div variants={sectionVariants}>
            <Button
              variant="danger"
              className="w-full"
              onClick={() => {
                if (confirm('Clear all data? This cannot be undone.')) {
                  localStorage.clear()
                  router.push('/onboarding')
                }
              }}
            >
              Clear All Data
            </Button>
          </motion.div>
        </motion.div>
      </div>
      <BottomNav />
    </div>
  )
}
