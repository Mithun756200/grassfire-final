import { test as base, Page } from '@playwright/test';
import { artifactCollector } from '../artifactCollector';
import { logger } from '../logger';
import { FailureContext, ConsoleLog, NetworkLog } from '../types';
import * as path from 'path';
import * as fs from 'fs';

export const test = base.extend<{ 
  page: Page;
  testContext: { testName: string; testFile: string };
}>({
  testContext: async ({}, use, testInfo) => {
    const testName = testInfo.title;
    const testFile = path.relative(process.cwd(), testInfo.file);
    
    await use({ testName, testFile });
  },
  
  page: async ({ page, testContext }, use, testInfo) => {
    const { testName, testFile } = testContext;
    
    // Start artifact collection
    artifactCollector.startTest(testName, testFile);
    logger.info(`Test started: ${testName}`);
    
    // Capture console logs
    page.on('console', msg => {
      const consoleLog: ConsoleLog = {
        timestamp: new Date().toISOString(),
        type: msg.type() as ConsoleLog['type'],
        message: msg.text(),
        location: msg.location().url
      };
      artifactCollector.addConsoleLog(consoleLog);
    });
    
    // Capture network logs
    page.on('response', async response => {
      const request = response.request();
      const timing = response.timing();
      
      const networkLog: NetworkLog = {
        timestamp: new Date().toISOString(),
        method: request.method(),
        url: request.url(),
        status: response.status(),
        duration_ms: timing.responseEnd
      };
      artifactCollector.addNetworkLog(networkLog);
    });
    
    // Use the page
    await use(page);
    
    // Capture performance metrics
    const performanceMetrics = await page.evaluate(() => {
      const perf = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return {
        load_time_ms: perf.loadEventEnd - perf.loadEventStart,
        dom_content_loaded_ms: perf.domContentLoadedEventEnd - perf.domContentLoadedEventStart,
        first_paint_ms: performance.getEntriesByType('paint').find(e => e.name === 'first-paint')?.startTime,
        first_contentful_paint_ms: performance.getEntriesByType('paint').find(e => e.name === 'first-contentful-paint')?.startTime
      };
    }).catch(() => ({}));
    
    artifactCollector.setPerformance(performanceMetrics);
    
    // Handle test failure
    if (testInfo.status === 'failed') {
      const screenshotPath = path.join(process.cwd(), 'artifacts', 'failures', `${testName}_failure.png`);
      const domPath = path.join(process.cwd(), 'artifacts', 'failures', `${testName}_failure.html`);
      
      fs.mkdirSync(path.dirname(screenshotPath), { recursive: true });
      
      await page.screenshot({ path: screenshotPath, fullPage: true });
      const html = await page.content();
      fs.writeFileSync(domPath, html);
      
      const currentArtifact = artifactCollector.getCurrentArtifact();
      const failedStep = currentArtifact?.steps[currentArtifact.steps.length - 1];
      
      const consoleErrors = currentArtifact?.console_logs.filter(log => log.type === 'error') || [];
      const lastNetworkCalls = currentArtifact?.network_logs.slice(-10) || [];
      
      const failureContext: FailureContext = {
        screenshot_path: screenshotPath,
        dom_snapshot_path: domPath,
        current_url: page.url(),
        console_errors: consoleErrors,
        last_network_calls: lastNetworkCalls,
        stack_trace: testInfo.error?.stack || '',
        failed_step: failedStep!
      };
      
      artifactCollector.addFailure(failureContext);
      logger.error(`Test failed: ${testName}`, { error: testInfo.error?.message });
    }
    
    // End test and save artifact
    const artifact = artifactCollector.endTest();
    if (artifact) {
      const savedPath = artifactCollector.saveArtifact(artifact);
      logger.info(`Artifact saved: ${savedPath}`);
    }
  }
});

export { expect } from '@playwright/test';
