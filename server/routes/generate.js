const express = require('express');
const { buildFallbackIdeas, createStructuredMessage } = require('./anthropic');

const router = express.Router();

router.post('/', async (req, res) => {
  const { domain, uniqueness } = req.body;

  if (!domain || !uniqueness) {
    return res.status(400).json({ error: 'Domain and uniqueness are required.' });
  }

  const prompt = `You are Spark, an elite AI-native product strategist.
Generate exactly 3 unique AI project ideas for the domain "${domain}".
Uniqueness level: "${uniqueness}".

Rules:
- Each idea must be distinct from the others.
- AI must be central to the product's core behavior, not a bolt-on chatbot.
- Favor concrete, buildable ideas over vague concepts.
- Make the concepts feel fresh, surprising, and useful.

Respond with ONLY valid JSON. No markdown, no explanation.
[
  {
    "name": "catchy project name",
    "tagline": "one sentence hook",
    "what": "what it does and how AI is involved (2-3 sentences)",
    "why": "why it's unique / never been done (1-2 sentences)",
    "start": "one concrete first step to begin building this"
  }
]`;

  try {
    const ideas = await createStructuredMessage({ prompt, maxTokens: 1400 });
    if (!Array.isArray(ideas)) {
      throw new Error('AI response did not contain an array of ideas.');
    }

    return res.json({ ideas, source: 'anthropic' });
  } catch (error) {
    if (error.message === 'ANTHROPIC_API_KEY_NOT_CONFIGURED') {
      return res.json({
        ideas: buildFallbackIdeas(domain, uniqueness),
        source: 'demo',
      });
    }

    return res.status(500).json({ error: error.message || 'Failed to generate ideas.' });
  }
});

module.exports = router;

