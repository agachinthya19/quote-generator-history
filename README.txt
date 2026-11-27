QUOTE GENERATOR WITH HISTORY

REQUIREMENTS
- Install Node.js (LTS version) from https://nodejs.org/
- Internet connection is needed for the public quote API and first-time npm install.

HOW TO RUN ON WINDOWS
1. Extract the ZIP file.
2. Open the extracted quote-generator-history folder.
3. Click the folder address bar, type cmd, and press Enter.
4. Run: npm install
5. After installation, run: npm start
6. Open Chrome and visit: http://localhost:3000
7. Keep the terminal window open while using the website.

FEATURES
- Gets a random quote from DummyJSON public API.
- Uses data/fallback-quotes.json if the API request fails.
- Saves favourites in quotes.db (SQLite database).
- Displays saved favourites after refreshing the page.
- Deletes saved favourites.
- Copies the current quote to clipboard.

PROJECT FILES
server.js                         Node.js backend and API routes
public/index.html                 Website structure
public/style.css                  Website design
public/app.js                     Frontend functionality
data/fallback-quotes.json         Local backup quote data
quotes.db                         Created automatically when the server runs

NOTE
The favourites are stored in one local database for this project. There is no user login system.
