"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ollamaClient_1 = require("./src/llm/ollamaClient");
async function run() {
    console.log("Initializing OllamaClient...");
    // Force the model the user is likely using or the default
    const client = new ollamaClient_1.OllamaClient('http://localhost:11434', 'qwen3:4b');
    const prompt = `
        You are a coding agent.
        Goal: "Create a file called test.txt with text 'Hello'"
        
        Return a JSON object with this structure:
        {
          "intent": "summary of plan",
          "tasks": [
            { "id": 1, "description": "task description", "type": "create_file", "targetFile": "filename" }
          ]
        }
        
        Return ONLY valid JSON.
        `;
    console.log("Sending request to Ollama...");
    try {
        // Test basic generation first
        console.log("Testing basic prompt 'Say hello'...");
        const basic = await client.generateCompletion("Say hello");
        console.log("Basic response:", basic);
        // Test JSON generation WITHOUT format: "json"
        console.log("Testing JSON prompt via generateCompletion (no format: json)...");
        const rawResult = await client.generateCompletion(prompt);
        console.log("Raw Response:");
        console.log(rawResult);
        // Try parsing it manually
        console.log("Attempting manual parse...");
        let cleaned = rawResult.replace(/```json/g, '').replace(/```/g, '').trim();
        const firstBrace = cleaned.indexOf('{');
        const lastBrace = cleaned.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
            cleaned = cleaned.substring(firstBrace, lastBrace + 1);
        }
        const parsed = JSON.parse(cleaned);
        console.log("SUCCESS! Parsed JSON manually:", JSON.stringify(parsed, null, 2));
    }
    catch (error) {
        console.error("FAILURE!");
        console.error("Error message:", error.message);
        if (error.response) {
            console.error("Response status:", error.response.status);
            console.error("FULL Response data:", JSON.stringify(error.response.data, null, 2));
        }
    }
}
run();
//# sourceMappingURL=repro_ollama.js.map