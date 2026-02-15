import axios from 'axios';
import * as vscode from 'vscode';

export interface LLMResponse {
    response: string;
    context?: number[];
}

export class OllamaClient {
    private baseUrl: string;
    private defaultModel: string;
    private outputChannel?: vscode.OutputChannel;

    constructor(baseUrl: string = 'http://localhost:11434', defaultModel: string = 'qwen3:4b', outputChannel?: vscode.OutputChannel) {
        this.baseUrl = baseUrl;
        this.defaultModel = defaultModel;
        this.outputChannel = outputChannel;
    }

    private log(message: string) {
        if (this.outputChannel) {
            this.outputChannel.appendLine(`[${new Date().toLocaleTimeString()}] ${message}`);
        }
    }

    async listModels(): Promise<string[]> {
        try {
            this.log(`Fetching available models from ${this.baseUrl}/api/tags...`);
            const response = await axios.get(`${this.baseUrl}/api/tags`);
            if (response.data && response.data.models) {
                const models = response.data.models.map((m: any) => m.name);
                this.log(`Found models: ${models.join(', ')}`);
                return models;
            }
            return [];
        } catch (error: any) {
            this.log(`Error fetching models: ${error.message}`);
            console.warn('Failed to list models:', error);
            // Fallback to default if offline or error
            return [this.defaultModel];
        }
    }

    async generateCompletion(prompt: string, model?: string, retries: number = 3): Promise<string> {
        let lastError: any;
        const targetModel = model || this.defaultModel;

        this.log(`Generating Completion with model: ${targetModel}`);
        this.log(`Prompt: ${prompt.substring(0, 100)}... (truncated)`);

        for (let i = 0; i < retries; i++) {
            try {
                const response = await axios.post(`${this.baseUrl}/api/generate`, {
                    model: targetModel,
                    prompt: prompt,
                    stream: false
                });
                const content = response.data.response;
                this.log(`Response received (${content.length} chars)`);
                return content;
            } catch (error: any) {
                lastError = error;
                const errMsg = error?.message || String(error);
                this.log(`Attempt ${i + 1} failed: ${errMsg}`);
                console.warn(`Ollama Attempt ${i + 1} failed: ${errMsg}`);

                if (error?.code === 'ECONNREFUSED') {
                    throw new Error('Connection refused. Is Ollama running?');
                }
                // Exponential backoff
                await new Promise(res => setTimeout(res, 1000 * Math.pow(2, i)));
            }
        }
        throw new Error(`LLM generation failed after ${retries} retries: ${lastError?.message || String(lastError)}`);
    }

    async generateJson(prompt: string, model?: string, retries: number = 3, onLog?: (msg: string) => void): Promise<any> {
        let lastError: any;
        const targetModel = model || this.defaultModel;

        this.log(`Generating JSON with model: ${targetModel}`);
        // this.log(`Prompt: ${prompt}`); // Full prompt logging might be too noisy for output channel, but helpful for debug.
        // Let's log full prompt for now as requested by user "more detailed log"
        if (this.outputChannel) {
            this.outputChannel.appendLine(`--- PROMPT BEGIN ---`);
            this.outputChannel.appendLine(prompt);
            this.outputChannel.appendLine(`--- PROMPT END ---`);
        }

        for (let i = 0; i < retries; i++) {
            try {
                if (onLog) onLog(`Attempt ${i + 1}/${retries}: Sending request to Ollama...`);

                const response = await axios.post(`${this.baseUrl}/api/generate`, {
                    model: targetModel,
                    prompt: prompt,
                    stream: false
                });

                const content = response.data.response;
                if (onLog) onLog(`Attempt ${i + 1}: Received ${content.length} chars. Parsing content...`);
                this.log(`Received raw response:\n${content.substring(0, 200)}...`);

                if (!content || !content.trim()) {
                    const msg = `Ollama JSON Attempt ${i + 1}: Empty response`;
                    this.log(msg);
                    console.warn(msg);
                    lastError = new Error("Empty response from LLM");
                    continue; // Retry on empty response
                }

                try {
                    // Try parsing directly
                    const json = JSON.parse(content);
                    this.log('Successfully parsed JSON directly.');
                    return json;
                } catch (e) {
                    this.log(`Failed to parse directly, attempting to clean...`);
                    // Fallback: try to clean markdown and extract just the JSON object
                    let cleaned = content.replace(/```json/g, '').replace(/```/g, '').trim();

                    // Extract first outer brace match if there's extra text
                    const firstBrace = cleaned.indexOf('{');
                    const lastBrace = cleaned.lastIndexOf('}');
                    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
                        cleaned = cleaned.substring(firstBrace, lastBrace + 1);
                    }

                    const json = JSON.parse(cleaned);
                    this.log('Successfully parsed JSON after cleaning.');
                    return json;
                }
            } catch (error: any) {
                lastError = error;
                const errMsg = error?.message || String(error);
                this.log(`JSON Attempt ${i + 1} error: ${errMsg}`);
                console.warn(`Ollama JSON Attempt ${i + 1} failed: ${errMsg}`);

                if (error?.code === 'ECONNREFUSED') {
                    throw new Error('Connection refused. Is Ollama running?');
                }
                await new Promise(res => setTimeout(res, 1000 * Math.pow(2, i)));
            }
        }
        throw new Error(`LLM JSON generation failed after ${retries} retries: ${lastError?.message || String(lastError)}`);
    }
}
