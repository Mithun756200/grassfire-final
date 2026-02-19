# 🚀 Ollama Quick Reference

## Setup (One Time)

```bash
# 1. Install Ollama
# Download from https://ollama.ai

# 2. Pull model
ollama pull qwen2.5:14b

# 3. Install Python deps
pip install -r requirements.txt

# 4. Test connection
python test_ollama.py
```

---

## Daily Usage

### Start Ollama (Terminal 1)
```bash
ollama serve
```
**Keep this running!**

### Generate Test (Terminal 2)
```bash
python ai_bridge.py generate "Your test description"
```

### Run Tests
```bash
python ai_bridge.py run
```

### Auto-Fix Failures
```bash
python ai_bridge.py autofix
```

---

## Common Commands

```bash
# Check Ollama status
curl http://localhost:11434/api/tags

# List models
ollama list

# Pull different model
ollama pull qwen2.5:7b

# Test Ollama connection
python test_ollama.py

# Run Playwright tests directly
npm test

# Analyze artifacts
npm run analyze
```

---

## Example Workflow

```bash
# 1. Start Ollama
ollama serve

# 2. Generate test
python ai_bridge.py generate "User logs in with email and password"

# 3. Auto-fix and run
python ai_bridge.py autofix

# Done!
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Ollama not running | `ollama serve` |
| Model not found | `ollama pull qwen2.5:14b` |
| Connection error | Check port 11434 is free |
| Slow generation | Use smaller model (7b) |

---

## File Locations

- **Generated tests:** `tests/*.test.ts`
- **Artifacts:** `artifacts/*.json`
- **AI bridge:** `ai_bridge.py`
- **Template:** `tests/TEMPLATE.test.ts`

---

## Quick Tips

✅ Be specific in test descriptions
✅ Include selectors when known
✅ Keep Ollama running in background
✅ Use autofix for failing tests
✅ Review generated tests before committing

---

**That's it! You're ready to use AI-driven testing.** 🎉
