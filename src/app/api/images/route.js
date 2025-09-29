import { NextResponse } from 'next/server'
import { generateImages } from '@/lib/fal'

export async function POST(request) {
  try {
    const body = await request.json()
    const { prompts } = body

    if (!prompts || !Array.isArray(prompts)) {
      return NextResponse.json(
        { error: 'Prompts array is required' },
        { status: 400 }
      )
    }

    const images = await generateImages(prompts)

    return NextResponse.json({ images })
  } catch (error) {
    console.error('Error in /api/images:', error)
    return NextResponse.json(
      { error: 'Failed to generate images' },
      { status: 500 }
    )
  }
}