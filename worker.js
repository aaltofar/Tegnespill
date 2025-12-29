export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      });
    }

    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    try {
      const { prompt } = await request.json();

      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=' + env.GEMINI_API_KEY, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Generate exactly 10 creative and varied drawing prompts related to "${prompt}". Return ONLY a JSON array of strings, nothing else. Example format: ["item1", "item2", "item3"]. Make them specific, fun, and suitable for drawing.`
            }]
          }]
        })
      });

      const data = await response.json();

      let wordsText = data.candidates[0].content.parts[0].text;
      wordsText = wordsText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

      const words = JSON.parse(wordsText);

      return new Response(JSON.stringify({ words }), {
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
  },
};
