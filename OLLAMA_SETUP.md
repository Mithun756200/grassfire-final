# Ollama Qwen 2.5 Integration Guide

## 🚀 Quick Setup

### 1. Install Ollama (if not installed)
```bash
# Download from https://ollama.ai
# Or use: curl https://ollama.ai/install.sh | sh
```

### 2. Pull Qwen 2.5 Model
```bash
ollama pull qwen2.5:14b
```

### 3. Start Ollama Server
```bash
ollama serve
# Should run on http://localhost:11434
```

### 4. Install Python Dependencies
```bash
pip install -r requirements.txt
```

---

## 🎯 Usage

### Generate Test from Description
```bash
python ai_bridge.py generate "User logs in with email and password"
```

This will:
1. Send description to Qwen 2.5
2. Generate test file in `/tests`
3. Use proper template structure

### Run Tests
```bash
python ai_bridge.py run
```

### Auto-Fix Failing Tests
```bash
python ai_bridge.py autofix
```

This will:
1. Run tests
2. If failed, analyze artifact
3. Ask Qwen 2.5 for fix
4. Modify test file
5. Re-run (up to 3 attempts)

---

## 📝 Complete Workflow Example

```bash
# 1. Generate test
python ai_bridge.py generate "User adds item to cart and checks out"

# 2. Run tests (may fail on first run)
python ai_bridge.py run

# 3. Auto-fix any failures
python ai_bridge.py autofix

# 4. Tests should pass now!
```

---

## 🔧 Advanced Usage

### Use in Python Script

```python
from ai_bridge import OllamaTestingBridge

bridge = OllamaTestingBridge(model="qwen2.5:14b")

# Generate test
bridge.generate_test("User searches for products")

# Run tests
success = bridge.run_tests()

# Auto-fix if needed
if not success:
    bridge.auto_fix_loop()
```

---

## 🎯 How It Works

### Test Generation Flow
```
User Description
    ↓
Qwen 2.5 (via Ollama)
    ↓
Generated Test File → /tests/
    ↓
npm test
```

### Auto-Fix Flow
```
Test Fails
    ↓
Read Artifact JSON
    ↓
Send to Qwen 2.5 (error + context)
    ↓
Get Fix Suggestion
    ↓
Modify Test File
    ↓
Re-run Test
```

---

## ⚙️ Configuration

Edit `ai_bridge.py` to customize:

```python
bridge = OllamaTestingBridge(
    model="qwen2.5:14b",           # Change model
    ollama_url="http://localhost:11434"  # Change Ollama URL
)
```

---

## 🐛 Troubleshooting

### Ollama Not Running
```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# Start Ollama
ollama serve
```

### Model Not Found
```bash
# List available models
ollama list

# Pull Qwen 2.5
ollama pull qwen2.5:14b
```

### Python Dependencies
```bash
pip install --upgrade requests
```

---

## 📊 Example Session

```bash
$ python ai_bridge.py generate "Login with username and password"
✅ Test generated: tests/login_with_username_and.test.ts

$ python ai_bridge.py run
🚀 Running tests...
❌ Test failed: Login with username and password

$ python ai_bridge.py autofix
🔄 Attempt 1/3
❌ Test failed: Login with username and password
🔧 Suggested fix: #submit-btn
✅ Test modified: tests/login_with_username_and.test.ts

🔄 Attempt 2/3
🚀 Running tests...
✅ All tests passed!
```

---

## 🎯 Tips for Best Results

### 1. Be Specific in Descriptions
❌ "Test login"
✅ "User navigates to login page, enters email and password, clicks submit, and sees dashboard"

### 2. Include Selectors if Known
"User clicks the login button with id #login-btn"

### 3. Describe Expected Outcomes
"After login, user should see welcome message 'Welcome back'"

---

## 🔗 Integration with Existing Tests

The bridge works with your existing Playwright framework:
- Uses same action wrappers
- Generates same artifact format
- Follows same test structure
- Compatible with manual tests

---

## 📈 Next Steps

1. Generate your first test
2. Run and observe results
3. Let AI auto-fix failures
4. Review generated tests
5. Customize prompts as needed

---

**Your Ollama Qwen 2.5 model is now integrated with the Playwright testing framework!**
