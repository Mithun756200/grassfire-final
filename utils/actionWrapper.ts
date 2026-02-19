import { Page } from '@playwright/test';
import { artifactCollector } from '../artifactCollector';
import { logger } from '../logger';
import * as fs from 'fs';
import * as path from 'path';

async function captureScreenshot(page: Page, stepDescription: string): Promise<string> {
  const timestamp = Date.now();
  const sanitized = stepDescription.replace(/[^a-zA-Z0-9]/g, '_');
  const filename = `${sanitized}_${timestamp}.png`;
  const filepath = path.join(process.cwd(), 'artifacts', 'screenshots', filename);
  
  fs.mkdirSync(path.dirname(filepath), { recursive: true });
  await page.screenshot({ path: filepath, fullPage: true });
  
  return filepath;
}

async function captureDOMSnapshot(page: Page, stepDescription: string): Promise<string> {
  const timestamp = Date.now();
  const sanitized = stepDescription.replace(/[^a-zA-Z0-9]/g, '_');
  const filename = `${sanitized}_${timestamp}.html`;
  const filepath = path.join(process.cwd(), 'artifacts', 'dom', filename);
  
  fs.mkdirSync(path.dirname(filepath), { recursive: true });
  const html = await page.content();
  fs.writeFileSync(filepath, html);
  
  return filepath;
}

export async function wrappedNavigate(
  page: Page,
  url: string,
  description: string
): Promise<void> {
  const startTime = new Date().toISOString();
  const startMs = Date.now();
  
  logger.info(`Navigating: ${description}`, { url });
  
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    
    const endTime = new Date().toISOString();
    const duration = Date.now() - startMs;
    
    const screenshotPath = await captureScreenshot(page, description);
    
    artifactCollector.addStep({
      action: 'navigate',
      description,
      value: url,
      start_time: startTime,
      end_time: endTime,
      duration_ms: duration,
      status: 'passed',
      screenshot_path: screenshotPath
    });
    
    logger.info(`Navigation completed: ${description}`);
  } catch (error) {
    const endTime = new Date().toISOString();
    const duration = Date.now() - startMs;
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    const screenshotPath = await captureScreenshot(page, `FAILED_${description}`);
    const domPath = await captureDOMSnapshot(page, `FAILED_${description}`);
    
    artifactCollector.addStep({
      action: 'navigate',
      description,
      value: url,
      start_time: startTime,
      end_time: endTime,
      duration_ms: duration,
      status: 'failed',
      screenshot_path: screenshotPath,
      dom_snapshot_path: domPath,
      error: errorMessage
    });
    
    logger.error(`Navigation failed: ${description}`, { error: errorMessage });
    throw error;
  }
}

export async function wrappedClick(
  page: Page,
  selector: string,
  description: string
): Promise<void> {
  const startTime = new Date().toISOString();
  const startMs = Date.now();
  
  logger.info(`Clicking: ${description}`, { selector });
  
  try {
    await page.click(selector);
    
    const endTime = new Date().toISOString();
    const duration = Date.now() - startMs;
    
    const screenshotPath = await captureScreenshot(page, description);
    
    artifactCollector.addStep({
      action: 'click',
      description,
      selector,
      start_time: startTime,
      end_time: endTime,
      duration_ms: duration,
      status: 'passed',
      screenshot_path: screenshotPath
    });
    
    logger.info(`Click completed: ${description}`);
  } catch (error) {
    const endTime = new Date().toISOString();
    const duration = Date.now() - startMs;
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    const screenshotPath = await captureScreenshot(page, `FAILED_${description}`);
    const domPath = await captureDOMSnapshot(page, `FAILED_${description}`);
    
    artifactCollector.addStep({
      action: 'click',
      description,
      selector,
      start_time: startTime,
      end_time: endTime,
      duration_ms: duration,
      status: 'failed',
      screenshot_path: screenshotPath,
      dom_snapshot_path: domPath,
      error: errorMessage
    });
    
    logger.error(`Click failed: ${description}`, { error: errorMessage });
    throw error;
  }
}

export async function wrappedFill(
  page: Page,
  selector: string,
  value: string,
  description: string
): Promise<void> {
  const startTime = new Date().toISOString();
  const startMs = Date.now();
  
  logger.info(`Filling: ${description}`, { selector });
  
  try {
    await page.fill(selector, value);
    
    const endTime = new Date().toISOString();
    const duration = Date.now() - startMs;
    
    const screenshotPath = await captureScreenshot(page, description);
    
    artifactCollector.addStep({
      action: 'fill',
      description,
      selector,
      value,
      start_time: startTime,
      end_time: endTime,
      duration_ms: duration,
      status: 'passed',
      screenshot_path: screenshotPath
    });
    
    logger.info(`Fill completed: ${description}`);
  } catch (error) {
    const endTime = new Date().toISOString();
    const duration = Date.now() - startMs;
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    const screenshotPath = await captureScreenshot(page, `FAILED_${description}`);
    const domPath = await captureDOMSnapshot(page, `FAILED_${description}`);
    
    artifactCollector.addStep({
      action: 'fill',
      description,
      selector,
      value,
      start_time: startTime,
      end_time: endTime,
      duration_ms: duration,
      status: 'failed',
      screenshot_path: screenshotPath,
      dom_snapshot_path: domPath,
      error: errorMessage
    });
    
    logger.error(`Fill failed: ${description}`, { error: errorMessage });
    throw error;
  }
}

export async function wrappedAssertText(
  page: Page,
  selector: string,
  expectedText: string,
  description: string
): Promise<void> {
  const startTime = new Date().toISOString();
  const startMs = Date.now();
  
  logger.info(`Asserting text: ${description}`, { selector, expectedText });
  
  try {
    const element = await page.locator(selector);
    const actualText = await element.textContent();
    
    if (actualText?.includes(expectedText)) {
      const endTime = new Date().toISOString();
      const duration = Date.now() - startMs;
      
      const screenshotPath = await captureScreenshot(page, description);
      
      artifactCollector.addStep({
        action: 'assert_text',
        description,
        selector,
        value: expectedText,
        start_time: startTime,
        end_time: endTime,
        duration_ms: duration,
        status: 'passed',
        screenshot_path: screenshotPath
      });
      
      logger.info(`Assertion passed: ${description}`);
    } else {
      throw new Error(`Expected text "${expectedText}" not found. Actual: "${actualText}"`);
    }
  } catch (error) {
    const endTime = new Date().toISOString();
    const duration = Date.now() - startMs;
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    const screenshotPath = await captureScreenshot(page, `FAILED_${description}`);
    const domPath = await captureDOMSnapshot(page, `FAILED_${description}`);
    
    artifactCollector.addStep({
      action: 'assert_text',
      description,
      selector,
      value: expectedText,
      start_time: startTime,
      end_time: endTime,
      duration_ms: duration,
      status: 'failed',
      screenshot_path: screenshotPath,
      dom_snapshot_path: domPath,
      error: errorMessage
    });
    
    logger.error(`Assertion failed: ${description}`, { error: errorMessage });
    throw error;
  }
}

export async function wrappedWaitFor(
  page: Page,
  selector: string,
  description: string,
  timeout: number = 5000
): Promise<void> {
  const startTime = new Date().toISOString();
  const startMs = Date.now();
  
  logger.info(`Waiting for: ${description}`, { selector, timeout });
  
  try {
    await page.waitForSelector(selector, { timeout });
    
    const endTime = new Date().toISOString();
    const duration = Date.now() - startMs;
    
    const screenshotPath = await captureScreenshot(page, description);
    
    artifactCollector.addStep({
      action: 'wait_for',
      description,
      selector,
      start_time: startTime,
      end_time: endTime,
      duration_ms: duration,
      status: 'passed',
      screenshot_path: screenshotPath
    });
    
    logger.info(`Wait completed: ${description}`);
  } catch (error) {
    const endTime = new Date().toISOString();
    const duration = Date.now() - startMs;
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    const screenshotPath = await captureScreenshot(page, `FAILED_${description}`);
    const domPath = await captureDOMSnapshot(page, `FAILED_${description}`);
    
    artifactCollector.addStep({
      action: 'wait_for',
      description,
      selector,
      start_time: startTime,
      end_time: endTime,
      duration_ms: duration,
      status: 'failed',
      screenshot_path: screenshotPath,
      dom_snapshot_path: domPath,
      error: errorMessage
    });
    
    logger.error(`Wait failed: ${description}`, { error: errorMessage });
    throw error;
  }
}
