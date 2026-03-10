import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const { macrosConsumed, macrosTarget, workoutStatus, timeOfDay, goal } = await req.json()

    const hour = new Date().getHours()

    const response = await client.messages.create({
      model: 'claude-haiku-4-5',
      max_tokens: 256,
      messages: [
        {
          role: 'user',
          content: `You are a fitness assistant. Give ONE practical next-action recommendation.

Context:
- Time: ${timeOfDay} (hour: ${hour})
- Goal: ${goal}
- Calories: ${macrosConsumed?.calories ?? 0} / ${macrosTarget?.calories ?? 2400} consumed
- Protein: ${macrosConsumed?.protein ?? 0}g / ${macrosTarget?.protein ?? 160}g
- Workout today: ${workoutStatus}

Rules:
- Be concise (max 2 sentences)
- Recommend ONE specific action
- If protein is under 50% of target, prioritize protein
- If workout is scheduled/missed, mention it
- Use supportive language, no guilt

Return ONLY valid JSON, no markdown:
{
  "action": "short action title (5-8 words)",
  "reason": "1-2 sentence explanation",
  "ctaLabel": "button text (2-4 words)",
  "ctaRoute": "/food or /gym or /prep"
}`,
        },
      ],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON')
    const data = JSON.parse(jsonMatch[0])

    return NextResponse.json({ success: true, data })
  } catch {
    // Fallback recommendation
    const hour = new Date().getHours()
    let action = 'Log your next meal'
    let reason = 'Tracking consistently helps you stay on target.'
    let ctaLabel = 'Log Food'
    let ctaRoute = '/food'

    try {
      const body = await req.json().catch(() => ({}))
      const workoutStatus = body?.workoutStatus ?? 'scheduled'
      if (hour < 10) {
        action = 'Log your breakfast'
        reason = 'Starting the day with a protein-rich breakfast sets you up well.'
      } else if (hour > 18 && workoutStatus === 'scheduled') {
        action = 'Did you work out today?'
        reason = 'Mark your session to keep your streak alive.'
        ctaLabel = 'Log Session'
        ctaRoute = '/gym'
      }
    } catch {
      // use defaults
    }

    return NextResponse.json({ success: true, data: { action, reason, ctaLabel, ctaRoute } })
  }
}
