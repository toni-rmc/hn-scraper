import { chromium } from 'playwright';
import { program } from 'commander';
import fs from 'fs/promises';

import { SEARCH_TOKEN } from './config.js';

program
  .option('-s, --search <tokens...>', 'search token', SEARCH_TOKEN.trim().split(/\s+/))
  .option('--delay <ms>', 'delay between requests in milliseconds', parseInt, 0)
  .option('-d, --debug', 'run in debug mode (show browser)')
  .parse();

const options = program.opts();

async function scrapeHackerNews() {
  // Launch browser
  const browser = await chromium.launch({ headless: options.debug ? false : true });
  const context = await browser.newContext();
  const page = await context.newPage();
  const search = options.search.join(' ');
  const token_escaped= search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // Escape special regex chars
  const token_regex = new RegExp(`(\\b|[\\s,|\\[\\]()!{}/\\.\\\"'])${token_escaped}(?![\\+\\-])(\\b|[\\s,|\\[\\]()!{}/\\.\\\"'])`, 'i');

  try {
    console.log('Navigating to Hacker News...');
    await page.goto('https://news.ycombinator.com/', { 
      waitUntil: 'networkidle' 
    });

    console.log(`Extracting titles containing the token: ${search}`);
    // Extract all story titles and their discussion links
    const titles = await page.$$eval('.athing', (elements, token_regex) => 
      elements.map(el => {
        // Get the title from .titleline > a (first link)
        const titleLink = el.querySelector('.titleline > a');

        // Get the next row (sibling tr) which contains the subtext
        const nextRow = el.nextElementSibling;
        const discussionLink = nextRow ? nextRow.querySelector('a[href*="item?id="]') : null;

        return {
          title: titleLink ? titleLink.textContent.trim() : '',
          articleUrl: titleLink ? titleLink.href : '',
          discussionUrl: discussionLink ? discussionLink.href : '',
          discussionId: discussionLink ? discussionLink.href.match(/id=(\d+)/)?.[1] : ''
        };
      }).filter(item => item.title.match(token_regex)),
      token_regex
    );

    console.log(`Found ${titles.length} titles`);

    const navigationPromises = titles.map(navigatePages(context));
    await Promise.all(navigationPromises);

    // Save to JSON file
    const output = {
      scrapedAt: new Date().toISOString(),
      totalTitles: titles.length,
      searchToken: search,
      titles: titles
    };

    await fs.writeFile(
      'hackernews-titles.json', 
      JSON.stringify(output, null, 2),
      'utf-8'
    );

    console.log('✓ Titles saved to hackernews-titles.json');
    
    // Also log the titles to console
    titles.forEach((item, index) => {
      console.log(`${index + 1}. ${item.title}`);
    });

  } catch (error) {
    console.error('Error scraping:', error);
  } finally {
      await page.waitForTimeout(5000); // Wait a bit before closing
      await page.close();
      await context.close();
      await browser.close();
  }
}

function navigatePages(context) {
  return async (title, index) => {
    const page = await context.newPage();
    try {
      // Throttle requests if delay is set
      if (options.delay > 0) {
        if (index + 1 > 1) {
          await page.waitForTimeout(options.delay * (index + 1));
        } else {
		  await page.waitForTimeout(options.delay);
		}
      }
      console.log(`Navigating to discussion for: ${title.title}`);
      await page.goto(title.discussionUrl, { waitUntil: 'networkidle' });

      const comments = await page.$$eval('td.default', (elements) =>
        elements.map(el => {
          const username = el.querySelector('a.hnuser');
          const comment = el.querySelector('div.commtext');

          return {
            username: username ? username.textContent.trim() : 'unknown',
            comment: comment ? comment.textContent.trim() : ''
          };
        })
    );
	  
      title['comments'] = comments;
    } catch (error) {
      console.error(`Error navigating to discussion for ${title.title}:`, error);
    } finally {
      await page.close();
    }
  }
}

// Run the scraper
scrapeHackerNews();
