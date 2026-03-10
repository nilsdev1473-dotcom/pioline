import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const { imageBase64, mimeType = 'image/jpeg' } = await req.json()

    if (!imageBase64) {
      return NextResponse.json({ success: false, error: 'No image provided' }, { status: 400 })
    }

    const response = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 512,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mimeType as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
                data: imageBase64,
              },
            },
            {
              type: 'text',
              text: `Analyze this nutrition label photo. Extract exact values. Return ONLY valid JSON, no markdown:
{
  "productName": "string",
  "servingSize": "string (e.g. '1 cup (240g)')",
  "caloriesPerServing": number,
  "protein": number,
  "carbs": number,
  "fat": number,
  "fiber": number or null,
  "confidence": "high" | "medium" | "low"
}
protein, carbs, fat, fiber are grams per serving. If a value is not visible on the label, use 0 for nutrients or null for fiber.`,
            },
          ],
        },
      ],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON in response')
    const data = JSON.parse(jsonMatch[0])

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('Label analyze error:', error)
    return NextResponse.json(
      { success: false, error: 'Label analysis failed. Please try manual entry.' },
      { status: 500 }
    )
  }
}
