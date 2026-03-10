import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const { goal, dietaryPreference, cookingSkill, prepTime, budget, macroTargets, minimumEffort } = await req.json()

    const response = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: `Generate a weekly meal prep plan. Return ONLY valid JSON, no markdown.

User profile:
- Goal: ${goal}
- Diet: ${dietaryPreference}
- Cooking skill: ${cookingSkill}
- Prep time available: ${prepTime}
- Budget: ${budget}
- Daily targets: ${macroTargets?.calories ?? 2400} kcal, ${macroTargets?.protein ?? 160}g protein, ${macroTargets?.carbs ?? 240}g carbs, ${macroTargets?.fat ?? 80}g fat
- Minimum effort mode: ${minimumEffort}

Return this exact JSON structure:
{
  "breakfasts": [
    { "name": "string", "prepTime": "string", "calories": number, "protein": number, "carbs": number, "fat": number, "servings": number, "instructions": "1-2 sentences" }
  ],
  "lunches": [same structure],
  "dinners": [same structure],
  "snacks": [same structure],
  "groceryList": {
    "protein": ["item with quantity"],
    "produce": ["item with quantity"],
    "pantry": ["item with quantity"],
    "dairy": ["item with quantity"]
  },
  "prepSchedule": [
    { "day": "Sunday", "duration": "45 min", "tasks": ["Batch cook chicken breast", "Prep 5 containers of rice"] }
  ],
  "totalPrepTime": "string",
  "weeklyEstimate": { "calories": number, "protein": number }
}

Include 2-3 breakfasts, 2-3 lunches, 2-3 dinners, 1-2 snacks. Keep meals simple, repeatable, and practical. ${minimumEffort ? 'ULTRA-SIMPLE meals only — max 4 ingredients, no complex cooking techniques.' : ''}`,
        },
      ],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON')
    const data = JSON.parse(jsonMatch[0])

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('Meal plan error:', error)
    return NextResponse.json({ success: false, error: 'Plan generation failed.' }, { status: 500 })
  }
}
