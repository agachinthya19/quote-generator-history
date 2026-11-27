const quoteText = document.getElementById('quoteText');
const quoteAuthor = document.getElementById('quoteAuthor');
const quoteSource = document.getElementById('quoteSource');
const message = document.getElementById('message');
const newQuoteBtn = document.getElementById('newQuoteBtn');
const favoriteBtn = document.getElementById('favoriteBtn');
const copyBtn = document.getElementById('copyBtn');
const favoritesList = document.getElementById('favoritesList');
const favoriteCount = document.getElementById('favoriteCount');

let currentQuote = null;

async function getNewQuote() {
  newQuoteBtn.disabled = true;
  message.textContent = 'Loading a quote...';
  try {
    const response = await fetch('/api/quote');
    if (!response.ok) throw new Error('Could not get a quote.');
    currentQuote = await response.json();
    quoteText.textContent = currentQuote.quote || currentQuote.text;
    quoteAuthor.textContent = '— ' + currentQuote.author;
    quoteSource.textContent = currentQuote.source === 'fallback' ? 'Using local fallback data' : 'Fetched from public API';
    message.textContent = '';
  } catch (error) {
    message.textContent = error.message;
  } finally {
    newQuoteBtn.disabled = false;
  }
}

async function saveFavorite() {
  if (!currentQuote) {
    message.textContent = 'Please get a quote first.';
    return;
  }
  const quote = currentQuote.quote || currentQuote.text;
  try {
    const response = await fetch('/api/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quote, author: currentQuote.author, topic: currentQuote.topic || 'General' })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not save quote.');
    message.textContent = result.message;
    loadFavorites();
  } catch (error) {
    message.textContent = error.message;
  }
}

async function loadFavorites() {
  try {
    const response = await fetch('/api/favorites');
    const favorites = await response.json();
    favoriteCount.textContent = `${favorites.length} saved`;
    favoritesList.innerHTML = '';
    if (favorites.length === 0) {
      favoritesList.innerHTML = '<p class="empty-state">Your saved quotes will appear here.</p>';
      return;
    }
    favorites.forEach(item => {
      const card = document.createElement('article');
      card.className = 'favorite-item';
      const content = document.createElement('div');
      const quote = document.createElement('p');
      quote.className = 'favorite-quote';
      quote.textContent = `“${item.quote}”`;
      const author = document.createElement('p');
      author.className = 'favorite-author';
      author.textContent = `— ${item.author}`;
      const topic = document.createElement('span');
      topic.className = 'favorite-topic';
      topic.textContent = item.topic || 'General';
      content.append(quote, author, topic);
      const deleteButton = document.createElement('button');
      deleteButton.className = 'delete-btn';
      deleteButton.textContent = 'Delete';
      deleteButton.addEventListener('click', () => deleteFavorite(item.id));
      card.append(content, deleteButton);
      favoritesList.appendChild(card);
    });
  } catch (error) {
    favoritesList.innerHTML = '<p class="empty-state">Could not load favourite history.</p>';
  }
}

async function deleteFavorite(id) {
  try {
    const response = await fetch(`/api/favorites/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Could not delete favourite.');
    loadFavorites();
  } catch (error) {
    message.textContent = error.message;
  }
}

async function copyQuote() {
  if (!currentQuote) {
    message.textContent = 'Please get a quote first.';
    return;
  }
  const text = `“${currentQuote.quote || currentQuote.text}” — ${currentQuote.author}`;
  try {
    await navigator.clipboard.writeText(text);
    message.textContent = 'Quote copied to clipboard!';
  } catch (error) {
    message.textContent = 'Copy failed. Please copy the quote manually.';
  }
}

newQuoteBtn.addEventListener('click', getNewQuote);
favoriteBtn.addEventListener('click', saveFavorite);
copyBtn.addEventListener('click', copyQuote);

getNewQuote();
loadFavorites();
