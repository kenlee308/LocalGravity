# Manual UI Verification Plan

Since the automated test runner has trouble with your username's path format, please perform this simple 1-minute "Graphics UI" test to verify the app works.

## 1. Launch the App
1.  **Verify Ollama is running**: Open a terminal and check:
    ```bash
    curl http://localhost:11434/api/tags
    ```
    You should see a list of models. If not, run `ollama serve` first.
2.  Run `Open_Dev_Env.bat` (or open the project in VS Code manually).
3.  Press **F5** to launch the Extension Host.

## 2. Verify the Sidebar
1.  Locate the **LocalGravity** icon in the Activity Bar (left side).
2.  Click it. The **Agent Manager** sidebar should appear.
3.  Check that the Status says: `Status: Idle`.

## 3. Run a Test Task
1.  In the "Task Input" box, type:
    ```
    Create a file called hello.txt with the content "Hello World"
    ```
2.  Click **Start Agent**.

## 4. Verify Execution
1.  Watch the Status update:
    - `Planning...`
    - `Reviewing Plan...`
    - `Idle`
2.  Check your **Explorer** (File Tree).
3.  A new folder `.localgravity` should appear containing:
    - `implementation_plan.md` (The AI's plan).
    - `task.json` (The raw data).
4.  (Once we enable the execution tools fully, `hello.txt` would also appear).

## Success Criteria
- [ ] Sidebar loads.
- [ ] "Start Agent" button works.
- [ ] Status updates in real-time.
- [ ] `.localgravity` artifacts are created.

If these pass, the application is **Working as Intended**.
