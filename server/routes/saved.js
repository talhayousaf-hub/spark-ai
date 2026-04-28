const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();
const FILE = path.join(__dirname, '..', 'data', 'saved.json');

function readIdeas() {
  if (!fs.existsSync(FILE)) {
    return [];
  }

  try {
    const raw = fs.readFileSync(FILE, 'utf8');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeIdeas(data) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

router.get('/', (_req, res) => {
  res.json(readIdeas());
});

router.post('/', (req, res) => {
  const ideas = readIdeas();
  const payload = req.body || {};

  if (!payload.name || !payload.tagline) {
    return res.status(400).json({ error: 'Idea name and tagline are required.' });
  }

  const idea = {
    ...payload,
    id: payload.id || Date.now(),
    savedAt: new Date().toISOString(),
  };

  writeIdeas([idea, ...ideas.filter((item) => String(item.id) !== String(idea.id))]);
  return res.status(201).json(idea);
});

router.delete('/:id', (req, res) => {
  const ideas = readIdeas().filter((idea) => String(idea.id) !== req.params.id);
  writeIdeas(ideas);
  res.json({ success: true });
});

module.exports = router;

