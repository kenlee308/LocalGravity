import { OllamaClient } from '../llm/ollamaClient';
import { FileTool } from '../tools/fileSystem';
import { Plan, Task } from './planner';
import { ExecutionLogger } from './executionLog';
import * as vscode from 'vscode';
import { exec } from 'child_process';

export class AgentExecutor {
    private llm: OllamaClient;
    private fsTool: FileTool;
    private logger: ExecutionLogger;
    private workspaceRoot: string;
    private outputChannel?: vscode.OutputChannel;

    constructor(llm: OllamaClient, fsTool: FileTool, workspaceRoot: string, outputChannel?: vscode.OutputChannel) {
        this.llm = llm;
        this.fsTool = fsTool;
        this.workspaceRoot = workspaceRoot;
        this.logger = new ExecutionLogger(workspaceRoot);
        this.outputChannel = outputChannel;
    }

    async executePlan(plan: Plan, statusCallback?: (status: string, logs: string[]) => void): Promise<void> {
        const logs: string[] = [`Starting execution of plan: ${plan.intent}`];

        for (const task of plan.tasks) {
            if (task.completed) {
                continue;
            }

            logs.push(`Executing Task ${task.id}: ${task.description}`);
            if (statusCallback) {
                statusCallback(`Executing Task ${task.id}...`, logs);
            }

            try {
                await this.executeTask(task);
                task.completed = true;
                logs.push(`✅ Task ${task.id} completed`);

                this.logger.log({
                    taskId: task.id,
                    action: task.description,
                    details: `Type: ${task.type || 'general'}`,
                    success: true
                });
            } catch (error: any) {
                logs.push(`❌ Task ${task.id} failed: ${error.message}`);

                this.logger.log({
                    taskId: task.id,
                    action: task.description,
                    details: `Type: ${task.type || 'general'}`,
                    success: false,
                    error: error.message
                });

                // Continue with next task even if one fails
            }
        }

        await this.logger.save();
        logs.push('Execution log saved to .localgravity/execution_log.md');

        if (statusCallback) {
            statusCallback('Execution Complete', logs);
        }
    }

    private async executeTask(task: Task): Promise<void> {
        switch (task.type) {
            case 'create_file':
                await this.createFile(task);
                break;
            case 'modify_file':
                await this.modifyFile(task);
                break;
            case 'run_command':
                await this.runCommand(task);
                break;
            default:
                // For general tasks, try to infer what to do
                await this.executeGeneralTask(task);
        }
    }

    private async createFile(task: Task): Promise<void> {
        if (!task.targetFile) {
            throw new Error('No target file specified for create_file task');
        }

        // Generate code content using LLM
        const code = await this.generateCode(task);

        // Write to file
        await this.fsTool.writeFile(task.targetFile, code);
    }

    private async modifyFile(task: Task): Promise<void> {
        if (!task.targetFile) {
            throw new Error('No target file specified for modify_file task');
        }

        // Read existing content
        const existingContent = await this.fsTool.readFile(task.targetFile);

        // Generate modifications using LLM
        const modifiedCode = await this.generateModification(task, existingContent);

        // Write back
        await this.fsTool.writeFile(task.targetFile, modifiedCode);
    }

    private async runCommand(task: Task): Promise<void> {
        if (!task.command) {
            throw new Error('No command specified for run_command task');
        }

        this.outputChannel?.appendLine(`[Executor] Running: ${task.command}`);

        return new Promise((resolve, reject) => {
            exec(task.command!, { cwd: this.workspaceRoot }, (error, stdout, stderr) => {
                if (stdout) {
                    this.outputChannel?.appendLine(`[stdout] ${stdout}`);
                }
                if (stderr) {
                    this.outputChannel?.appendLine(`[stderr] ${stderr}`);
                }

                if (error) {
                    reject(new Error(`Command failed: ${error.message}`));
                } else {
                    resolve();
                }
            });
        });
    }

    private async executeGeneralTask(task: Task): Promise<void> {
        // For general tasks, generate code and save to a default location
        const code = await this.generateCode(task);
        const fileName = `task_${task.id}_output.txt`;
        await this.fsTool.writeFile(fileName, code);
    }

    private async generateCode(task: Task): Promise<string> {
        const prompt = `
        You are a code generation AI. Generate ONLY the code content for this task.
        Do not include explanations, markdown formatting, or code fences.
        
        Task: ${task.description}
        ${task.targetFile ? `File: ${task.targetFile}` : ''}
        
        Generate the complete, working code:
        `;

        return await this.llm.generateCompletion(prompt);
    }

    private async generateModification(task: Task, existingContent: string): Promise<string> {
        const prompt = `
        You are a code modification AI. Modify the existing code according to the task.
        Return ONLY the complete modified code, without explanations or markdown.
        
        Task: ${task.description}
        
        Existing Code:
        ${existingContent}
        
        Modified Code:
        `;

        return await this.llm.generateCompletion(prompt);
    }
}
