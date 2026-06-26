import { setupAuthentication, closeAuthenticatedBrowser } from './login.js';
import { searchAndCollectJobs, scrapeAllJobDetails } from './scraper.js';
import { exportAll } from './exporter.js';
import { Logger } from './logger.js';

async function main() {
  let browser, context;

  try {
    Logger.info('=== Wuzzuf Job Scraper Started ===');

    // Authentication
    Logger.info('Step 1: Setting up authentication...');
    const auth = await setupAuthentication();
    browser = auth.browser;
    context = auth.context;

    // Job Search
    Logger.info('Step 2: Searching for jobs...');
    const searchKeyword = process.argv[2] || 'Node.js';
    const jobUrls = await searchAndCollectJobs(context, searchKeyword);

    if (jobUrls.length === 0) {
      Logger.error('No jobs found for the given search criteria');
      await closeAuthenticatedBrowser(browser, context);
      return;
    }

    // Data Extraction
    Logger.info('Step 3: Extracting job details...');
    const jobs = await scrapeAllJobDetails(context, jobUrls);

    // Export
    Logger.info('Step 4: Exporting data...');
    const exportPaths = await exportAll(jobs);

    Logger.success('=== Scraping Process Completed Successfully ===');
    Logger.info(`Total jobs scraped: ${jobs.length}`);
    Logger.info(`JSON export: ${exportPaths.jsonPath}`);
    Logger.info(`CSV export: ${exportPaths.csvPath}`);
  } catch (error) {
    Logger.error(`Fatal error: ${error.message}`);
    Logger.error('Scraping process failed');
    process.exit(1);
  } finally {
    Logger.info('Step 5: Cleaning up resources...');
    await closeAuthenticatedBrowser(browser, context);
  }
}

main().catch(error => {
  Logger.error(`Uncaught error: ${error.message}`);
  process.exit(1);
});