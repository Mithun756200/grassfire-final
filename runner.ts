import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
import { logger } from './logger';

const execAsync = promisify(exec);

interface RunnerOptions {
  testPattern?: string;
  headed?: boolean;
  debug?: boolean;
}

class TestRunner {
  async run(options: RunnerOptions = {}): Promise<void> {
    logger.info('Starting test execution');
    
    const { testPattern = '', headed = false, debug = false } = options;
    
    let command = 'npx playwright test';
    
    if (testPattern) {
      command += ` ${testPattern}`;
    }
    
    if (headed) {
      command += ' --headed';
    }
    
    if (debug) {
      command += ' --debug';
    }
    
    logger.info(`Executing command: ${command}`);
    
    try {
      const { stdout, stderr } = await execAsync(command, {
        cwd: process.cwd(),
        maxBuffer: 10 * 1024 * 1024
      });
      
      if (stdout) logger.info('Test output', { stdout });
      if (stderr) logger.warn('Test warnings', { stderr });
      
      logger.info('Test execution completed successfully');
      
      this.generateSummary();
    } catch (error) {
      logger.error('Test execution failed', { error });
      
      this.generateSummary();
      
      throw error;
    }
  }
  
  private generateSummary(): void {
    const artifactsDir = path.join(process.cwd(), 'artifacts');
    
    if (!fs.existsSync(artifactsDir)) {
      logger.warn('No artifacts directory found');
      return;
    }
    
    const artifactFiles = fs.readdirSync(artifactsDir)
      .filter(file => file.endsWith('.json'));
    
    const summary = {
      total_tests: artifactFiles.length,
      passed: 0,
      failed: 0,
      artifacts: artifactFiles,
      timestamp: new Date().toISOString()
    };
    
    artifactFiles.forEach(file => {
      const filepath = path.join(artifactsDir, file);
      const content = fs.readFileSync(filepath, 'utf-8');
      const artifact = JSON.parse(content);
      
      if (artifact.status === 'passed') {
        summary.passed++;
      } else if (artifact.status === 'failed') {
        summary.failed++;
      }
    });
    
    const summaryPath = path.join(process.cwd(), 'reports', 'summary.json');
    fs.mkdirSync(path.dirname(summaryPath), { recursive: true });
    fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2));
    
    logger.info('Test summary generated', summary);
  }
}

export const runner = new TestRunner();

// CLI execution
if (require.main === module) {
  const args = process.argv.slice(2);
  const options: RunnerOptions = {};
  
  args.forEach((arg, index) => {
    if (arg === '--headed') options.headed = true;
    if (arg === '--debug') options.debug = true;
    if (arg === '--pattern' && args[index + 1]) options.testPattern = args[index + 1];
  });
  
  runner.run(options)
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
