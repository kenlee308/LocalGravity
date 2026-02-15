# How to Use LocalGravity

We have now added the **Sidebar UI**. Functional testing requires running the Extension Host.

## 1. Prerequisites
- **VS Code**: [Download & Install](https://code.visualstudio.com/).
- **Ollama**: Must be running with a model downloaded.
  
  **Setup Ollama**:
  ```bash
  # Start the server (keep this running)
  ollama serve
  
  # Download a coding model (in a new terminal)
  ollama pull qwen2.5-coder:32b
  # OR for a lighter model:
  ollama pull qwen2.5-coder:14b
  ```
  
  **Verify it works**:
  ```bash
  ollama run qwen2.5-coder:32b "Write hello world in Python"
  ```

## 2. Launching the UI (VS Code)
1.  Open this project in VS Code.
2.  Press **F5** (or go to *Run > Start Debugging*).
    - This opens a new window: **[Extension Development Host]**.

## 3. Using the Agent Manager
1.  Look at the **Activity Bar** (Left side).
2.  Click the new **LocalGravity Icon** (Blue circle with "LG").
3.  You will see the **Agent Manager** sidebar.
    - **Status**: Idle.
    - **Input**: "What should I do?".
4.  Enter a task: e.g., `"Create a python script to count fibonacci numbers"`.
5.  Click **Start Agent**.

## 4. Observing Results
- **Sidebar**:
    - Status changes to "Planning...".
    - Logs update: "Initializing Agent... Intent: ...".
    - Status changes to "Reviewing Plan".
- **Editor**:
    - The file `.localgravity/implementation_plan.md` will automatically open.
    - Review the generated plan!

## 5. Execution (Optional)

By default, LocalGravity only creates plans. To enable autonomous execution:

1. **Enable Auto Execute**:
   - Press `Ctrl+,` to open Settings
   - Search for "LocalGravity"
   - Check "Auto Execute"

2. **What Happens**:
   - Agent will generate code for each task
   - Files will be created/modified automatically
   - All actions logged to `.localgravity/execution_log.md`

3. **Safety**:
   - Use Git to track changes
   - Review execution log after completion
   - Start with simple tasks to test

## 6. Example Workflow

**Task**: "Create a Python hello world script"

**With Auto Execute OFF** (default):
1. Agent creates plan
2. You review `implementation_plan.md`
3. You manually implement or enable auto-execute

**With Auto Execute ON**:
1. Agent creates plan
2. Agent creates `hello.py` with code
3. Check `execution_log.md` for details
4. Run `python hello.py` to test
