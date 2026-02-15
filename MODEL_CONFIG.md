# Configuring Your AI Model

LocalGravity uses Ollama for local AI inference. You can customize which model to use through VS Code settings.

## Quick Method: VS Code Settings UI

1. Press `Ctrl+,` (or `Cmd+,` on Mac) to open Settings
2. Search for "LocalGravity"
3. You'll see two settings:
   - **Ollama Base URL**: The API endpoint (default: `http://localhost:11434`)
   - **Ollama Model**: Type the name of any model you have installed
     - Run `ollama list` to see your available models
     - Examples: `qwen3-coder:30b`, `deepseek-r1:7b`, `gpt-oss:20b`

## Advanced Method: settings.json

1. Press `Ctrl+Shift+P` and type "Preferences: Open User Settings (JSON)"
2. Add these lines (use the model name from `ollama list`):
   ```json
   {
     "localgravity.ollamaBaseUrl": "http://localhost:11434",
     "localgravity.ollamaModel": "qwen3-coder:30b"
   }
   ```

## Finding Your Available Models

Run this command to see what models you have:
```bash
ollama list
```

Then copy the exact model name (including the tag after `:`) into the LocalGravity settings.

## Recommended Models

| Model | Size | Speed | Quality | Best For |
|-------|------|-------|---------|----------|
| `qwen2.5-coder:7b` | ~4GB | Fast | Good | Quick tasks, low RAM |
| `qwen2.5-coder:14b` | ~8GB | Medium | Better | Balanced performance |
| `qwen2.5-coder:32b` | ~18GB | Slow | Best | Complex tasks, high quality |
| `deepseek-coder-v2:16b` | ~9GB | Medium | Excellent | Alternative to Qwen |

## Model Selection for Execution

> [!IMPORTANT]
> Execution quality depends heavily on model capability. Larger models generate better code.

**For Planning Only** (Auto Execute OFF):
- Any model works fine
- 7B models are sufficient for generating task lists

**For Autonomous Execution** (Auto Execute ON):
- **Minimum**: 14B model recommended
- **Best**: 32B model for complex code generation
- Smaller models may produce incomplete or incorrect code

**Recommendation**: Start with `qwen2.5-coder:14b` for a good balance of speed and quality.

Choose based on your hardware and task complexity!
