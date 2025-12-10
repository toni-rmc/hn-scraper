# HN Scraper

A web scraper made with Playwright for Hacker News that filters posts by keyword and extracts comments with usernames from discussion threads.

## Features

- 🔍 Filters Hacker News posts by custom search token or tokens (case-insensitive, whole word matching)
- 📝 Extracts post titles, URLs, and discussion links
- 💬 Scrapes all comments and usernames from each filtered discussion thread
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

Edit `config.js` to set your default search token:

```javascript
export const SEARCH_TOKEN = 'rust';  // Change to your desired keyword
```

The scraper will find posts where your search token appears as a complete word (e.g., "rust" will match "Rust programming" but not "trust issues").

## Usage

Run the scraper:

```bash
node hn-scraper.js
```

The scraper will:
1. Navigate to Hacker News front page
2. Filter posts and extract titles containing your search token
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

## Usage

### Basic Usage

Run the scraper with default settings from `config.js`:
```bash
node hn-scraper.js
```

### Command Line Options

The scraper supports several command-line options for customization:
```bash
node hn-scraper.js [options]
```

**Available Options:**

| Option | Alias | Description | Default | Example |
|--------|-------|-------------|---------|---------|
| `--search <tokens...>` | `-s` | Search tokens to filter posts (supports multiple) | From config.js | `-s small hash table` |
| `--delay <ms>` | | Delay between requests in milliseconds | `0` | `--delay 2000` |
| `--debug` | `-d` | Show browser window (non-headless mode) | `false` | `-d` |
| `-h` | | Show help message |  | `-h` |

### Examples

**Search for single keyword:**
```bash
node hn-scraper.js -s rust
```

**Search for multiple keywords in exact order:**
```bash
node hn-scraper.js -s modern data client
node hn-scraper.js --search Go vs C++
```

**Add delay between requests (2 seconds):**
```bash
node hn-scraper.js -s rust --delay 2000
```

**Run in debug mode (see browser):**
```bash
node hn-scraper.js -s javascript -d
node hn-scraper.js -s python --debug
```

**Combine multiple options:**
```bash
node hn-scraper.js -s javascript --delay 1500 --debug
```

### Tips

- Use `--delay` to avoid overwhelming Hacker News servers (recommended: 1000-3000ms)
- Use `--debug` mode when developing to see what's happening
- Multiple search tokens will match posts where all tokens appear as complete words in the exact order specified

## License

MIT

## Disclaimer

This scraper is for educational purposes. Please respect Hacker News's terms of service and don't abuse their servers with excessive requests. Consider adding rate limiting for large-scale scraping.