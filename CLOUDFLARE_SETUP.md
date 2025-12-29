# Cloudflare Worker Setup

## Steps to deploy:

1. **Install Wrangler (Cloudflare CLI)**
   ```bash
   npm install -g wrangler
   ```

2. **Login to Cloudflare**
   ```bash
   wrangler login
   ```

3. **Get Google Gemini API Key**
   - Go to https://makersuite.google.com/app/apikey
   - Click "Create API Key"
   - Copy your API key

4. **Add API key to Cloudflare Worker**
   ```bash
   wrangler secret put GEMINI_API_KEY
   ```
   (Paste your API key when prompted)

5. **Deploy the worker**
   ```bash
   wrangler deploy
   ```

6. **Update your website**
   - Copy the worker URL from the deployment output
   - In `script.js`, replace `YOUR_CLOUDFLARE_WORKER_URL` with your worker URL
   - Example: `https://tegnespill-ai.your-username.workers.dev`

## Testing locally:

```bash
wrangler dev
```

This will start a local server at http://localhost:8787

## Worker URL format:
Your worker will be available at:
`https://tegnespill-ai.YOUR_SUBDOMAIN.workers.dev`

## Free tier limits:
- 100,000 requests per day
- Perfect for personal use!
