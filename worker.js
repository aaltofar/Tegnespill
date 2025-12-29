export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, GET',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      });
    }

    if (request.method === 'GET') {
      try {
        const listResponse = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + env.GEMINI_API_KEY);
        const models = await listResponse.json();
        return new Response(JSON.stringify(models, null, 2), {
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        });
      } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        });
      }
    }

    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    try {
      const { prompt } = await request.json();

      if (!env.GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY not configured. Run: wrangler secret put GEMINI_API_KEY');
      }

      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=' + env.GEMINI_API_KEY, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Generate exactly 10 creative and varied drawing prompts related to "${prompt}".

Rules:
- Return ONLY a JSON array of strings, nothing else
- All prompts must be in Norwegian
- Make them specific, fun, and suitable for a couples drawing game
- Vary the difficulty and detail level, but lean towards easy
- Make them visual and concrete (not abstract concepts)
- Make them cute and romantic when appropriate
- Focus on objects and characters (not landscapes)
- The difficulty level should be easy to medium

Example format: ["Mario med en stjerne", "Link og Mastersverdet", "En Octorok"]`
            }]
          }]
        })
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`Gemini API error: ${response.status} - ${errorData}`);
      }

      const data = await response.json();

      console.log('Gemini response:', JSON.stringify(data, null, 2));

      if (data.error) {
        throw new Error(`Gemini API error: ${data.error.message}`);
      }

      if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
        throw new Error(`Unexpected Gemini response structure. Got: ${JSON.stringify(data).substring(0, 500)}`);
      }

      let wordsText = data.candidates[0].content.parts[0].text;
      wordsText = wordsText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

      const words = JSON.parse(wordsText);

      if (!Array.isArray(words) || words.length === 0) {
        throw new Error('Invalid words format from AI');
      }

      return new Response(JSON.stringify({ words }), {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      });
    } catch (error) {
      console.error('Worker error:', error);
      return new Response(JSON.stringify({
        error: error.message,
        details: error.stack
      }), {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }
  },
};
