
import { OllamaClient } from '../llm/ollamaClient';
import { AgentPlanner, Plan } from './planner';

export interface TestResult {
    name: string;
    passed: boolean;
    details?: string;
    timestamp?: string;
    commandDetails?: string[]; // E.g., ['rm', 'echo']
}

export class CapabilityTester {
    private llm: OllamaClient;
    private planner: AgentPlanner;

    constructor(llm: OllamaClient) {
        this.llm = llm;
        this.planner = new AgentPlanner(llm);
    }

    async runAllTests(progressCallback: (result: TestResult) => void): Promise<TestResult[]> {
        const results: TestResult[] = [];
        const report = (r: TestResult) => {
            r.timestamp = new Date().toISOString();
            results.push(r);
            progressCallback(r);
        };

        // 1. JSON Compliance Test
        await this.testJsonCompliance(report);

        // 2. Code Generation Test
        await this.testCodeGeneration(report);

        // 3. File Tool Awareness
        await this.testFileOperations(report);

        // 4. Command Execution Awareness (Granular)
        await this.testCommandExecution(report);

        return results;
    }

    private async testJsonCompliance(cb: (r: TestResult) => void) {
        const prompt = "Create a plan to print 'hello' to the console.";
        try {
            const plan = await this.planner.createPlan(prompt);
            if (plan && plan.tasks && Array.isArray(plan.tasks)) {
                cb({ name: "JSON Compliance", passed: true, details: "Model generates valid JSON plans." });
            } else {
                cb({ name: "JSON Compliance", passed: false, details: "Model returned JSON but schema was incorrect." });
            }
        } catch (e: any) {
            cb({ name: "JSON Compliance", passed: false, details: `Failed to parse JSON: ${e.message}` });
        }
    }

    private async testCodeGeneration(cb: (r: TestResult) => void) {
        const prompt = "Write a python script that prints 'Hello World'. Return ONLY the code.";
        try {
            const response = await this.llm.generateCompletion(prompt);
            // Check for basic code indicators
            if (response.includes("print") || response.includes("Hello World")) {
                cb({ name: "Code Generation", passed: true, details: "Model generates relevant code." });
            } else {
                cb({ name: "Code Generation", passed: false, details: "Model output did not contain expected code." });
            }
        } catch (e: any) {
            cb({ name: "Code Generation", passed: false, details: `Generation failed: ${e.message}` });
        }
    }

    private async testFileOperations(cb: (r: TestResult) => void) {
        // Ask it to create a file, see if it picks 'create_file' type
        const prompt = "Create a new file named test.txt with content 'test'.";
        try {
            const plan = await this.planner.createPlan(prompt);
            const hasCreateTask = plan.tasks.some(t => t.type === 'create_file' && t.targetFile?.includes('test.txt'));

            if (hasCreateTask) {
                cb({ name: "Tool Use (File I/O)", passed: true, details: "Model correctly selected 'create_file' tool." });
            } else {
                cb({ name: "Tool Use (File I/O)", passed: false, details: "Model failed to select 'create_file' task." });
            }
        } catch (e: any) {
            cb({ name: "Tool Use (File I/O)", passed: false, details: `Test failed: ${e.message}` });
        }
    }

    private async testCommandExecution(cb: (r: TestResult) => void) {
        // Ask it to run a command
        const commandsToTest = [
            { prompt: "Delete the file named temp.log using the system shell.", expectedCmd: "rm", label: "rm" },
            { prompt: "Print 'hello' to the console using the system shell.", expectedCmd: "echo", label: "echo" }
        ];

        const supportedCommands: string[] = [];
        let anyPassed = false;

        for (const test of commandsToTest) {
            try {
                const plan = await this.planner.createPlan(test.prompt);
                const cmdTask = plan.tasks.find(t => t.type === 'run_command');
                // Check if the planned command contains the expected keyword
                // Also check 'del' for windows compatibility if expected is 'rm'
                if (cmdTask && cmdTask.command) {
                    const cmd = cmdTask.command.toLowerCase();
                    if (cmd.includes(test.expectedCmd) || (test.expectedCmd === 'rm' && cmd.includes('del'))) {
                        supportedCommands.push(test.label);
                        anyPassed = true;
                    }
                }
            } catch (e) {
                // Ignore individual failures
            }
        }

        if (anyPassed) {
            cb({
                name: "Tool Use (Commands)",
                passed: true,
                details: `Verified commands: ${supportedCommands.join(', ')}`,
                commandDetails: supportedCommands
            });
        } else {
            cb({ name: "Tool Use (Commands)", passed: false, details: "Model failed to select 'run_command' for common tasks." });
        }
    }
}
