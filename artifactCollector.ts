import { TestArtifact, TestStep, NetworkLog, ConsoleLog, PerformanceMetrics, FailureContext } from './types';
import * as fs from 'fs';
import * as path from 'path';

class ArtifactCollector {
  private currentArtifact: TestArtifact | null = null;
  private stepCounter = 0;

  startTest(testName: string, testFile: string): void {
    this.stepCounter = 0;
    this.currentArtifact = {
      test_name: testName,
      test_file: testFile,
      start_time: new Date().toISOString(),
      end_time: '',
      duration_ms: 0,
      status: 'passed',
      steps: [],
      network_logs: [],
      console_logs: [],
      performance: {},
      failures: [],
      summary: {
        total_steps: 0,
        passed_steps: 0,
        failed_steps: 0,
        skipped_steps: 0
      }
    };
  }

  addStep(step: Omit<TestStep, 'step_number'>): void {
    if (!this.currentArtifact) return;
    
    this.stepCounter++;
    const fullStep: TestStep = {
      step_number: this.stepCounter,
      ...step
    };
    
    this.currentArtifact.steps.push(fullStep);
    this.currentArtifact.summary.total_steps++;
    
    if (step.status === 'passed') this.currentArtifact.summary.passed_steps++;
    if (step.status === 'failed') {
      this.currentArtifact.summary.failed_steps++;
      this.currentArtifact.status = 'failed';
    }
    if (step.status === 'skipped') this.currentArtifact.summary.skipped_steps++;
  }

  addNetworkLog(log: NetworkLog): void {
    if (!this.currentArtifact) return;
    this.currentArtifact.network_logs.push(log);
  }

  addConsoleLog(log: ConsoleLog): void {
    if (!this.currentArtifact) return;
    this.currentArtifact.console_logs.push(log);
  }

  setPerformance(metrics: PerformanceMetrics): void {
    if (!this.currentArtifact) return;
    this.currentArtifact.performance = metrics;
  }

  addFailure(failure: FailureContext): void {
    if (!this.currentArtifact) return;
    this.currentArtifact.failures.push(failure);
  }

  endTest(): TestArtifact | null {
    if (!this.currentArtifact) return null;
    
    this.currentArtifact.end_time = new Date().toISOString();
    const startTime = new Date(this.currentArtifact.start_time).getTime();
    const endTime = new Date(this.currentArtifact.end_time).getTime();
    this.currentArtifact.duration_ms = endTime - startTime;
    
    return this.currentArtifact;
  }

  saveArtifact(artifact: TestArtifact): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const sanitizedTestName = artifact.test_name.replace(/[^a-zA-Z0-9]/g, '_');
    const filename = `${sanitizedTestName}_${timestamp}.json`;
    const filepath = path.join(process.cwd(), 'artifacts', filename);
    
    fs.writeFileSync(filepath, JSON.stringify(artifact, null, 2));
    return filepath;
  }

  getCurrentArtifact(): TestArtifact | null {
    return this.currentArtifact;
  }
}

export const artifactCollector = new ArtifactCollector();
