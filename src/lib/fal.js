async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export async function generateImages(prompts) {
  const results = []
  const batchSize = 3

  // Process in batches to avoid rate limits
  for (let i = 0; i < prompts.length; i += batchSize) {
    const batch = prompts.slice(i, i + batchSize)

    const batchPromises = batch.map(async (prompt, index) => {
      try {
        const promptString = typeof prompt === 'string' ? prompt : prompt.prompt || String(prompt)

        // Try the API call with better error handling
        const requestBody = {
          prompt: promptString,
          image_size: 'square_hd',
          num_inference_steps: 4,
          seed: Math.floor(Math.random() * 1000000),
          enable_safety_checker: true
        }

        const response = await fetch('https://fal.run/fal-ai/flux/schnell', {
          method: 'POST',
          headers: {
            'Authorization': `Key ${process.env.FAL_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestBody)
        })

        if (!response.ok) {
          const errorText = await response.text()
          console.error(`API Error ${i + index + 1}:`, errorText)

          // Return placeholder on error
          return {
            id: `img-${i + index}-${Date.now()}`,
            url: `https://via.placeholder.com/512x512/ef4444/ffffff?text=Error+${i + index + 1}`,
            prompt: promptString,
            error: `API Error: ${response.status}`
          }
        }

        const data = await response.json()

        return {
          id: `img-${i + index}-${Date.now()}`,
          url: data.images?.[0]?.url || `https://via.placeholder.com/512x512/facc15/000000?text=No+URL+${i + index + 1}`,
          prompt: promptString
        }
      } catch (error) {
        const promptString = typeof prompt === 'string' ? prompt : prompt.prompt || String(prompt)
        console.error(`Error generating image ${i + index + 1}:`, error)

        return {
          id: `img-${i + index}-${Date.now()}`,
          url: `https://via.placeholder.com/512x512/ef4444/ffffff?text=Error+${i + index + 1}`,
          prompt: promptString,
          error: error.message
        }
      }
    })

    const batchResults = await Promise.all(batchPromises)
    results.push(...batchResults)

    // Add delay between batches
    if (i + batchSize < prompts.length) {
      await delay(1000)
    }
  }

  return results
}

export async function editImage(imageUrl, prompt) {
  try {
    // TEMPORARY: Mock implementation for testing
    await delay(1500)

    // Return a different placeholder image to show it "changed"
    return `https://via.placeholder.com/512x512/f59e0b/ffffff?text=Edited+Image`
  } catch (error) {
    console.error('Error editing image:', error)
    throw error
  }
}