require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const distPath = path.join(__dirname, '..', 'dist');

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.use('/api/generate', require('./routes/generate'));
app.use('/api/blend', require('./routes/blend'));
app.use('/api/saved', require('./routes/saved'));

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(distPath));
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

