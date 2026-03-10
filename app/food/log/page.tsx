'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera, Upload, Loader2, CheckCircle2, AlertCircle, Star, Check, ArrowLeft, Minus, Plus } from 'lucide-react'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { addFoodEntry, addFavorite, type FoodEntry } from '@/lib/store'
import { Suspense } from 'react'

interface AnalysisResult {
  name: string
  calories: number
  protein: number
  carbs: number
  fat: number
  confidence: 'high' | 'medium' | 'low'
  notes?: string
}

interface LabelResult {
  productName: string
  servingSize: string
  caloriesPerServing: number
  protein: number
  carbs: number
  fat: number
  fiber: number | null
  confidence: 'high' | 'medium' | 'low'
}

const SERVING_OPTIONS = [0.5, 1, 1.5, 2, 2.5, 3]

function ConfidenceBadge({ confidence }: { confidence: 'high' | 'medium' | 'low' }) {
  const map = {
    high: { label: 'High confidence', bg: 'var(--success-light)', color: 'var(--success)' },
    medium: { label: 'Estimated — tap to edit', bg: 'var(--warning-light)', color: 'var(--warning)' },
    low: { label: 'Low confidence — please verify', bg: 'var(--danger-light)', color: 'var(--danger)' },
  }
  const c = map[confidence]
  return (
    <span className="text-xs font-semibold px-2 py-1 rounded-full" style={{ background: c.bg, color: c.color }}>
      {c.label}
    </span>
  )
}

function LogContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const isLabel = searchParams.get('mode') === 'label'

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [imageBase64, setImageBase64] = useState<string | null>(null)
  const [mimeType, setMimeType] = useState('image/jpeg')
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [labelResult, setLabelResult] = useState<LabelResult | null>(null)
  const [serving, setServing] = useState(1)
  const [saveAsFav, setSaveAsFav] = useState(false)

  // Editable form state
  const [form, setForm] = useState({ name: '', calories: '', protein: '', carbs: '', fat: '' })

  useEffect(() => {
    if (result) {
      setForm({
        name: result.name,
        calories: (result.calories * serving).toFixed(0),
        protein: (result.protein * serving).toFixed(1),
        carbs: (result.carbs * serving).toFixed(1),
        fat: (result.fat * serving).toFixed(1),
      })
    }
    if (labelResult) {
      setForm({
        name: labelResult.productName,
        calories: (labelResult.caloriesPerServing * serving).toFixed(0),
        protein: (labelResult.protein * serving).toFixed(1),
        carbs: (labelResult.carbs * serving).toFixed(1),
        fat: (labelResult.fat * serving).toFixed(1),
      })
    }
  }, [result, labelResult, serving])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setMimeType(file.type || 'image/jpeg')
    const reader = new FileReader()
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string
      setImagePreview(dataUrl)
      // Extract base64
      const base64 = dataUrl.split(',')[1]
      setImageBase64(base64)
      setResult(null)
      setLabelResult(null)
      setError('')
    }
    reader.readAsDataURL(file)
  }

  const handleAnalyze = async () => {
    if (!imageBase64) return
    setAnalyzing(true)
    setError('')
    try {
      const endpoint = isLabel ? '/api/vision/label' : '/api/vision/analyze'
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64, mimeType }),
      })
      const json = await res.json()
      if (!json.success) throw new Error(json.error || 'Analysis failed')
      if (isLabel) {
        setLabelResult(json.data)
      } else {
        setResult(json.data)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed. Please try manual entry.')
    } finally {
      setAnalyzing(false)
    }
  }

  const handleConfirm = () => {
    const entry: FoodEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: form.name || (isLabel ? 'Scanned product' : 'Analyzed meal'),
      calories: parseFloat(form.calories) || 0,
      protein: parseFloat(form.protein) || 0,
      carbs: parseFloat(form.carbs) || 0,
      fat: parseFloat(form.fat) || 0,
      timestamp: Date.now(),
      source: isLabel ? 'label' : 'photo',
      photoUrl: imagePreview ?? undefined,
    }
    if (saveAsFav) {
      addFavorite({ id: entry.id, name: entry.name, calories: entry.calories, protein: entry.protein, carbs: entry.carbs, fat: entry.fat })
    }
    addFoodEntry(entry)
    router.push('/food')
  }

  const hasResult = result !== null || labelResult !== null
  const confidence = result?.confidence ?? labelResult?.confidence

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-md mx-auto px-4 pt-12">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => router.back()}
            className="p-2 rounded-xl"
            style={{ background: 'var(--surface-2)' }}
          >
            <ArrowLeft size={18} color="var(--text-primary)" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-text-primary">
              {isLabel ? 'Scan Nutrition Label' : 'Photo Analysis'}
            </h1>
            <p className="text-xs text-text-tertiary mt-0.5">
              {isLabel ? 'Photograph a product label' : 'Take or upload a meal photo'}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Upload Area */}
          <Card>
            {imagePreview ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt="Food preview"
                  className="w-full rounded-xl object-cover"
                  style={{ maxHeight: 240 }}
                />
                <button
                  onClick={() => { setImagePreview(null); setImageBase64(null); setResult(null); setLabelResult(null) }}
                  className="absolute top-2 right-2 rounded-full p-1.5"
                  style={{ background: 'rgba(0,0,0,0.5)' }}
                >
                  <span className="text-white text-xs font-bold">✕</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex flex-col items-center justify-center gap-3 py-12 rounded-xl border-2 border-dashed border-border"
                style={{ background: 'var(--surface-2)' }}
              >
                {isLabel ? (
                  <Upload size={32} color="var(--text-tertiary)" />
                ) : (
                  <Camera size={32} color="var(--text-tertiary)" />
                )}
                <p className="text-sm font-medium text-text-secondary">
                  {isLabel ? 'Upload label photo' : 'Take or upload photo'}
                </p>
                <p className="text-xs text-text-tertiary">Tap to select from camera or gallery</p>
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFileChange}
            />
          </Card>

          {/* Analyze Button */}
          {imagePreview && !hasResult && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            >
              <Button
                className="w-full"
                onClick={handleAnalyze}
                loading={analyzing}
                disabled={analyzing}
              >
                {analyzing ? 'Estimating your meal...' : isLabel ? 'Read Label' : 'Analyze Photo'}
              </Button>
              {analyzing && (
                <p className="text-xs text-text-tertiary text-center mt-2">
                  Analyzing with AI — usually under 5 seconds
                </p>
              )}
            </motion.div>
          )}

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-start gap-3 rounded-2xl p-4"
                style={{ background: 'var(--danger-light)' }}
              >
                <AlertCircle size={18} color="var(--danger)" className="flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-danger">{error}</p>
                  <p className="text-xs text-text-secondary mt-1">Try the manual entry option instead.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Result Card */}
          <AnimatePresence>
            {hasResult && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className="space-y-4"
              >
                <Card>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={18} color="var(--success)" />
                      <span className="text-sm font-semibold text-text-primary">Analysis complete</span>
                    </div>
                    {confidence && <ConfidenceBadge confidence={confidence} />}
                  </div>

                  {isLabel && labelResult && (
                    <div className="mb-3 px-3 py-2 rounded-xl" style={{ background: 'var(--surface-2)' }}>
                      <p className="text-xs text-text-tertiary">Serving size: <span className="font-semibold text-text-secondary">{labelResult.servingSize}</span></p>
                    </div>
                  )}

                  {/* Serving multiplier */}
                  <div className="mb-4">
                    <p className="text-xs font-semibold text-text-secondary mb-2">Servings</p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setServing((s) => Math.max(0.5, s - 0.5))}
                        className="w-8 h-8 rounded-full flex items-center justify-center"
                        style={{ background: 'var(--surface-2)' }}
                      >
                        <Minus size={14} color="var(--text-primary)" />
                      </button>
                      <div className="flex gap-1.5 flex-1 overflow-x-auto">
                        {SERVING_OPTIONS.map((s) => (
                          <button
                            key={s}
                            onClick={() => setServing(s)}
                            className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold"
                            style={{
                              background: serving === s ? 'var(--accent)' : 'var(--surface-2)',
                              color: serving === s ? 'white' : 'var(--text-secondary)',
                            }}
                          >
                            {s}x
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={() => setServing((s) => Math.min(5, s + 0.5))}
                        className="w-8 h-8 rounded-full flex items-center justify-center"
                        style={{ background: 'var(--surface-2)' }}
                      >
                        <Plus size={14} color="var(--text-primary)" />
                      </button>
                    </div>
                  </div>

                  {/* Editable fields */}
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-semibold text-text-secondary mb-1 block">Food name</label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        className="w-full rounded-xl px-4 py-3 text-sm text-text-primary outline-none"
                        style={{ background: 'var(--surface-2)', border: '1.5px solid var(--border)' }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { key: 'calories', label: 'Calories (kcal)' },
                        { key: 'protein', label: 'Protein (g)' },
                        { key: 'carbs', label: 'Carbs (g)' },
                        { key: 'fat', label: 'Fat (g)' },
                      ].map(({ key, label }) => (
                        <div key={key}>
                          <label className="text-xs font-semibold text-text-secondary mb-1 block">{label}</label>
                          <input
                            type="number"
                            inputMode="decimal"
                            min="0"
                            value={form[key as keyof typeof form]}
                            onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                            className="w-full rounded-xl px-4 py-3 text-sm text-text-primary outline-none tabular"
                            style={{ background: 'var(--surface-2)', border: '1.5px solid var(--border)' }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Save as favorite */}
                  <button
                    onClick={() => setSaveAsFav((v) => !v)}
                    className="flex items-center gap-2.5 w-full py-3 mt-2"
                  >
                    <div
                      className="w-5 h-5 rounded-md flex items-center justify-center"
                      style={{ background: saveAsFav ? 'var(--accent)' : 'var(--surface-3)', border: `1.5px solid ${saveAsFav ? 'var(--accent)' : 'var(--border)'}` }}
                    >
                      {saveAsFav && <Check size={12} color="white" strokeWidth={3} />}
                    </div>
                    <span className="text-sm text-text-secondary font-medium flex items-center gap-1.5">
                      <Star size={14} color="var(--warning)" /> Save as favorite
                    </span>
                  </button>
                </Card>

                <Button className="w-full" onClick={handleConfirm}>
                  Add to Log
                </Button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Notes */}
          {result?.notes && (
            <p className="text-xs text-text-tertiary text-center px-4">{result.notes}</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default function LogPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 size={24} className="animate-spin text-accent" />
      </div>
    }>
      <LogContent />
    </Suspense>
  )
}
