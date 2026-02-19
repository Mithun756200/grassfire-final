import * as fs from 'fs';
import * as path from 'path';
import { TestArtifact } from './types';

class ArtifactAnalyzer {
  private artifactsDir: string;

  constructor(artifactsDir: string = './artifacts') {
    this.artifactsDir = artifactsDir;
  }

  getAllArtifacts(): TestArtifact[] {
    const files = fs.readdirSync(this.artifactsDir)
      .filter(file => file.endsWith('.json') && !file.includes('example'));
    
    return files.map(file => {
      const content = fs.readFileSync(path.join(this.artifactsDir, file), 'utf-8');
      return JSON.parse(content) as TestArtifact;
    });
  }

  getFailedTests(): TestArtifact[] {
    return this.getAllArtifacts().filter(artifact => artifact.status === 'failed');
  }

  getPassedTests(): TestArtifact[] {
    return this.getAllArtifacts().filter(artifact => artifact.status === 'passed');
  }

  analyzeFailure(artifact: TestArtifact): FailureAnalysis | null {
    if (artifact.status !== 'failed' || artifact.failures.length === 0) {
      return null;
    }

    const failure = artifact.failures[0];
    const failedStep = failure.failed_step;

    return {
      test_name: artifact.test_name,
      test_file: artifact.test_file,
      failed_step_number: failedStep.step_number,
      failed_action: failedStep.action,
      failed_description: failedStep.description,
      error_message: failedStep.error || '',
      selector: failedStep.selector,
      screenshot_path: failure.screenshot_path,
      dom_snapshot_path: failure.dom_snapshot_path,
      console_errors: failure.console_errors,
      network_failures: failure.last_network_calls.filter(call => call.status >= 400),
      suggested_fixes: this.suggestFixes(failedStep, failure)
    };
  }

  private suggestFixes(failedStep: any, failure: any): string[] {
    const suggestions: string[] = [];

    // Selector not found
    if (failedStep.error?.includes('Timeout') && failedStep.error?.includes('selector')) {
      suggestions.push('Selector may have changed. Check DOM snapshot for correct selector.');
      suggestions.push(`Review DOM snapshot at: ${failure.dom_snapshot_path}`);
    }

    // Assertion failed
    if (failedStep.action === 'assert_text' && failedStep.error?.includes('Expected text')) {
      suggestions.push('Expected text does not match actual text. Update assertion or verify application behavior.');
    }

    // Network error
    const networkFailures = failure.last_network_calls.filter((call: any) => call.status >= 400);
    if (networkFailures.length > 0) {
      suggestions.push(`Network failures detected: ${networkFailures.map((call: any) => call.url).join(', ')}`);
      suggestions.push('This may be an application issue, not a test issue.');
    }

    // Console errors
    if (failure.console_errors.length > 0) {
      suggestions.push(`Console errors detected: ${failure.console_errors.map((err: any) => err.message).join(', ')}`);
    }

    return suggestions;
  }

  generateReport(): TestReport {
    const artifacts = this.getAllArtifacts();
    const failed = this.getFailedTests();
    const passed = this.getPassedTests();

    return {
      total_tests: artifacts.length,
      passed_tests: passed.length,
      failed_tests: failed.length,
      pass_rate: artifacts.length > 0 ? (passed.length / artifacts.length) * 100 : 0,
      total_duration_ms: artifacts.reduce((sum, a) => sum + a.duration_ms, 0),
      failures: failed.map(artifact => this.analyzeFailure(artifact)!).filter(Boolean)
    };
  }

  printReport(): void {
    const report = this.generateReport();

    console.log('\n=== Test Execution Report ===\n');
    console.log(`Total Tests: ${report.total_tests}`);
    console.log(`Passed: ${report.passed_tests}`);
    console.log(`Failed: ${report.failed_tests}`);
    console.log(`Pass Rate: ${report.pass_rate.toFixed(2)}%`);
    console.log(`Total Duration: ${report.total_duration_ms}ms`);

    if (report.failures.length > 0) {
      console.log('\n=== Failures ===\n');
      report.failures.forEach((failure, index) => {
        console.log(`${index + 1}. ${failure.test_name}`);
        console.log(`   File: ${failure.test_file}`);
        console.log(`   Failed Step: ${failure.failed_description}`);
        console.log(`   Error: ${failure.error_message}`);
        console.log(`   Suggestions:`);
        failure.suggested_fixes.forEach(fix => console.log(`     - ${fix}`));
        console.log('');
      });
    }
  }
}

interface FailureAnalysis {
  test_name: string;
  test_file: string;
  failed_step_number: number;
  failed_action: string;
  failed_description: string;
  error_message: string;
  selector?: string;
  screenshot_path: string;
  dom_snapshot_path: string;
  console_errors: any[];
  network_failures: any[];
  suggested_fixes: string[];
}

interface TestReport {
  total_tests: number;
  passed_tests: number;
  failed_tests: number;
  pass_rate: number;
  total_duration_ms: number;
  failures: FailureAnalysis[];
}

// CLI usage
if (require.main === module) {
  const analyzer = new ArtifactAnalyzer();
  analyzer.printReport();
}

export { ArtifactAnalyzer };
