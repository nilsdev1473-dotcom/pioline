'use client'

export interface MacroTargets {
  calories: number
  protein: number
  carbs: number
  fat: number
}

export interface FoodEntry {
  id: string
  name: string
  calories: number
  protein: number
  carbs: number
  fat: number
  timestamp: number
  source: 'photo' | 'label' | 'manual' | 'saved' | 'voice'
  photoUrl?: string
}

export interface FavoriteMeal {
  id: string
  name: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

export type SessionStatus = 'scheduled' | 'done' | 'missed' | 'rescheduled' | 'rest'

export interface WeekSessions {
  [dateKey: string]: SessionStatus // YYYY-MM-DD
}

export interface UserProfile {
  goal: 'lose_fat' | 'build_muscle' | 'maintain'
  units: 'metric' | 'imperial'
  macroTargets: MacroTargets
  weeklyWorkoutTarget: number
  dietaryPreference: 'omnivore' | 'vegetarian' | 'vegan'
  onboardingComplete: boolean
}

const DEFAULT_PROFILE: UserProfile = {
  goal: 'build_muscle',
  units: 'metric',
  macroTargets: { calories: 2400, protein: 160, carbs: 240, fat: 80 },
  weeklyWorkoutTarget: 4,
  dietaryPreference: 'omnivore',
  onboardingComplete: false,
}

function safeGet<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const v = localStorage.getItem(key)
    return v ? (JSON.parse(v) as T) : fallback
  } catch {
    return fallback
  }
}

function safeSet(key: string, value: unknown) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

export function getProfile(): UserProfile {
  return safeGet<UserProfile>('pioline_profile', DEFAULT_PROFILE)
}

export function saveProfile(p: UserProfile) {
  safeSet('pioline_profile', p)
}

export function getTodayFoodLog(): FoodEntry[] {
  const today = new Date().toISOString().split('T')[0]
  return safeGet<FoodEntry[]>(`pioline_food_${today}`, [])
}

export function addFoodEntry(entry: FoodEntry) {
  const today = new Date().toISOString().split('T')[0]
  const log = getTodayFoodLog()
  safeSet(`pioline_food_${today}`, [...log, entry])
}

export function removeFoodEntry(id: string) {
  const today = new Date().toISOString().split('T')[0]
  const log = getTodayFoodLog().filter((e) => e.id !== id)
  safeSet(`pioline_food_${today}`, log)
}

export function getFavorites(): FavoriteMeal[] {
  return safeGet<FavoriteMeal[]>('pioline_favorites', [])
}

export function addFavorite(meal: FavoriteMeal) {
  const favs = getFavorites().filter((f) => f.id !== meal.id)
  safeSet('pioline_favorites', [meal, ...favs])
}

export function removeFavorite(id: string) {
  safeSet('pioline_favorites', getFavorites().filter((f) => f.id !== id))
}

export function getWeekSessions(): WeekSessions {
  return safeGet<WeekSessions>('pioline_sessions', {})
}

export function setSessionStatus(dateKey: string, status: SessionStatus) {
  const sessions = getWeekSessions()
  safeSet('pioline_sessions', { ...sessions, [dateKey]: status })
}

export function getStreak(): number {
  return safeGet<number>('pioline_streak', 0)
}

export function sumMacros(entries: FoodEntry[]): MacroTargets {
  return entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories,
      protein: acc.protein + e.protein,
      carbs: acc.carbs + e.carbs,
      fat: acc.fat + e.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  )
}
