# LLM Connection Failure Diagnostic Guide

## Current Issue
You're seeing: "Could not generate plan via LLM. Using fallback."

## What I've Done
✅ Added detailed error logging to show the exact error

## How to Diagnose

### Step 1: Check the VS Code Output Panel
1. In the **Extension Development Host** window
2. Go to **View** → **Output** (or press `Ctrl+Shift+U`)
3. In the dropdown, select **"Extension Host"** or **"LocalGravity"**
4. Look for error messages starting with "Planning failed:"

### Step 2: Common Errors and Solutions

#### Error: "Connection refused" or "ECONNREFUSED"
**Cause**: Ollama is not running
**Solution**:
```bash
ollama serve
```

#### Error: "404" or "model not found"
**Cause**: Model name doesn't exist
**Solution**:
1. Run `ollama list` to see available models
2. Update settings to use an existing model

#### Error: "Request timeout" or "ETIMEDOUT"
**Cause**: Model is loading (first time use)
**Solution**: Wait 30-60 seconds and try again

#### Error: "JSON parse error"
**Cause**: Model returned invalid JSON
**Solution**: Try a larger model (14B or 30B instead of 4B)

### Step 3: Manual Ollama Test

Test Ollama directly:
```powershell
Invoke-WebRequest -Uri "http://localhost:11434/api/generate" -Method POST -Body '{"model": "qwen3:4b", "prompt": "Say hello", "stream": false}' -ContentType "application/json"
```

**Expected**: Should return JSON with a response
**If it fails**: Ollama isn't working properly

### Step 4: Check Model Availability

```bash
ollama list
```

Verify `qwen3:4b` is in the list.

### Step 5: Test with Different Model

Try changing to a known-good model:
1. Settings → LocalGravity
2. Change model to: `qwen3-coder:30b`
3. Try again

## Next Steps

After checking the Output panel, report back with:
1. The exact error message
2. The error code (if shown)
3. The HTTP status (if shown)

This will help me pinpoint the exact issue!
