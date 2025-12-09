# HN Scraper

A Playwright-based web scraper for Hacker News that filters posts by keyword and extracts comments with usernames from discussion threads.

## Features

- 🔍 Filters Hacker News posts by custom search token (case-insensitive, whole word matching)
- 📝 Extracts post titles, URLs, and discussion links
- 💬 Scrapes all comments and usernames from each discussion thread
- 📊 Exports data to JSON format with hierarchical structure
- ⚡ Configurable and easy to customize

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## Installation

1. Clone or download this project:
```bash
cd hn-scraper
```

2. Install dependencies:
```bash
npm install
```

3. Install Playwright browsers (first time only):
```bash
npx playwright install
```

## Configuration

Edit `config.js` to set your search token:

```javascript
export const SEARCH_TOKEN = 'rust';  // Change to your desired keyword
```

The scraper will find posts where your search token appears as a complete word (e.g., "rust" will match "Rust programming" but not "trust issues").

## Usage

Run the scraper:

```bash
npm start
```

Or directly:

```bash
node scraper.js
```

The scraper will:
1. Navigate to Hacker News front page
2. Filter posts containing your search token
3. Visit each matching post's discussion page
4. Extract all comments and usernames
5. Save results to `hackernews-titles.json`

## Output Format

The scraper generates a JSON file with the following structure:

```json
{
  "scrapedAt": "2025-12-09T10:30:00.000Z",
  "totalTitles": 5,
  "searchToken": "rust",
  "titles": [
    {
      "title": "New features in Rust 1.70",
      "articleUrl": "https://example.com/rust-1.70",
      "discussionUrl": "https://news.ycombinator.com/item?id=12345",
      "discussionId": "12345",
      "comments": [
        {
          "username": "user123",
          "comment": "This is a great update!"
        },
        {
          "username": "developer456",
          "comment": "Finally, this feature has arrived."
        }
      ]
    }
  ]
}
```

## Customization

### Change Headless Mode

To see the browser in action while scraping, edit `scraper.js`:

```javascript
const browser = await chromium.launch({ headless: false });
```

### Adjust Timeout

Modify the timeout for slow-loading pages:

```javascript
await newPage.goto(item.discussionUrl, { 
  waitUntil: 'networkidle',
  timeout: 60000  // 60 seconds
});
```

### Filter Logic

The current implementation uses whole-word matching with regex. To change to simple substring matching, modify the filter in `scraper.js`:

```javascript
.filter(item => item.title.toLowerCase().includes(language.toLowerCase()))
```

## Project Structure

```
hn-scraper/
├── scraper.js           # Main scraper script
├── config.js            # Configuration file
├── package.json         # Project dependencies
├── README.md            # This file
└── hackernews-titles.json  # Output file (generated)
```

## Troubleshooting

**Error: "Cannot find module 'playwright'"**
- Run `npm install` to install dependencies

**Timeout errors**
- Increase the timeout value in the `goto()` calls
- Check your internet connection

**Empty results**
- Verify your search token matches actual post titles on Hacker News
- Try a more common keyword like "javascript" or "python"

**Rate limiting**
- Add delays between requests if scraping many pages
- Consider running in headless mode for better performance

## Dependencies

- [Playwright](https://playwright.dev/) - Browser automation framework

## License

MIT

## Disclaimer

This scraper is for educational purposes. Please respect Hacker News's terms of service and don't abuse their servers with excessive requests. Consider adding rate limiting for large-scale scraping.