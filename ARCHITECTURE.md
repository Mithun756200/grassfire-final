# Architecture Documentation

## 🏛️ System Architecture

### Design Philosophy

This framework is built on a single core principle:

> **Tests are LLM-editable assets, not compiled artifacts.**

Every architectural decision supports this principle.

---

## 📐 Architecture Layers

```
┌─────────────────────────────────────────────────────────────┐
│                     AI Model Layer                          │
│  (Test Generation, Analysis, Modification - External)      │
└─────────────────────────────────────────────────────────────┘
                            ↓ ↑
┌─────────────────────────────────────────────────────────────┐
│                   Test Files Layer                          │
│  - Structured TypeScript files                             │
│  - Metadata markers for AI parsing                         │
│  - Explicit action wrappers                                │
│  - Human-readable, LLM-modifiable                          │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                 Test Execution Layer                        │
│  - Playwright Test Runner                                  │
│  - Custom Test Fixtures                                    │
│  - Action Wrappers (instrumentation)                       │
│  - Event Listeners (console, network)                      │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│              Evidence Collection Layer                      │
│  - Artifact Collector (state management)                   │
│  - Screenshot Capture                                      │
│  - DOM Snapshot Capture                                    │
│  - Performance Metrics                                     │
│  - Network/Console Logging                                 │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                  Artifact Storage Layer                     │
│  - Structured JSON artifacts                               │
│  - Stable schema                                           │
│  - Machine-readable                                        │
│  - Failure context preservation                            │
└─────────────────────────────────────────────────────────────┘
                            ↓ ↑
┌─────────────────────────────────────────────────────────────┐
│                  Analysis & Reporting                       │
│  - Artifact Analyzer                                       │
│  - Failure Pattern Detection                               │
│  - Report Generation (AI-driven)                           │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow

### 1. Test Generation Flow

```
User Input (Project Description)
    ↓
AI Model (External)
    ↓
Test File Generation
    ↓
Save to /tests directory
    ↓
Ready for Execution
```

### 2. Test Execution Flow

```
Test File
    ↓
Playwright Test Runner
    ↓
Test Fixture (startTest)
    ↓
Action Wrappers (wrappedClick, wrappedFill, etc.)
    ↓
Artifact Collector (addStep)
    ↓
Playwright Actions (page.click, page.fill, etc.)
    ↓
Event Listeners (console, network)
    ↓
Artifact Collector (addConsoleLog, addNetworkLog)
    ↓
Test Fixture (endTest)
    ↓
Save Artifact JSON
```

### 3. Failure Analysis Flow

```
Failed Test Execution
    ↓
Failure Context Capture
    ↓
Artifact JSON with Failure Data
    ↓
AI Model Reads Artifact
    ↓
Failure Pattern Analysis
    ↓
Test Modification Decision
    ↓
Update Test File
    ↓
Re-execution
```

---

## 🧩 Component Details

### 1. Test Files (`/tests`)

**Purpose:** LLM-modifiable test definitions

**Structure:**
```typescript
// Metadata markers (AI parsing anchors)
// === TEST METADATA START ===
// Test ID, timestamps, editability flag
// === TEST METADATA END ===

// Imports (stable paths)
import { test, expect } from '../utils/testFixture';
import { wrappers } from '../utils/actionWrapper';

// Test definition
test('Test Name', async ({ page }) => {
  // Step markers (AI modification anchors)
  // === TEST STEPS START ===
  
  // Explicit action calls
  await wrappedAction(page, params, description);
  
  // === TEST STEPS END ===
});
```

**Key Characteristics:**
- Predictable structure
- Explicit selectors (no computation)
- Named actions
- Comment anchors for AI parsing
- Self-contained (no shared state)

---

### 2. Action Wrappers (`utils/actionWrapper.ts`)

**Purpose:** Instrumentation layer for evidence collection

**Pattern:**
```typescript
export async function wrappedAction(
  page: Page,
  selector: string,
  description: string
): Promise<void> {
  const startTime = new Date().toISOString();
  const startMs = Date.now();
  
  try {
    // Execute Playwright action
    await page.action(selector);
    
    // Capture evidence
    const screenshot = await captureScreenshot(page, description);
    
    // Record step
    artifactCollector.addStep({
      action: 'action_name',
      description,
      selector,
      start_time: startTime,
      end_time: new Date().toISOString(),
      duration_ms: Date.now() - startMs,
      status: 'passed',
      screenshot_path: screenshot
    });
  } catch (error) {
    // Capture failure evidence
    const screenshot = await captureScreenshot(page, `FAILED_${description}`);
    const dom = await captureDOMSnapshot(page, `FAILED_${description}`);
    
    // Record failure
    artifactCollector.addStep({
      action: 'action_name',
      description,
      selector,
      start_time: startTime,
      end_time: new Date().toISOString(),
      duration_ms: Date.now() - startMs,
      status: 'failed',
      screenshot_path: screenshot,
      dom_snapshot_path: dom,
      error: error.message
    });
    
    throw error;
  }
}
```

**Why Wrappers?**
- Consistent instrumentation
- Automatic evidence collection
- Error handling standardization
- LLM can modify tests without breaking instrumentation
- Separation of concerns (test logic vs. evidence collection)

---

### 3. Test Fixture (`utils/testFixture.ts`)

**Purpose:** Test lifecycle management and artifact orchestration

**Responsibilities:**
- Initialize artifact collection
- Set up event listeners (console, network)
- Capture performance metrics
- Handle test failures
- Save artifacts

**Integration Points:**
```typescript
// Before test
artifactCollector.startTest(testName, testFile);

// During test
page.on('console', msg => artifactCollector.addConsoleLog(...));
page.on('response', res => artifactCollector.addNetworkLog(...));

// After test
const artifact = artifactCollector.endTest();
artifactCollector.saveArtifact(artifact);
```

---

### 4. Artifact Collector (`artifactCollector.ts`)

**Purpose:** Centralized state management for test execution data

**State Management:**
```typescript
class ArtifactCollector {
  private currentArtifact: TestArtifact | null = null;
  
  startTest() { /* Initialize artifact */ }
  addStep() { /* Record step */ }
  addNetworkLog() { /* Record network */ }
  addConsoleLog() { /* Record console */ }
  setPerformance() { /* Record metrics */ }
  addFailure() { /* Record failure context */ }
  endTest() { /* Finalize artifact */ }
  saveArtifact() { /* Persist to JSON */ }
}
```

**Why Singleton Pattern?**
- Single source of truth
- Consistent state across test execution
- Easy to access from wrappers and fixtures
- Predictable artifact generation

---

### 5. Artifact Schema (`types.ts`)

**Purpose:** Stable, machine-readable data contract

**Schema Stability:**
- Fixed field names
- Consistent data types
- Backward compatible
- AI can rely on structure

**Key Sections:**
```typescript
interface TestArtifact {
  // Identification
  test_name: string;
  test_file: string;
  
  // Timing
  start_time: string;
  end_time: string;
  duration_ms: number;
  
  // Status
  status: 'passed' | 'failed' | 'skipped';
  
  // Evidence
  steps: TestStep[];
  network_logs: NetworkLog[];
  console_logs: ConsoleLog[];
  performance: PerformanceMetrics;
  
  // Failures
  failures: FailureContext[];
  
  // Summary
  summary: {
    total_steps: number;
    passed_steps: number;
    failed_steps: number;
    skipped_steps: number;
  };
}
```

---

## 🔐 Design Constraints

### LLM-Modifiability Requirements

#### ✅ DO:

1. **Use Explicit Selectors**
   ```typescript
   await wrappedClick(page, '#login-btn', 'Click Login');
   ```

2. **Use Named Actions**
   ```typescript
   await wrappedNavigate(page, url, 'Navigate to Login Page');
   ```

3. **Use Comment Anchors**
   ```typescript
   // === TEST STEPS START ===
   // Steps here
   // === TEST STEPS END ===
   ```

4. **Keep Tests Self-Contained**
   - No shared state
   - No external dependencies
   - Idempotent

#### ❌ DON'T:

1. **Avoid Dynamic Selectors**
   ```typescript
   // BAD
   const selector = computeSelector(index);
   await wrappedClick(page, selector, 'Click');
   ```

2. **Avoid Direct Playwright Actions**
   ```typescript
   // BAD
   await page.click('#button');
   
   // GOOD
   await wrappedClick(page, '#button', 'Click Button');
   ```

3. **Avoid Hidden Logic**
   ```typescript
   // BAD
   const actions = [1,2,3].map(i => () => page.click(`#btn-${i}`));
   
   // GOOD
   await wrappedClick(page, '#btn-1', 'Click Button 1');
   await wrappedClick(page, '#btn-2', 'Click Button 2');
   await wrappedClick(page, '#btn-3', 'Click Button 3');
   ```

4. **Avoid Shared State**
   ```typescript
   // BAD
   let globalState = {};
   test('Test 1', () => { globalState.x = 1; });
   test('Test 2', () => { use(globalState.x); });
   ```

---

## 🎯 Modification Patterns

### Pattern 1: Selector Correction

**Scenario:** Selector changed in application

**AI Process:**
1. Read artifact JSON
2. Find failed step with selector error
3. Read DOM snapshot
4. Identify correct selector
5. Locate test file
6. Find step with old selector
7. Replace selector string
8. Save file

**Example:**
```typescript
// Before
await wrappedClick(page, '#old-selector', 'Click Button');

// After
await wrappedClick(page, '#new-selector', 'Click Button');
```

### Pattern 2: Wait Time Adjustment

**Scenario:** Element takes longer to appear

**AI Process:**
1. Read artifact JSON
2. Find timeout error
3. Increase timeout value
4. Update test file

**Example:**
```typescript
// Before
await wrappedWaitFor(page, '#element', 'Wait', 5000);

// After
await wrappedWaitFor(page, '#element', 'Wait', 10000);
```

### Pattern 3: Step Insertion

**Scenario:** Missing intermediate step

**AI Process:**
1. Analyze failure context
2. Determine missing action
3. Locate insertion point
4. Insert new step
5. Save file

**Example:**
```typescript
// Before
await wrappedClick(page, '#submit', 'Submit');
await wrappedAssertText(page, '#result', 'Success', 'Verify');

// After
await wrappedClick(page, '#submit', 'Submit');
await wrappedWaitFor(page, '#result', 'Wait for Result', 5000); // INSERTED
await wrappedAssertText(page, '#result', 'Success', 'Verify');
```

### Pattern 4: Complete Step Block Replacement

**Scenario:** Major test logic change

**AI Process:**
1. Locate `TEST STEPS START/END` markers
2. Generate new step block
3. Replace entire section
4. Update metadata timestamp

**Example:**
```typescript
// Before
// === TEST STEPS START ===
await wrappedNavigate(page, '/old-flow', 'Navigate');
await wrappedClick(page, '#old-btn', 'Click');
// === TEST STEPS END ===

// After
// === TEST STEPS START ===
await wrappedNavigate(page, '/new-flow', 'Navigate');
await wrappedFill(page, '#input', 'value', 'Fill');
await wrappedClick(page, '#new-btn', 'Click');
await wrappedAssertText(page, '#result', 'Success', 'Verify');
// === TEST STEPS END ===
```

---

## 📊 Artifact Analysis Patterns

### Pattern 1: Selector Not Found

**Artifact Indicators:**
```json
{
  "error": "Timeout waiting for selector \"#element\"",
  "dom_snapshot_path": "artifacts/dom/FAILED_step.html"
}
```

**AI Action:**
- Read DOM snapshot
- Search for similar elements
- Update selector in test

### Pattern 2: Assertion Mismatch

**Artifact Indicators:**
```json
{
  "error": "Expected text \"Success\" not found. Actual: \"Error\""
}
```

**AI Action:**
- Determine if application behavior changed
- Update expected value or fix test logic

### Pattern 3: Network Failure

**Artifact Indicators:**
```json
{
  "network_logs": [
    {"url": "/api/endpoint", "status": 500}
  ]
}
```

**AI Action:**
- Flag as potential application issue
- May not require test modification

### Pattern 4: Timing Issue

**Artifact Indicators:**
```json
{
  "error": "Timeout 5000ms exceeded",
  "action": "wait_for"
}
```

**AI Action:**
- Increase timeout value
- Add intermediate wait steps

---

## 🔧 Extension Points

### Adding New Action Wrappers

```typescript
export async function wrappedCustomAction(
  page: Page,
  params: any,
  description: string
): Promise<void> {
  const startTime = new Date().toISOString();
  const startMs = Date.now();
  
  try {
    // Custom Playwright action
    await page.customAction(params);
    
    // Record step
    artifactCollector.addStep({
      action: 'custom_action',
      description,
      // ... other fields
      status: 'passed'
    });
  } catch (error) {
    // Handle failure
    artifactCollector.addStep({
      action: 'custom_action',
      description,
      // ... other fields
      status: 'failed',
      error: error.message
    });
    throw error;
  }
}
```

### Adding Custom Artifact Fields

1. Update `types.ts` interface
2. Update `artifactCollector.ts` to populate field
3. Ensure backward compatibility

### Adding Custom Analysis

```typescript
class CustomAnalyzer extends ArtifactAnalyzer {
  analyzeCustomPattern(artifact: TestArtifact): CustomAnalysis {
    // Custom analysis logic
  }
}
```

---

## 🎓 Architectural Principles

### 1. Separation of Concerns

- **Test Logic** → Test files
- **Instrumentation** → Action wrappers
- **Evidence Collection** → Artifact collector
- **Execution** → Test fixtures
- **Analysis** → Artifact analyzer

### 2. Single Responsibility

Each component has one clear purpose:
- Test files: Define test scenarios
- Wrappers: Instrument actions
- Collector: Manage state
- Fixtures: Orchestrate lifecycle

### 3. Open/Closed Principle

- Open for extension (new wrappers, analyzers)
- Closed for modification (core structure stable)

### 4. Dependency Inversion

- Tests depend on abstractions (wrappers)
- Not on concrete implementations (Playwright directly)

### 5. Interface Segregation

- Clear, focused interfaces
- No bloated contracts
- Easy to understand and implement

---

## 🚀 Scalability Considerations

### Parallel Execution

Currently configured for sequential execution (workers: 1) to ensure artifact consistency.

For parallel execution:
- Use separate artifact collectors per worker
- Implement thread-safe artifact storage
- Aggregate artifacts post-execution

### Large Test Suites

- Artifacts stored as individual JSON files
- No memory accumulation
- Can process thousands of tests

### CI/CD Integration

- Artifacts can be archived as build artifacts
- JSON format enables automated analysis
- Reports can be generated in CI pipeline

---

## 📈 Future Enhancements

### Potential Additions

1. **Visual Regression Testing**
   - Screenshot comparison
   - Visual diff artifacts

2. **API Testing Integration**
   - REST API wrappers
   - API response artifacts

3. **Database State Capture**
   - Pre/post test DB snapshots
   - Data-driven test support

4. **Advanced AI Features**
   - Self-healing selectors
   - Predictive failure analysis
   - Auto-generated test scenarios

---

**This architecture enables AI-driven testing at scale while maintaining clarity, stability, and modifiability.**
