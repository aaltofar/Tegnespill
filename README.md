# Tegnespill - Drawing Game for Couples

A fun drawing game where you pick random prompts and race against time to draw them!

## Features

- **Word Bank**: Store drawing prompts manually or generate them with AI
- **AI Generation**: Use Google Gemini to generate 10 themed drawing prompts
- **Timer**: Customizable countdown (1-60 minutes)
- **Camera Capture**: Take photos of both drawings
- **History**: All your drawings saved locally with IndexedDB
- **Dark Mode**: Easy on the eyes

## How to Use

1. **Add words to the word bank**:
   - Go to "Ordbank" tab
   - Add words manually OR
   - Enter a theme (e.g., "Zelda", "Pokemon", "Food") and click "Generate with AI"

2. **Start a game**:
   - Go to "Nytt spill" tab
   - Click "Velg tilfeldig ord" to pick a random prompt
   - Set your drawing time
   - Click "Start tegning"

3. **Take photos**:
   - After the timer, take 2 photos (one for each drawing)
   - View them in the gallery
   - Download if you want!

4. **View history**:
   - Check "Alle tegninger" tab to see all your past drawings

## Setup for AI Features

To use AI word generation, you need to deploy a Cloudflare Worker:

1. Follow instructions in `CLOUDFLARE_SETUP.md`
2. Deploy the worker
3. Update `script.js` line 410 with your worker URL

Without AI, you can still use the app by adding words manually!

## Deployment to GitHub Pages

1. Push to GitHub
2. Go to Settings → Pages
3. Set source to "main" branch
4. Your site will be live at `https://yourusername.github.io/tegnespill`

## Technologies

- Vanilla HTML, CSS, JavaScript
- IndexedDB for local storage
- Cloudflare Workers for serverless AI API calls
- Google Gemini API for prompt generation
