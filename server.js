const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = 3000;
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// SQLite database is created automatically the first time the server starts.
const db = new sqlite3.Database(path.join(__dirname, 'quotes.db'));
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS favorites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quote TEXT NOT NULL,
    author TEXT NOT NULL,
    topic TEXT DEFAULT 'General',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(quote, author)
  )`);
});

const fallbackQuotes = require('./data/fallback-quotes.json');

// Get a random quote from the public API. If it is unavailable, use local data.
app.get('/api/quote', async (req, res) => {
  try {
    const response = await fetch('https://dummyjson.com/quotes/random');
    if (!response.ok) throw new Error('Quote API is unavailable');
    const data = await response.json();
    res.json({
      quote: data.quote,
      author: data.author,
      topic: 'General',
      source: 'api'
    });
  } catch (error) {
    const item = fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
    res.json({ ...item, source: 'fallback' });
  }
});

// Save a quote to the favourites database.
app.post('/api/favorites', (req, res) => {
  const { quote, author, topic } = req.body;
  if (!quote || !author) return res.status(400).json({ error: 'Quote and author are required.' });

  db.run(
    'INSERT OR IGNORE INTO favorites (quote, author, topic) VALUES (?, ?, ?)',
    [quote, author, topic || 'General'],
    function (error) {
      if (error) return res.status(500).json({ error: 'Could not save favourite.' });
      res.json({ message: this.changes ? 'Quote saved to favourites.' : 'This quote is already in favourites.' });
    }
  );
});

// Get all saved favourites, newest first.
app.get('/api/favorites', (req, res) => {
  db.all('SELECT * FROM favorites ORDER BY id DESC', [], (error, rows) => {
    if (error) return res.status(500).json({ error: 'Could not load favourites.' });
    res.json(rows);
  });
});

// Delete one favourite.
app.delete('/api/favorites/:id', (req, res) => {
  db.run('DELETE FROM favorites WHERE id = ?', [req.params.id], function (error) {
    if (error) return res.status(500).json({ error: 'Could not delete favourite.' });
    res.json({ message: 'Favourite deleted.' });
  });
});

app.listen(PORT, () => {
  console.log(`Quote Generator is running at http://localhost:${PORT}`);
});
