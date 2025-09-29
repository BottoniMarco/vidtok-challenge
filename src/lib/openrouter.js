export default async function expandIdeaToPrompts(idea, styleHints = []) {
  try {
    const systemPrompt = "You are a storyboard artist. Given a short video idea, output a JSON array of 6–10 concise single-image prompts as strings. Each prompt must specify consistent character(s), setting, time, mood, camera angle, composition, color palette. Output ONLY the JSON array of strings."

    const userPrompt = `Video idea: ${idea}${styleHints.length ? `\nStyle hints: ${styleHints.join(', ')}` : ''}`

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'anthropic/claude-3.5-sonnet',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7
      })
    })

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.status}`)
    }

    const data = await response.json()

    const content = data.choices?.[0]?.message?.content

    if (!content) {
      console.error('No content in OpenRouter response. Full data:', data)
      throw new Error('No content in OpenRouter response')
    }

    // Try to parse JSON directly first
    try {
      const parsed = JSON.parse(content)
      return parsed
    } catch (parseError) {
      // Fallback: extract JSON array using regex
      const jsonMatch = content.match(/\[[\s\S]*\]/)
      if (jsonMatch) {
        try {
          const parsed = JSON.parse(jsonMatch[0])
          return parsed
        } catch (regexParseError) {
          console.error('Regex JSON parse failed:', regexParseError.message)
        }
      }
      console.error('Could not extract JSON from response. Content:', content)
      throw new Error('Could not extract JSON from response')
    }
  } catch (error) {
    console.error('Error in expandIdeaToPrompts:', error)
    throw error
  }
}