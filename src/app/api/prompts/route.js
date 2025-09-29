import { NextResponse } from 'next/server'
import expandIdeaToPrompts from '@/lib/openrouter'

export async function POST(request) {
  try {
    const body = await request.json()
    const { idea, styleHints } = body

    if (!idea) {
      return NextResponse.json(
        { error: 'Idea is required' },
        { status: 400 }
      )
    }

    let prompts
    try {
      prompts = await expandIdeaToPrompts(idea, styleHints)
    } catch (apiError) {
      console.error('OpenRouter API failed, using fallback prompts:', apiError)

      // Fallback: Generate basic prompts based on the idea
      const fallbackPrompts = generateFallbackPrompts(idea)
      prompts = fallbackPrompts
    }

    return NextResponse.json({ prompts })
  } catch (error) {
    console.error('Error in /api/prompts:', error)
    return NextResponse.json(
      { error: 'Failed to generate prompts' },
      { status: 500 }
    )
  }
}

function generateFallbackPrompts(idea) {
  // Simple fallback that creates generic prompts based on the idea
  const lowerIdea = idea.toLowerCase()
  const baseSubject = lowerIdea.includes('guinea pig') ? 'guinea pig' :
                     lowerIdea.includes('cat') ? 'cat' :
                     lowerIdea.includes('dog') ? 'dog' :
                     lowerIdea.includes('bird') ? 'bird' :
                     lowerIdea.includes('rabbit') ? 'rabbit' :
                     'character'

  return [
    `Wide shot of ${baseSubject} in the main setting, establishing the scene, bright natural lighting, cinematic composition`,
    `Close-up of ${baseSubject} showing emotion, detailed facial features, warm golden lighting, shallow depth of field`,
    `Medium shot of ${baseSubject} beginning the main activity, dynamic composition, vibrant colors`,
    `Action shot of ${baseSubject} in motion, energetic scene, dramatic lighting with motion blur`,
    `${baseSubject} interacting with the environment, mid-range shot, soft ambient lighting`,
    `Final wide shot of ${baseSubject} completing the story, satisfying resolution, golden hour lighting, peaceful mood`
  ]
}