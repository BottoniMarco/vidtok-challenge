# Vidtok Challenge

AI-powered video storyboard generator built with Next.js, fabric.js, and Remotion.

## Setup

1. Copy environment variables:
   ```bash
   cp .env.local.example .env.local
   ```

2. Add your API keys to `.env.local`:
   - OPENROUTER_API_KEY: Your OpenRouter API key
   - FAL_KEY: Your fal.ai API key

3. Install dependencies:
   ```bash
   npm install
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

## Features

- Landing page with idea input
- AI-generated storyboard prompts via OpenRouter
- Image generation using fal.ai
- Drag/resize/rotate canvas with fabric.js
- Video preview with Remotion
- Auto-save to localStorage

## Tech Stack

- Next.js 14 (App Router)
- TailwindCSS
- fabric.js
- Remotion
- OpenRouter API
- fal.ai API

## Project Structure

```
src/
├── app/           # Next.js App Router pages
├── components/    # React components
├── lib/          # Utilities and API helpers
remotion/         # Remotion video components
```