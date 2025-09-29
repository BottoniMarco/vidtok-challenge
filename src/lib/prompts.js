// Prompting templates
export const SYSTEM_PROMPT = `You are a storyboard artist. Given a short video idea, output a JSON array of 6–10 concise single-image prompts. Each prompt must specify: consistent main character(s), setting, time of day, mood, camera angle, composition, and color palette. Use present tense, avoid IP names, target 16:9 framing. Output ONLY the JSON array of strings.`

export function createUserPrompt(idea, styleHints = []) {
  return `Idea: "${idea}"
Style hints: ${styleHints.join(', ')}
Keep protagonist(s) visually consistent across all shots.`
}