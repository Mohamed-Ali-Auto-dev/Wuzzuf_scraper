import { chromium } from 'playwright';
import { promises as fs } from 'fs';
import { Logger } from './logger.js';

const AUTH_DIR = './auth';
const STORAGE_STATE_FILE = `${AUTH_DIR}/storageState.json`;

async function ensureAuthDir() {
  try {
    await fs.mkdir(AUTH_DIR, { recursive: true });
  } catch (error) {
    Logger.error(`Failed to create auth directory: ${error.message}`);
    throw error;
  }
}

async function storageStateExists() {
  try {
    await fs.access(STORAGE_STATE_FILE);
    return true;
  } catch {
    return false;
  }
}

async function loadStorageState() {
  try {
    const data = await fs.readFile(STORAGE_STATE_FILE, 'utf-8');
    Logger.success('Loaded existing authentication session');
    return JSON.parse(data);
  } catch (error) {
    Logger.debug(`No existing session found: ${error.message}`);
    return null;
  }
}

async function saveStorageState(context) {
  try {
    const storageState = await context.storageState();
    await fs.writeFile(STORAGE_STATE_FILE, JSON.stringify(storageState, null, 2));
    Logger.success('Authentication session saved');
  } catch (error) {
    Logger.error(`Failed to save storage state: ${error.message}`);
    throw error;
  }
}

async function authenticateUser(page) {
  Logger.info('Starting manual authentication process...');
  
  try {
    await page.goto('https://www.wuzzuf.net/a/login', {
      waitUntil: 'networkidle',
      timeout: 30000
    });

    Logger.info('Please complete the login process in the browser window');
    Logger.info('Waiting for authentication to complete...');

    // Wait for navigation to dashboard or home page after login
    await page.waitForNavigation({
      waitUntil: 'networkidle',
      timeout: 120000
    }).catch(() => {
      Logger.debug('No navigation detected, continuing');
    });

    // Additional wait to ensure session is established
    await page.waitForTimeout(2000);

    const isAuthenticated = await isSessionValid(page);
    if (isAuthenticated) {
      Logger.success('Authentication successful');
      return true;
    } else {
      Logger.error('Authentication appears to have failed');
      return false;
    }
  } catch (error) {
    Logger.error(`Authentication error: ${error.message}`);
    return false;
  }
}


async function isSessionValid(page) {
  try {
    await page.goto('https://wuzzuf.net/saved', {
      waitUntil: 'domcontentloaded',
      timeout: 15000
    });

    return !page.url().includes('/login');
  } catch (error) {
    return false;
  }
}

export async function setupAuthentication() {
  await ensureAuthDir();
  
  const browser = await chromium.launch({
    headless: false,
    args: ['--disable-blink-features=AutomationControlled']
  });

  let context, storageState;
  
  try {
    const hasStoredSession = await storageStateExists();
    
    if (hasStoredSession) {
      storageState = await loadStorageState();
      context = await browser.newContext({ storageState });
      
      const page = await context.newPage();
      const isValid = await isSessionValid(page);
      
      if (!isValid) {
        Logger.info('Stored session expired, re-authenticating...');
        await context.close();
        
        context = await browser.newContext();
        const newPage = await context.newPage();
        const authSuccess = await authenticateUser(newPage);
        
        if (authSuccess) {
          await saveStorageState(context);
        } else {
          throw new Error('Re-authentication failed');
        }
      } else {
        Logger.success('Existing session is valid');
      }
    } else {
      Logger.info('No stored session found, starting fresh authentication');
      context = await browser.newContext();
      const page = await context.newPage();
      const authSuccess = await authenticateUser(page);
      
      if (authSuccess) {
        await saveStorageState(context);
      } else {
        throw new Error('Initial authentication failed');
      }
    }

    return { browser, context };
  } catch (error) {
    Logger.error(`Authentication setup failed: ${error.message}`);
    if (context) await context.close();
    await browser.close();
    throw error;
  }
}

export async function closeAuthenticatedBrowser(browser, context) {
  try {
    if (context) await context.close();
    if (browser) await browser.close();
    Logger.success('Browser closed successfully');
  } catch (error) {
    Logger.error(`Error closing browser: ${error.message}`);
  }
}

