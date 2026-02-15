# Model Selection Test

This test verifies that the model selection setting works correctly.

## Test Setup
- ✅ Default model changed to: `qwen3:4b`
- ✅ Settings now allow typing any model name
- ✅ Code compiled successfully

## Test 1: Verify Default Model

**Goal**: Confirm the default model is `qwen3:4b`

1. Press **F5** to launch Extension Development Host
2. Click LocalGravity icon
3. Enter task: `Create a file called default_test.txt with the text "Testing default model"`
4. Click **Start Agent**

**Expected Result**:
- ✅ Plan is generated using `qwen3:4b` (check console/logs)
- ✅ No 404 errors
- ✅ Plan appears in `.localgravity/implementation_plan.md`

---

## Test 2: Change Model via Settings

**Goal**: Verify you can change the model through settings

### Step 1: Open Settings
In the **Extension Development Host** window:
1. Press `Ctrl+,`
2. Search for "LocalGravity"
3. Find "Ollama Model" setting

**Expected**:
- ✅ Shows text input box (not dropdown)
- ✅ Current value is `qwen3:4b`

### Step 2: Change to Different Model
1. Clear the text box
2. Type: `qwen3-coder:30b`
3. Close settings

### Step 3: Test New Model
1. Click LocalGravity icon again
2. Enter task: `Create a file called model_test.txt with the text "Testing model change"`
3. Click **Start Agent**

**Expected Result**:
- ✅ Plan is generated using `qwen3-coder:30b`
- ✅ No errors
- ✅ File created if Auto Execute is ON

---

## Test 3: Invalid Model Name

**Goal**: Verify error handling for non-existent models

1. Go to Settings → LocalGravity
2. Change model to: `nonexistent-model:1b`
3. Try to create a task

**Expected Result**:
- ✅ Error message appears
- ✅ Error mentions model not found or 404
- ✅ Extension doesn't crash

---

## Test 4: Verify Model in Execution Log

**Goal**: Confirm the execution log shows which model was used

1. Enable Auto Execute in settings
2. Set model to `qwen3:4b`
3. Create a simple task
4. Check `.localgravity/execution_log.md`

**Expected**:
- ✅ Log shows task execution
- ✅ Can verify model by checking console output

---

## Verification Checklist

- [ ] Default model is `qwen3:4b`
- [ ] Settings show text input (not dropdown)
- [ ] Can type any model name
- [ ] Changing model in settings works
- [ ] Plans are generated with selected model
- [ ] Invalid model names show errors
- [ ] No crashes or unexpected behavior

## Troubleshooting

**Issue**: Settings still show dropdown
**Solution**: Reload VS Code window (Ctrl+Shift+P → "Reload Window")

**Issue**: Model change doesn't take effect
**Solution**: Close and reopen Extension Development Host (stop debugging, press F5 again)

**Issue**: Still getting 404 errors
**Solution**: Run `ollama list` and verify the exact model name (including tag)
