# Agent Implementation Plan: LocalGravity

**Generated Intent**: Build "LocalGravity", a VS Code extension that provides autonomous, local-first AI agent capabilities (planning, execution, verification) without cloud dependencies.

**Status**: 90% Complete

## Phase 1: Foundation & Scaffolding
*Intent: Establish the minimal viable VS Code extension structure that can capture user intent and ostensibly "plan" (mocked or basic).*

- [x] **Initialize Extension Project**
    - [x] **Verification**: Check if VS Code is installed (`code --version`).
    - [x] Create `package.json` with basic metadata (Publisher: `localgravity`, Name: `local-gravity`, ActivationEvents: `*`).
    - [x] Configure `tsconfig.json` for VS Code extension development.
    - [x] Set up `.gitignore` and `.vscode/launch.json` for debugging.
    - [x] Create `src/extension.ts` (Entry point).
    - [x] Create `src/test/runTest.ts` (Test runner).

- [x] **Integrate Core Dependencies**
    - [x] Add `axios` or native fetch for local LLM communication (Ollama).
    - [x] Add `fast-glob` or similar for file system operations if needed outside VS Code APIs (though `vscode.workspace` is preferred).

- [ ] **Basic "Agent" Command**
    - [ ] Implement command `localgravity.startAgent`.
    - [ ] Create a "Task Input" UI (Simple InputBox) to capture user goal.
    - [ ] Create a basic Sidebar View (Webview) placeholder for "Agent Monitor".

## Phase 2: The Agent Loop (Core Logic)
*Intent: Implement the recursive planning-execution-verification loop described in the spec.*

- [x] **LLM Client Layer**
    - [x] Create `src/llm/ollamaClient.ts`.
    - [x] Implement `generateCompletion(prompt, model)` and `generateJson(prompt, model)`.
    - [x] Handle connection errors gracefully (polite notification to user).

- [x] **Planning Engine**
    - [x] Create `src/agent/planner.ts`.
    - [x] Implement `createPlan(task)` -> returns `Plan` object (Tasks, Milestones).
    - [x] Implement `saveArtifact(name, content)` -> writes to `.localgravity/artifacts/`.

- [x] **Execution Engine (Tools)**
    - [x] **File Tool**: `src/tools/fileSystem.ts` (Read/Write/List).
    - [x] **Terminal Tool**: `src/tools/terminal.ts` (Execute command in VS Code terminal).
    - [x] **Browser Tool**: `src/tools/browser.ts` (Placeholder for Phase 3, or basic Playwright integration).

- [x] **Orchestrator**
    - [x] Wire up `startAgent` to:
        1.  Get input.
        2.  Call Planner.
        3.  Create `.localgravity/task.md` (or json).
        4.  Execute first step (mocked).

## Phase 3: Artifacts & UI
*Intent: Make the agent's thinking visible and verifiable.*

- [x] **Artifact Rendering**
    - [x] Implement logic to render `implementation_plan.md` from the agent's memory.
    - [x] Show active task status in the Sidebar Webview.

- [x] **Review UI**
    - [x] Add Sidebar view registration in `package.json`.
    - [x] Wire `sidebarProvider` in `extension.ts` to receive commands and send status.

## Phase 4: Refinement
- [x] **Consistency Check**: Ensure all file paths in artifacts are absolute or relative to workspace correctly.
- [x] **Error Handling**: Retry logic for LLM timeouts.
- [x] **System Verification**: Created `Run_System_Verification.bat` and updated planners to mandate its use.
