import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const body = await request.json()
    const { imageUrl, prompt } = body

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      )
    }

    // Call fal.ai nano-banana API for image editing
    const response = await fetch('https://fal.run/fal-ai/nano-banana', {
      method: 'POST',
      headers: {
        'Authorization': `Key ${process.env.FAL_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prompt: prompt,
        image_url: imageUrl,
        strength: 0.6
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Nano-banana API error:', errorText)

      return NextResponse.json(
        { error: `Image editing failed: ${response.status}` },
        { status: 500 }
      )
    }

    const data = await response.json()

    const editedImageUrl = data.images?.[0]?.url || data.url

    if (!editedImageUrl) {
      console.error('No edited image URL in response:', data)
      return NextResponse.json(
        { error: 'No edited image URL received from API' },
        { status: 500 }
      )
    }

    return NextResponse.json({ url: editedImageUrl })

  } catch (error) {
    console.error('Error in /api/images/edit:', error)
    return NextResponse.json(
      { error: 'Failed to edit image' },
      { status: 500 }
    )
  }
}