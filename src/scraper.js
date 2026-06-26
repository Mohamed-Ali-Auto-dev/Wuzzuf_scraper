import { Logger } from './logger.js';

// ═══════════════════════════════════════════════════════════════
// MAIN SELECTORS OBJECT
// ═══════════════════════════════════════════════════════════════
const SELECTORS = {
  searchResults: {
    jobCards: 'div:has(h2 a[href^="/"])',
    jobLink: 'h2 a[href^="/"]',
    pagination: {
      nextButton: 'li:last-child button',
    },
    noResults:'div:has-text("No results"), div:has-text("We didn\'t find")',
  },
  jobDetails: {
    title: 'h1',
    company: 'a[href^="/jobs/careers/"]',
    jobType: 'a[href*="/a/Full-Time"], a[href*="/a/Internship"], a[href*="/a/Part-Time"], a[href*="/a/Freelance"]',
    workplaceType: 'a[href*="/a/Remote"], a[href*="/a/On-Site"], a[href*="/a/Hybrid"]',
    location: '[class*="LocationTag"], [data-testid*="location"], span[class*="location"]',
    locationFallback: 'strong',
    postedDate: 'span:has-text("posted"), span:has-text("Posted")',
    metadataRows: 'section:has(h2:has-text("Job Details")) .css-1ajx53j',
    categoryItems: 'section:has-text("Job Categories") ul li a span',
    skillsTags: 'section:has(h4:has-text("Skills And Tools")) a span.css-1vi25m1',
    description: 'section:has(h2:has-text("Job Description")) div[dir="auto"]',
    requirements: 'section:has(h2:has-text("Job Requirements")) div[dir="auto"]',
  },
};

// ═══════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function waitForElement(page, selector, timeout = 5000) {
  try {
    await page.waitForSelector(selector, { timeout });
    return true;
  } catch (error) {
    Logger.debug(`Selector not found: ${selector}`);
    return false;
  }
}

async function safeGetText(page, selector) {
  try {
    const element = await page.$(selector);
    if (!element) return '';
    return await element.textContent() || '';
  } catch (error) {
    return '';
  }
}

async function safeGetAllTexts(page, selector) {
  try {
    const elements = await page.$$(selector);
    const texts = [];
    for (const element of elements) {
      const text = await element.textContent();
      if (text) texts.push(text.trim());
    }
    return texts;
  } catch (error) {
    return [];
  }
}

async function safeGetAllHrefs(page, selector) {
  try {
    const elements = await page.$$(selector);
    const hrefs = [];
    for (const element of elements) {
      const href = await element.getAttribute('href');
      if (href) {
        const fullUrl = href.startsWith('http') ? href : `https://wuzzuf.net${href}`;
        hrefs.push(fullUrl);
      }
    }
    return hrefs;
  } catch (error) {
    return [];
  }
}

export async function searchAndCollectJobs(context, keyword, maxPages = 5) {
  const page = await context.newPage();
  const jobUrls = [];
  const seenUrls = new Set();

  try {
    const searchUrl = `https://wuzzuf.net/search/jobs/?q=${encodeURIComponent(keyword)}`;
    Logger.info(`Navigating to search page: ${searchUrl}`);

    await page.goto(searchUrl, {
      waitUntil: 'networkidle',
      timeout: 30000
    });

    const noResults = await safeGetText(page, SELECTORS.searchResults.noResults);
    if (noResults.toLowerCase().includes('no results') || noResults.toLowerCase().includes('we didn\'t find')) {
      Logger.info('No jobs found for this search criteria');
      return [];
    }

    let currentPage = 1;

    while (currentPage <= maxPages) {
      Logger.info(`Processing page ${currentPage}...`);

      const hasResults = await waitForElement(page, SELECTORS.searchResults.jobCards, 10000);
      if (!hasResults) {
        Logger.debug('No job cards found on this page');
        break;
      }

      const links = await safeGetAllHrefs(page, SELECTORS.searchResults.jobLink);

      for (const url of links) {
        if (!seenUrls.has(url)) {
          seenUrls.add(url);
          jobUrls.push(url);
        }
      }

      Logger.info(`Found ${links.length} jobs on page ${currentPage}. Total unique: ${jobUrls.length}`);

      const nextButton = await page.$(SELECTORS.searchResults.pagination.nextButton);
      if (!nextButton) {
        Logger.info('No more pages available');
        break;
      }

      await Promise.all([
        page.waitForLoadState('networkidle'),
        nextButton.click()
      ]);

      currentPage++;
      await delay(2000);
    }

    Logger.success(`Collected ${jobUrls.length} unique job URLs`);
    return jobUrls;

  } catch (error) {
    Logger.error(`Error during job search: ${error.message}`);
    return jobUrls;
  } finally {
    await page.close();
  }
}

// ═══════════════════════════════════════════════════════════════
// SCRAPE SINGLE JOB DETAILS
// ═══════════════════════════════════════════════════════════════

export async function scrapeJobDetails(context, jobUrl) {
  const page = await context.newPage();

  try {
    Logger.debug(`Scraping job: ${jobUrl}`);

    await page.goto(jobUrl, {
      waitUntil: 'domcontentloaded',
      timeout: 30000
    });

    await page.waitForSelector(SELECTORS.jobDetails.title, { timeout: 8000 }).catch(() => {
      Logger.debug(`Title element not found within 8 s for: ${jobUrl}`);
    });

    await delay(3000);

    const title = await safeGetText(page, SELECTORS.jobDetails.title);
    const company = await safeGetText(page, SELECTORS.jobDetails.company);

    let location = await safeGetText(page, SELECTORS.jobDetails.location);
    if (!location) {
      const allStrongs = await safeGetAllTexts(page, SELECTORS.jobDetails.locationFallback);
      const locationPattern = /[A-Za-z\u0600-\u06FF ]+,\s*[A-Za-z\u0600-\u06FF ]+/;
      for (const text of allStrongs) {
        const match = text.match(locationPattern);
        if (match) { location = match[0]; break; }
      }
    }

    const jobType = await safeGetText(page, SELECTORS.jobDetails.jobType);
    const workplaceType = await safeGetText(page, SELECTORS.jobDetails.workplaceType);
    const postedDate = await safeGetText(page, SELECTORS.jobDetails.postedDate);
    const skills = await safeGetAllTexts(page, SELECTORS.jobDetails.skillsTags);
    const categories = await safeGetAllTexts(page, SELECTORS.jobDetails.categoryItems);
    const description = await safeGetText(page, SELECTORS.jobDetails.description);
    const requirements = await safeGetText(page, SELECTORS.jobDetails.requirements);

    let careerLevel = '';
    let experience = '';
    let salary = '';
    let educationLevel = '';

    const metadataRows = await page.$$(SELECTORS.jobDetails.metadataRows);

    for (const row of metadataRows) {
      try {
        const labelElement = await row.$('span:first-child');
        const valueElement = await row.$('span:last-child');

        if (!labelElement || !valueElement) continue;

        const labelText = (await labelElement.textContent() || '').trim().toLowerCase();
        const valueText = (await valueElement.textContent() || '').trim();

        if (labelText.includes('experience needed') || labelText.includes('experience')) {
          experience = valueText;
        } else if (labelText.includes('career level') || labelText.includes('career')) {
          careerLevel = valueText;
        } else if (labelText.includes('salary')) {
          salary = valueText;
        } else if (labelText.includes('education level') || labelText.includes('education')) {
          educationLevel = valueText;
        }
      } catch (e) {
        continue;
      }
    }

    const job = {
      title: title.trim(),
      company: company.trim(),
      location: location.trim(),
      careerLevel: careerLevel.trim(),
      experience: experience.trim(),
      employmentType: jobType.trim(),
      workplaceType: workplaceType.trim(),
      postedDate: postedDate.trim(),
      salary: salary.trim(),
      educationLevel: educationLevel.trim(),
      categories: categories,
      skills: skills,
      description: description.trim(),
      requirements: requirements.trim(),
      jobUrl: jobUrl,
      scrapedAt: new Date().toISOString()
    };

    Logger.debug(`Successfully scraped: ${job.title} at ${job.company}`);
    return job;

  } catch (error) {
    Logger.error(`Error scraping job ${jobUrl}: ${error.message}`);
    return null;
  } finally {
    await page.close();
  }
}

// ═══════════════════════════════════════════════════════════════
// SCRAPE ALL JOBS WITH DELAY
// ═══════════════════════════════════════════════════════════════

export async function scrapeAllJobDetails(context, jobUrls, delayMs = 2000) {
  const jobs = [];
  const total = jobUrls.length;

  Logger.info(`Starting to scrape ${total} jobs...`);

  for (let i = 0; i < total; i++) {
    Logger.info(`Processing job ${i + 1}/${total}`);

    const job = await scrapeJobDetails(context, jobUrls[i]);

    if (job) {
      jobs.push(job);
    }

    Logger.info(`Completed ${i + 1}/${total}. Total collected: ${jobs.length}`);

    if (i < total - 1) {
      Logger.debug(`Waiting ${delayMs}ms...`);
      await delay(delayMs);
    }
  }

  Logger.success(`Scraping complete! ${jobs.length}/${total} jobs successfully scraped`);

  return jobs;
}
export { SELECTORS };
