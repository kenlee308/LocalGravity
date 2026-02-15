# LocalGravity: Autonomous Local AI Agent Platform Specification

**Status**: Draft  
**Version**: 1.0  
**Date**: 2026-01-28  

## 1. Project Intent and Overview

**Intent**  
LocalGravity aims to democratize the "agent-first" coding paradigm—where AI agents autonomously plan, execute, verify, and iterate on complex development tasks—without relying on cloud dependencies, proprietary models, or external binaries. It empowers developers with full privacy, unlimited usage, and customization on local hardware. The core philosophy is to treat the AI as an autonomous collaborator, enabling "vibe coding" where users delegate high-level goals (e.g., "Build a full-stack todo app with auth and tests") and agents handle the end-to-end work, providing transparency via artifacts and feedback.

**Why This Matters**  
Current tools like Copilot or Cursor are primarily synchronous assistants. LocalGravity replicates the asynchronous agent orchestration of advanced proprietary systems (like Google's Antigravity) for offline/local LLM users. It bridges the gap by offering multi-agent parallelism, browser/tool integration, and verifiable artifacts while avoiding vendor lock-in.

**Scope**  
- **Initial**: A VS Code extension pack + companion tools for agent orchestration.
- **Future**: A full custom fork of VSCodium if deep UI changes are required.

## 2. Functional Requirements

### Core Features (MVP - Phase 1)
1.  **Editor Integration**:
    - Built on VS Code/VSCodium.
    - Tab autocomplete.
    - Inline natural language edits/commands (e.g., highlight code → "refactor this to async").

2.  **Agent Manager Dashboard**:
    - Sidebar or separate view to spawn, monitor, pause, and resume multiple agents in parallel.

3.  **Autonomous Agent Loop**:
    - **Trigger**: Agent receives a high-level task.
    - **Plan**: Generates a task list and technical decisions.
    - **Execute**: Edits files, runs terminal commands, interacts with the browser.
    - **Verify**: Runs tests, lints code.
    - **Artifacts**: Generates verifiable outputs (plans, diffs, logs).
    - **Iterate**: Incorporates feedback from the user or self-correction.

4.  **Tool Access**:
    - **Editor/Workspace**: Read/write files, search codebase.
    - **Terminal**: Execute commands (auto-run in trusted mode or wait for approval).
    - **Browser**: Headless or controlled browser (Playwright/Puppeteer) for web scraping, testing, and media capture.

5.  **Artifact Generation**:
    - Auto-production of structured documents: task plans, code diffs, test results, screenshots, execution logs, and reasoning traces.

6.  **Feedback & Iteration**:
    - Comment/review system on artifacts.
    - Agent re-plans based on specific feedback.

7.  **Customization**:
    - **Rules**: Global instructions (e.g., "Always follow PEP8").
    - **Workflows**: Saved prompt templates for common tasks.
    - **Skills**: Modular toolsets and prompt packs.

### Advanced Features (Phase 2+)
- **Multi-Agent Collaboration**: Specialized agents (e.g., Frontend Specialist, Backend Specialist) working together.
- **Knowledge Base**: Vector store or database to save snippets and context from past tasks.
- **Security Policies**: Allow/deny lists for commands, review gates, and sandboxing.

### Non-Functional Requirements
- **Fully Local/Offline**: No internet dependency except for optional model downloads.
- **Model Support**: 12B–236B parameter models (quantized for 16–48GB VRAM).
- **Performance Constraints**:
    - Autocomplete: < 5s.
    - Simple Actions: < 30s.
    - Complex Tasks: Minutes (background processing).
- **Privacy**: Zero data sent externally.
- **Extensibility**: Open APIs for custom tools/skills.
- **Compatibility**: Windows, macOS, Linux; VS Code 1.80+.

## 3. Architecture Overview and Logic

### High-Level Components
1.  **Base Layer**: **VSCodium** (Open Source VS Code)
    - Provides editor UI, extensions API, and workspace handling.
2.  **AI Core**: **Continue.dev Extension**
    - Foundation for chat, autocomplete, and inline edit commands.
3.  **Agent Orchestrator**: **Custom Extension / Node.js Service**
    - Manages agent lifecycle, spawns sub-agents, and coordinates tools.
4.  **LLM Backend**: **Ollama** (Primary) or **llama.cpp**
    - Local inference server compatible with OpenAI APIs.
5.  **Tool Layer**: Custom Tools
    - **File System**: VS Code API.
    - **Terminal**: VS Code tasks or node-pty.
    - **Browser**: Playwright (headless control + screenshots).
6.  **Artifact Storage**:
    - Markdown/JSON files stored in `.localgravity/` or workspace root.
7.  **Feedback Loop**:
    - Integrated with Continue’s edit/apply or a custom comment system.

### Architecture Rationale
- **Modular & Fork-Friendly**: Leveraging VSCodium and Continue minimizes maintenance of core editor features.
- **Agent-First Mindset**: The Orchestrator ensures autonomy. Agents are stateful (context + artifacts) and iterative.
- **Transparency/Trust**: Artifacts provide evidence of work, reducing "black box" hallucinations.
- **Local Performance**: Lightweight orchestration prevents overhead; quantized models ensure speed on consumer hardware.

### Pros/Cons
- **Pros**: Fast prototyping, fully open source, easy model swapping, scalable.
- **Cons**: Initial UI less polished than native proprietary IDEs; reliance on local model capabilities (requires user to have decent hardware).

## 4. Recommended Technology Stack

- **Editor**: VSCodium (or VS Code with telemetry disabled).
- **AI Extension Base**: [Continue.dev](https://continue.dev/) (Apache 2.0).
- **LLM Runner**: [Ollama](https://ollama.com/) (easiest setup).
- **Recommended Models**:
    - *Starter*: DeepSeek-Coder-V2-Lite (16B).
    - *Advanced*: Qwen2.5-Coder-32B or Llama-3-70B (quantized).
- **Orchestrator Backend**: Node.js (within Extension) or Python (FastAPI) if complex logic is needed.
- **Browser Tool**: [Playwright](https://playwright.dev/).
- **State Management**: File-based (workspace JSON/Markdown) or SQLite.

## 5. Implementation Approach

This roadmap is designed for an AI agent to self-bootstrap the project.

### Phase 1: Setup Base (Week 1)
- Install VSCodium and Continue.dev.
- Configure Ollama with a local coding model.
- Verify autocomplete and basic chat functionality.

### Phase 2: Basic Agent (Week 2)
- Extend Continue with custom slash commands for task delegation.
- Implement the "Simple Loop": `Prompt -> Plan Artifact -> Apply Edits`.

### Phase 3: Add Tools (Week 3)
- Integrate File Read/Write capability via VS Code API.
- Implement Terminal Execution tool.
- Integrate Playwright for browser interactions.
- Enable automatic generation of artifacts (`plan.md`, `diff.patch`, `screenshot.png`).

### Phase 4: Agent Manager (Week 4)
- Build a Sidebar Webview (React/Vue) to spawn and monitor agents.
- Implement WebSockets or polling for real-time status updates/logs.

### Phase 5: Autonomy & Feedback (Week 5)
- Add "Planning Mode" (Deep thought) vs "Fast Mode" (Quick edits).
- Implement feedback loops: User comments on artifact -> Agent re-prompts and corrects.

### Phase 6: Customization (Week 6)
- Load Rules, Workflows, and Skills from YAML configuration files.
- Enforce these configurations in the system prompt.

### Phase 7+: Polish & Advanced
- Multi-agent orchestration.
- Persistent Knowledge Base.
- Security sandboxing.

## 6. Guidelines for AI Agents
**When working on this project, adhere to the following:**
1.  **Reference this Spec**: Always keep `LOCAL_GRAVITY_SPEC.md` in context.
2.  **Verifiable Steps**: Break tasks into small, testable units (e.g., "Implement file tool" -> "Verify file write").
3.  **Artifacts First**: Generate a plan (`implementation_plan.md`) before changing code. Generate a report (`walkthrough.md`) after verifying.
4.  **Model Selection**: Use stronger, slower models for planning; faster models for execution.
5.  **Fail Gracefully**: If a tool fails, retry or ask the user. Do not silently fail.
6.  **Document Decisions**: Update the spec or create architectural decision records (ADRs) if design changes.
