const express = require('express');
const { buildFallbackBlend, createStructuredMessage } = require('./anthropic');

const router = express.Router();

router.post('/', async (req, res) => {
  const { ideaA, ideaB } = req.body;

  if (!ideaA || !ideaB) {
    return res.status(400).json({ error: 'Two ideas are required to blend.' });
  }

  const prompt = `Blend these two AI project ideas into one stronger, more creative hybrid project.

Idea 1: "${ideaA.name}" - ${ideaA.what}
Idea 2: "${ideaB.name}" - ${ideaB.what}

Return ONLY valid JSON:
{
  "name": "blended project name",
  "tagline": "one sentence hook",
  "what": "what it does and how AI is involved (2-3 sentences)",
  "why": "why this blend is uniquely powerful (1-2 sentences)",
  "start": "one concrete first step"
}`;

  try {
    const idea = await createStructuredMessage({ prompt, maxTokens: 900 });
    return res.json({ idea, source: 'anthropic' });
  } catch (error) {
    if (error.message === 'ANTHROPIC_API_KEY_NOT_CONFIGURED') {
      return res.json({
        idea: buildFallbackBlend(ideaA, ideaB),
        source: 'demo',
      });
    }

    return res.status(500).json({ error: error.message || 'Failed to blend ideas.' });
  }
});

module.exports = router;

