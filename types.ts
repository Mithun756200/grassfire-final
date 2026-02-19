// Core type definitions for AI-driven testing system

export interface TestStep {
  step_number: number;
  action: string;
  description: string;
  selector?: string;
  value?: string;
  start_time: string;
  end_time: string;
  duration_ms: number;
  status: 'passed' | 'failed' | 'skipped';
  screenshot_path?: string;
  dom_snapshot_path?: string;
  error?: string;
}

export interface NetworkLog {
  timestamp: string;
  method: string;
  url: string;
  status: number;
  duration_ms: number;
  request_headers?: Record<string, string>;
  response_headers?: Record<string, string>;
}

export interface ConsoleLog {
  timestamp: string;
  type: 'log' | 'error' | 'warn' | 'info' | 'debug';
  message: string;
  location?: string;
}

export interface PerformanceMetrics {
  load_time_ms?: number;
  dom_content_loaded_ms?: number;
  first_paint_ms?: number;
  first_contentful_paint_ms?: number;
  memory_usage_mb?: number;
}

export interface FailureContext {
  screenshot_path: string;
  dom_snapshot_path: string;
  current_url: string;
  console_errors: ConsoleLog[];
  last_network_calls: NetworkLog[];
  stack_trace: string;
  failed_step: TestStep;
}

export interface TestArtifact {
  test_name: string;
  test_file: string;
  start_time: string;
  end_time: string;
  duration_ms: number;
  status: 'passed' | 'failed' | 'skipped';
  steps: TestStep[];
  network_logs: NetworkLog[];
  console_logs: ConsoleLog[];
  performance: PerformanceMetrics;
  failures: FailureContext[];
  summary: {
    total_steps: number;
    passed_steps: number;
    failed_steps: number;
    skipped_steps: number;
  };
}

export interface TestMetadata {
  test_id: string;
  generated_by: string;
  editable: boolean;
  created_at: string;
  modified_at?: string;
}
