# Execution Engine Test Plan

This guide will help you verify that LocalGravity's execution engine works correctly.

## Prerequisites
1. ✅ Ollama is running: `ollama serve`
2. ✅ Model downloaded: `ollama pull qwen2.5-coder:14b` (or 32b)
3. ✅ Code compiled: `npm run compile` (should show no errors)

## Test 1: Planning Only (Auto Execute OFF)

**Goal**: Verify the agent creates plans correctly

1. Press **F5** to launch Extension Development Host
2. Click the **LocalGravity** icon in Activity Bar
3. Enter task: `Create a hello.py file that prints "Hello, World!"`
4. Click **Start Agent**

**Expected Results**:
- ✅ Status changes to "Planning..."
- ✅ File `.localgravity/implementation_plan.md` opens automatically
- ✅ Plan contains tasks with `type: "create_file"` and `targetFile: "hello.py"`
- ✅ Status shows "Enable 'Auto Execute' in settings to run automatically"
- ✅ No `hello.py` file created yet (execution disabled)

---

## Test 2: Execution Enabled (Auto Execute ON)

**Goal**: Verify the agent executes plans and creates files

### Step 1: Enable Auto Execute
In the **Extension Development Host** window:
1. Press `Ctrl+,` to open Settings
2. Search for "LocalGravity"
3. Check the box for **"Auto Execute"**
4. Close settings

### Step 2: Run a Simple Task
1. Click the **LocalGravity** icon again
2. Enter task: `Create a file called test.txt with the text "This is a test"`
3. Click **Start Agent**

**Expected Results**:
- ✅ Status changes to "Planning..."
- ✅ Status changes to "Executing Plan..."
- ✅ Status shows "Executing Task 1..."
- ✅ File `test.txt` is created in your workspace
- ✅ `test.txt` contains "This is a test"
- ✅ Status changes to "Complete"
- ✅ File `.localgravity/execution_log.md` is created
- ✅ Execution log shows successful task completion

### Step 3: Verify Execution Log
1. Open `.localgravity/execution_log.md`
2. Check for:
   - ✅ Timestamp
   - ✅ Task ID
   - ✅ Action description
   - ✅ Success status (✅ SUCCESS)

---

## Test 3: Code Generation

**Goal**: Verify the agent generates actual code

1. With Auto Execute still ON
2. Enter task: `Create a Python script called fibonacci.py that calculates the first 10 fibonacci numbers`
3. Click **Start Agent**

**Expected Results**:
- ✅ File `fibonacci.py` is created
- ✅ File contains Python code
- ✅ Code includes fibonacci logic
- ✅ Execution log updated with new entry

### Verify the Code Works
```bash
python fibonacci.py
```
Should output fibonacci numbers.

---

## Test 4: Error Handling

**Goal**: Verify the agent handles failures gracefully

1. Enter task: `Create a file in /invalid/path/test.txt`
2. Click **Start Agent**

**Expected Results**:
- ✅ Status shows error or failure
- ✅ Execution log shows ❌ FAILED
- ✅ Error message is logged
- ✅ Agent doesn't crash

---

## Troubleshooting

### Issue: "Connection refused. Is Ollama running?"
**Solution**: Run `ollama serve` in a terminal

### Issue: No files created even with Auto Execute ON
**Solution**: 
1. Check you enabled it in the **Extension Development Host**, not main VS Code
2. Verify in Output panel (View → Output → Select "LocalGravity")

### Issue: Generated code is incomplete
**Solution**: Use a larger model (14B or 32B instead of 7B)

### Issue: Settings not found
**Solution**: Make sure you're searching "LocalGravity" (not "Local Gravity")

---

## Success Criteria

All tests pass if:
- ✅ Plans are generated correctly
- ✅ Files are created when Auto Execute is ON
- ✅ Generated code is syntactically valid
- ✅ Execution log tracks all actions
- ✅ Errors are handled without crashes

## Next Steps

Once all tests pass:
1. Try more complex tasks
2. Test with different models
3. Review execution logs for quality
4. Use Git to track changes made by the agent
