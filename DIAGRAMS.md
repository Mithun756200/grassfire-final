# System Architecture Diagrams

## Visual Guide to the AI-Driven Playwright Testing Engine

---

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER / AI MODEL                         │
│                    (External Integration)                       │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│                      TEST FILES LAYER                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  // === TEST METADATA START ===                          │  │
│  │  // Test ID: LOGIN_001                                   │  │
│  │  // === TEST METADATA END ===                            │  │
│  │                                                           │  │
│  │  test('Login', async ({ page }) => {                     │  │
│  │    // === TEST STEPS START ===                           │  │
│  │    await wrappedNavigate(page, url, 'Navigate');         │  │
│  │    await wrappedClick(page, '#btn', 'Click');            │  │
│  │    // === TEST STEPS END ===                             │  │
│  │  });                                                      │  │
│  └──────────────────────────────────────────────────────────┘  │
│                    /tests/*.test.ts                             │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│                   PLAYWRIGHT TEST RUNNER                        │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Test Fixture (testFixture.ts)                           │  │
│  │  • startTest()                                           │  │
│  │  • Event Listeners (console, network)                    │  │
│  │  • Performance Capture                                   │  │
│  │  • endTest()                                             │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│                    ACTION WRAPPERS LAYER                        │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  wrappedNavigate()  wrappedClick()  wrappedFill()        │  │
│  │  wrappedAssertText()  wrappedWaitFor()                   │  │
│  │                                                           │  │
│  │  Each wrapper:                                           │  │
│  │  • Logs step data                                        │  │
│  │  • Captures screenshot                                   │  │
│  │  • Handles errors                                        │  │
│  │  • Records timing                                        │  │
│  │  • Calls artifactCollector                               │  │
│  └──────────────────────────────────────────────────────────┘  │
│                    utils/actionWrapper.ts                       │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│                  ARTIFACT COLLECTOR                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  State Management:                                       │  │
│  │  • currentArtifact                                       │  │
│  │  • steps[]                                               │  │
│  │  • network_logs[]                                        │  │
│  │  • console_logs[]                                        │  │
│  │  • performance{}                                         │  │
│  │  • failures[]                                            │  │
│  └──────────────────────────────────────────────────────────┘  │
│                    artifactCollector.ts                         │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│                    ARTIFACT STORAGE                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  {                                                       │  │
│  │    "test_name": "Login Flow",                           │  │
│  │    "status": "passed",                                  │  │
│  │    "steps": [...],                                      │  │
│  │    "network_logs": [...],                               │  │
│  │    "console_logs": [...],                               │  │
│  │    "performance": {...},                                │  │
│  │    "failures": [...]                                    │  │
│  │  }                                                       │  │
│  └──────────────────────────────────────────────────────────┘  │
│                    /artifacts/*.json                            │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│                    AI ANALYSIS & REPORTING                      │
│                    (External Integration)                       │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow Diagram

```
┌──────────────┐
│  User Input  │
│  (Project    │
│  Description)│
└──────┬───────┘
       │
       ↓
┌──────────────────┐
│   AI Model       │
│   Generates      │
│   Test File      │
└──────┬───────────┘
       │
       ↓
┌──────────────────────────────────────────────────────────┐
│  Test File Saved                                         │
│  /tests/login.test.ts                                    │
│                                                           │
│  // === TEST METADATA START ===                          │
│  // === TEST METADATA END ===                            │
│  test('Login', async ({ page }) => {                     │
│    // === TEST STEPS START ===                           │
│    await wrappedNavigate(page, url, 'Navigate');         │
│    // === TEST STEPS END ===                             │
│  });                                                      │
└──────┬───────────────────────────────────────────────────┘
       │
       ↓
┌──────────────────┐
│  npm test        │
│  (Execute)       │
└──────┬───────────┘
       │
       ↓
┌──────────────────────────────────────────────────────────┐
│  Playwright Execution                                    │
│  ┌────────────────────────────────────────────────────┐ │
│  │  Test Fixture                                      │ │
│  │  • startTest()                                     │ │
│  │  • Listen to console/network                       │ │
│  └────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────┐ │
│  │  Action Wrappers                                   │ │
│  │  • wrappedNavigate() → artifactCollector.addStep() │ │
│  │  • wrappedClick() → artifactCollector.addStep()    │ │
│  └────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────┐ │
│  │  Event Listeners                                   │ │
│  │  • console → artifactCollector.addConsoleLog()     │ │
│  │  • network → artifactCollector.addNetworkLog()     │ │
│  └────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────┐ │
│  │  Test Fixture                                      │ │
│  │  • endTest()                                       │ │
│  │  • saveArtifact()                                  │ │
│  └────────────────────────────────────────────────────┘ │
└──────┬───────────────────────────────────────────────────┘
       │
       ↓
┌──────────────────────────────────────────────────────────┐
│  Artifact Generated                                      │
│  /artifacts/Login_Flow_2024-01-15T10-30-00.json         │
│                                                           │
│  {                                                        │
│    "test_name": "Login Flow",                            │
│    "status": "failed",                                   │
│    "steps": [                                            │
│      { "step_number": 1, "status": "passed", ... },      │
│      { "step_number": 2, "status": "failed", ... }       │
│    ],                                                     │
│    "failures": [{                                        │
│      "failed_step": {...},                               │
│      "screenshot_path": "...",                           │
│      "dom_snapshot_path": "...",                         │
│      "error": "Timeout waiting for selector"             │
│    }]                                                     │
│  }                                                        │
└──────┬───────────────────────────────────────────────────┘
       │
       ↓
┌──────────────────┐
│  AI Model        │
│  Reads Artifact  │
│  Analyzes Failure│
└──────┬───────────┘
       │
       ↓
┌──────────────────────────────────────────────────────────┐
│  AI Identifies Issue                                     │
│  • Selector "#login-btn" not found                       │
│  • DOM snapshot shows actual selector is "#submit-btn"   │
│  • Decision: Update selector in test file                │
└──────┬───────────────────────────────────────────────────┘
       │
       ↓
┌──────────────────────────────────────────────────────────┐
│  AI Modifies Test File                                   │
│  /tests/login.test.ts                                    │
│                                                           │
│  BEFORE:                                                 │
│  await wrappedClick(page, '#login-btn', 'Click');        │
│                                                           │
│  AFTER:                                                  │
│  await wrappedClick(page, '#submit-btn', 'Click');       │
└──────┬───────────────────────────────────────────────────┘
       │
       ↓
┌──────────────────┐
│  npm test        │
│  (Re-execute)    │
└──────┬───────────┘
       │
       ↓
┌──────────────────────────────────────────────────────────┐
│  New Artifact Generated                                  │
│  /artifacts/Login_Flow_2024-01-15T10-35-00.json         │
│                                                           │
│  {                                                        │
│    "test_name": "Login Flow",                            │
│    "status": "passed",  ← SUCCESS!                       │
│    "steps": [                                            │
│      { "step_number": 1, "status": "passed", ... },      │
│      { "step_number": 2, "status": "passed", ... }       │
│    ],                                                     │
│    "failures": []                                        │
│  }                                                        │
└──────┬───────────────────────────────────────────────────┘
       │
       ↓
┌──────────────────┐
│  AI Model        │
│  Generates       │
│  Final Report    │
└──────────────────┘
```

---

## 🧩 Component Interaction Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        TEST FILE                            │
│  test('Login', async ({ page }) => {                       │
│    await wrappedClick(page, '#btn', 'Click');              │
│  });                                                        │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                    ACTION WRAPPER                           │
│  wrappedClick(page, selector, description) {                │
│    try {                                                    │
│      await page.click(selector);                           │
│      artifactCollector.addStep({...});  ──────────┐        │
│      logger.info('Click completed');  ────────┐   │        │
│    } catch (error) {                          │   │        │
│      artifactCollector.addStep({...});  ──────│───┘        │
│      logger.error('Click failed');  ──────────┘            │
│      throw error;                                           │
│    }                                                        │
│  }                                                          │
└─────────────────────────────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                  ARTIFACT COLLECTOR                         │
│  addStep(step) {                                            │
│    this.currentArtifact.steps.push(step);                  │
│    this.currentArtifact.summary.total_steps++;             │
│  }                                                          │
└─────────────────────────────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                      LOGGER                                 │
│  info(message, data) {                                      │
│    const logEntry = { timestamp, level, message, data };   │
│    fs.appendFileSync(logFile, JSON.stringify(logEntry));   │
│  }                                                          │
└─────────────────────────────────────────────────────────────┘
```

---

## 📊 Test Execution Timeline

```
Time →

0ms     ┌─────────────────────────────────────────────────┐
        │  Test Fixture: startTest()                      │
        │  • Initialize artifact collector                │
        │  • Set up event listeners                       │
        └─────────────────────────────────────────────────┘

100ms   ┌─────────────────────────────────────────────────┐
        │  Step 1: wrappedNavigate()                      │
        │  • Start time recorded                          │
        │  • page.goto() executed                         │
        │  • Screenshot captured                          │
        │  • Step added to artifact                       │
        │  • End time recorded                            │
        └─────────────────────────────────────────────────┘

2200ms  ┌─────────────────────────────────────────────────┐
        │  Step 2: wrappedClick()                         │
        │  • Start time recorded                          │
        │  • page.click() executed                        │
        │  • Screenshot captured                          │
        │  • Step added to artifact                       │
        │  • End time recorded                            │
        └─────────────────────────────────────────────────┘

2900ms  ┌─────────────────────────────────────────────────┐
        │  Step 3: wrappedFill()                          │
        │  • Start time recorded                          │
        │  • page.fill() executed                         │
        │  • Screenshot captured                          │
        │  • Step added to artifact                       │
        │  • End time recorded                            │
        └─────────────────────────────────────────────────┘

        │  (More steps...)                                │

15000ms ┌─────────────────────────────────────────────────┐
        │  Test Fixture: endTest()                        │
        │  • Capture performance metrics                  │
        │  • Calculate total duration                     │
        │  • Generate summary                             │
        │  • Save artifact to JSON                        │
        └─────────────────────────────────────────────────┘

        ┌─────────────────────────────────────────────────┐
        │  Artifact Saved:                                │
        │  /artifacts/Test_Name_2024-01-15T10-30-00.json  │
        └─────────────────────────────────────────────────┘
```

---

## 🔀 AI Modification Flow

```
┌─────────────────────────────────────────────────────────────┐
│  ORIGINAL TEST FILE                                         │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ // === TEST METADATA START ===                        │ │
│  │ // Test ID: LOGIN_001                                 │ │
│  │ // Created At: 2024-01-15T10:00:00Z                   │ │
│  │ // === TEST METADATA END ===                          │ │
│  │                                                        │ │
│  │ test('Login', async ({ page }) => {                   │ │
│  │   // === TEST STEPS START ===                         │ │
│  │   await wrappedClick(page, '#old-selector', 'Click'); │ │
│  │   // === TEST STEPS END ===                           │ │
│  │ });                                                    │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                         │
                         ↓ (Execute)
┌─────────────────────────────────────────────────────────────┐
│  ARTIFACT (FAILURE)                                         │
│  {                                                          │
│    "status": "failed",                                     │
│    "failures": [{                                          │
│      "failed_step": {                                      │
│        "error": "Timeout waiting for #old-selector",       │
│        "selector": "#old-selector"                         │
│      },                                                     │
│      "dom_snapshot_path": "artifacts/dom/FAILED.html"      │
│    }]                                                       │
│  }                                                          │
└─────────────────────────────────────────────────────────────┘
                         │
                         ↓ (AI Analyzes)
┌─────────────────────────────────────────────────────────────┐
│  AI ANALYSIS                                                │
│  • Read artifact JSON                                       │
│  • Identify failed step                                     │
│  • Read DOM snapshot                                        │
│  • Find actual selector: "#new-selector"                    │
│  • Decision: Replace selector                               │
└─────────────────────────────────────────────────────────────┘
                         │
                         ↓ (AI Modifies)
┌─────────────────────────────────────────────────────────────┐
│  MODIFIED TEST FILE                                         │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ // === TEST METADATA START ===                        │ │
│  │ // Test ID: LOGIN_001                                 │ │
│  │ // Created At: 2024-01-15T10:00:00Z                   │ │
│  │ // Modified At: 2024-01-15T10:15:00Z  ← UPDATED       │ │
│  │ // === TEST METADATA END ===                          │ │
│  │                                                        │ │
│  │ test('Login', async ({ page }) => {                   │ │
│  │   // === TEST STEPS START ===                         │ │
│  │   await wrappedClick(page, '#new-selector', 'Click'); │ │
│  │   // === TEST STEPS END ===          ↑ FIXED          │ │
│  │ });                                                    │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                         │
                         ↓ (Re-execute)
┌─────────────────────────────────────────────────────────────┐
│  NEW ARTIFACT (SUCCESS)                                     │
│  {                                                          │
│    "status": "passed",  ← SUCCESS!                         │
│    "failures": []                                          │
│  }                                                          │
└─────────────────────────────────────────────────────────────┘
```

---

## 📁 File System Layout

```
d:\grassfire\
│
├── 📂 tests/                    ← AI generates test files here
│   ├── login.test.ts
│   ├── checkout.test.ts
│   └── TEMPLATE.test.ts         ← Template for AI
│
├── 📂 artifacts/                ← Artifacts generated here
│   ├── Login_Test_2024-01-15T10-30-00.json
│   ├── Checkout_Test_2024-01-15T10-35-00.json
│   │
│   ├── 📂 screenshots/          ← Step screenshots
│   │   ├── Navigate_1705318200000.png
│   │   └── Click_Button_1705318202000.png
│   │
│   ├── 📂 dom/                  ← DOM snapshots
│   │   └── FAILED_Click_1705318205000.html
│   │
│   └── 📂 failures/             ← Failure evidence
│       ├── Login_Test_failure.png
│       └── Login_Test_failure.html
│
├── 📂 utils/                    ← Framework utilities
│   ├── actionWrapper.ts         ← Action wrappers
│   ├── testFixture.ts           ← Test lifecycle
│   └── artifactAnalyzer.ts      ← Analysis tools
│
├── 📂 reports/                  ← Test summaries
│   └── summary.json
│
├── 📂 logs/                     ← Execution logs
│   └── test-run-2024-01-15T10-30-00.log
│
└── 🔧 Core Files
    ├── types.ts
    ├── artifactCollector.ts
    ├── logger.ts
    ├── runner.ts
    └── playwright.config.ts
```

---

## 🎯 Key Design Patterns

### Pattern 1: Wrapper Pattern

```
Test Code
    ↓
wrappedAction()
    ↓
┌─────────────────────┐
│ • Log start time    │
│ • Execute action    │
│ • Capture evidence  │
│ • Log end time      │
│ • Record in artifact│
│ • Handle errors     │
└─────────────────────┘
    ↓
Artifact Collector
```

### Pattern 2: Marker Pattern

```
// === MARKER START ===
  Modifiable Content
// === MARKER END ===

AI can:
1. Locate markers
2. Extract content
3. Modify content
4. Replace between markers
```

### Pattern 3: Collector Pattern

```
Test Execution
    ↓
Multiple Sources
    ├─ Action Wrappers → addStep()
    ├─ Console Events → addConsoleLog()
    ├─ Network Events → addNetworkLog()
    └─ Performance → setPerformance()
    ↓
Single Artifact Collector
    ↓
Unified JSON Artifact
```

---

**These diagrams illustrate the complete system architecture and data flow of the AI-Driven Playwright Testing Engine.**
