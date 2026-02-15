import { OllamaClient } from '../llm/ollamaClient';

export interface Task {
    id: number;
    description: string;
    completed: boolean;
    type?: 'create_file' | 'modify_file' | 'run_command' | 'general';
    targetFile?: string;
    command?: string;
    code?: string;
}

export interface Plan {
    intent: string;
    tasks: Task[];
}

export class AgentPlanner {
    private llm: OllamaClient;

    constructor(llm: OllamaClient) {
        this.llm = llm;
    }

    async createPlan(userGoal: string, onLog?: (msg: string) => void): Promise<Plan> {
        // ... prompt definition ...
        const prompt = `
        You are an autonomous AI coding agent. 
        User Goal: "${userGoal}"
        
        Create a detailed implementation plan with executable tasks.
        For each task, specify the type and relevant details.
        
        CRITICAL: Return ONLY valid JSON. Do not include markdown formatting, backticks, or explanations.
        The output must be successfully parsed by JSON.parse().
        
        Example JSON Structure:
        {
            "intent": "Summary",
            "tasks": [
                { "id": 1, "description": "Step 1", "completed": false, "type": "general" }
            ]
        }
        
        Return ONLY JSON in this format:
        {
            "intent": "High level summary of what will be accomplished",
            "tasks": [
                { 
                    "id": 1, 
                    "description": "Create hello.py file", 
                    "completed": false,
                    "type": "create_file",
                    "targetFile": "hello.py"
                },
                { 
                    "id": 2, 
                    "description": "Run the script", 
                    "completed": false,
                    "type": "run_command",
                    "command": "python hello.py"
                }
            ]
        }
        
        Task types: "create_file", "modify_file", "run_command", "general"
        `;

        try {
            if (onLog) onLog("Generating plan with LLM...");
            return await this.llm.generateJson(prompt, undefined, 3, onLog);
        } catch (error: any) {
            console.error("Planning failed:", error);
            console.error("Error details:", {
                message: error.message,
                code: error.code,
                response: error.response?.data,
                status: error.response?.status
            });
            // Fallback plan for now
            return {
                intent: "Could not generate plan via LLM. Using fallback.",
                tasks: [
                    { id: 1, description: `Check LLM connection: ${error.message}`, completed: false }
                ]
            };
        }
    }
}
