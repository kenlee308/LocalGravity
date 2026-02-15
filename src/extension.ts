import * as vscode from 'vscode';
import { OllamaClient } from './llm/ollamaClient';
import { AgentPlanner } from './agent/planner';
import { FileTool } from './tools/fileSystem';
import { LocalGravitySidebarProvider } from './ui/sidebarProvider';
import { ArtifactGenerator } from './agent/artifactGenerator';

export function activate(context: vscode.ExtensionContext) {
    console.log('LocalGravity is now active!');

    // 1. Register Sidebar
    const sidebarProvider = new LocalGravitySidebarProvider(context.extensionUri);
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(LocalGravitySidebarProvider.viewType, sidebarProvider)
    );

    // 2. Create Output Channel
    const outputChannel = vscode.window.createOutputChannel("LocalGravity Agent");
    context.subscriptions.push(outputChannel);

    // 3. Command: Get Models
    context.subscriptions.push(vscode.commands.registerCommand('localgravity.getModels', async () => {
        const config = vscode.workspace.getConfiguration('localgravity');
        const ollamaBaseUrl = config.get<string>('ollamaBaseUrl', 'http://localhost:11434');

        // Use a temporary client just to fetch models
        const tempClient = new OllamaClient(ollamaBaseUrl, 'qwen3:4b', outputChannel);
        const models = await tempClient.listModels();
        sidebarProvider.updateModels(models);
    }));

    // 4. Command: Export Logs
    context.subscriptions.push(vscode.commands.registerCommand('localgravity.exportLogs', async (logContent: string) => {
        if (!logContent) {
            vscode.window.showWarningMessage('No logs to export.');
            return;
        }

        const uri = await vscode.window.showSaveDialog({
            filters: { 'Text Files': ['txt', 'log', 'md'] },
            defaultUri: vscode.Uri.file('agent_session.log')
        });

        if (uri) {
            // Use simple fs write since we are in extension context
            await vscode.workspace.fs.writeFile(uri, new TextEncoder().encode(logContent));
            vscode.window.showInformationMessage(`Logs exported to ${uri.fsPath}`);
        }
    }));

    // 5. Command: Test Capabilities
    context.subscriptions.push(vscode.commands.registerCommand('localgravity.testCapabilities', async (model?: string) => {
        const config = vscode.workspace.getConfiguration('localgravity');
        const ollamaBaseUrl = config.get<string>('ollamaBaseUrl', 'http://localhost:11434');
        const targetModel = model || config.get<string>('ollamaModel', 'qwen3:4b');

        outputChannel.show(true);
        outputChannel.appendLine(`\n=== Starting Capability Test for ${targetModel} ===`);
        sidebarProvider.updateStatus("Testing...", [`Testing Capabilities for ${targetModel}...`]);

        const { CapabilityTester } = await import('./agent/capabilityTester');
        const { CapabilityStore } = await import('./agent/capabilityStore');

        // Load store
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (!workspaceFolders) {
            vscode.window.showErrorMessage("No workspace open.");
            return;
        }
        const rootPath = workspaceFolders[0].uri.fsPath;
        const store = new CapabilityStore(rootPath);

        const checkLLM = new OllamaClient(ollamaBaseUrl, targetModel, outputChannel);
        const tester = new CapabilityTester(checkLLM);

        const results = await tester.runAllTests((result) => {
            // Update UI
            sidebarProvider.updateTestStatus(result);

            // Log to channel
            const icon = result.passed ? "✅" : "❌";
            outputChannel.appendLine(`${icon} ${result.name}: ${result.details}`);
        });

        // Save results
        await store.saveResults(targetModel, results);

        sidebarProvider.updateStatus("Idle", [`Capability Test Complete for ${targetModel}`]);
        outputChannel.appendLine(`=== Test Complete ===`);
    }));

    // 6. Command: Get Test Status
    context.subscriptions.push(vscode.commands.registerCommand('localgravity.getTestStatus', async (model: string) => {
        if (!model) return;

        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (!workspaceFolders) return;
        const rootPath = workspaceFolders[0].uri.fsPath;

        const { CapabilityStore } = await import('./agent/capabilityStore');
        const store = new CapabilityStore(rootPath);

        const data = await store.getResults(model);
        if (data) {
            // Send each result to UI to populate the list
            data.results.forEach(r => sidebarProvider.updateTestStatus(r));
            const dateStr = new Date(data.lastTested).toLocaleString();
            sidebarProvider.updateStatus("Idle", [`Loaded cached test results for ${model}`, `Last Tested: ${dateStr}`]);
        }
    }));

    let disposable = vscode.commands.registerCommand('localgravity.startAgent', async (taskArg?: string, modelArg?: string) => {
        // Use argument if provided (from Sidebar), otherwise prompt
        let userTask = taskArg;
        if (!userTask) {
            userTask = await vscode.window.showInputBox({
                placeHolder: 'What would you like the agent to do?',
                prompt: 'Enter a high-level coding task'
            });
        }

        if (userTask) {
            vscode.window.showInformationMessage(`LocalGravity: Planning task...`);

            // Get Workspace Root
            const workspaceFolders = vscode.workspace.workspaceFolders;
            if (!workspaceFolders) {
                vscode.window.showErrorMessage("No workspace open.");
                sidebarProvider.updateStatus("Error", ["No workspace open. Open a folder first."]);
                return;
            }
            const rootPath = workspaceFolders[0].uri.fsPath;

            // Read Configuration
            const config = vscode.workspace.getConfiguration('localgravity');
            const ollamaBaseUrl = config.get<string>('ollamaBaseUrl', 'http://localhost:11434');
            // Prefer model passed from UI, fallback to config/default
            const ollamaModel = modelArg || config.get<string>('ollamaModel', 'qwen3:4b');

            const startTime = new Date();
            const startLog = `[${startTime.toLocaleTimeString()}] STARTED Task: "${userTask}" | Model: ${ollamaModel}`;

            sidebarProvider.updateStatus("Initializing...", [startLog]);

            // Initialize Core with Output Channel
            const llm = new OllamaClient(ollamaBaseUrl, ollamaModel, outputChannel);
            const planner = new AgentPlanner(llm);
            const fsTool = new FileTool(rootPath);

            outputChannel.show(true); // Bring logs to front
            outputChannel.appendLine(`\n=== ${startLog} ===`);

            try {
                // 1. Plan
                const plan = await planner.createPlan(userTask, (log) => {
                    const time = new Date().toLocaleTimeString();
                    sidebarProvider.updateStatus("Planning...", [
                        `[${time}] ${log}`
                    ]);
                    outputChannel.appendLine(`[Planning] ${log}`);
                });
                sidebarProvider.updateStatus("Reviewing Plan", [`[${new Date().toLocaleTimeString()}] Plan Created: ${plan.intent}`, "Saving artifacts..."]);

                // 2. Artifacts
                const planMd = ArtifactGenerator.generateImplementationPlan(plan);

                // 3. Save to Workspace
                const artifactsDir = `${rootPath}/.localgravity`;

                // Note: In real app, make sure dir exists. For now assuming simple write.
                await fsTool.writeFile(`${artifactsDir}/task.json`, JSON.stringify(plan, null, 2));
                await fsTool.writeFile(`${artifactsDir}/implementation_plan.md`, planMd);

                sidebarProvider.updateStatus("Idle", ["Plan saved to .localgravity/implementation_plan.md", "Ready for approval."]);

                // Show the plan
                const doc = await vscode.workspace.openTextDocument(`${artifactsDir}/implementation_plan.md`);
                await vscode.window.showTextDocument(doc);

                // 4. Execute (if enabled)
                const autoExecute = config.get<boolean>('autoExecute', false);

                if (autoExecute) {
                    sidebarProvider.updateStatus("Executing Plan...", [`[${new Date().toLocaleTimeString()}] Auto-execution enabled`, "Starting task execution..."]);

                    const { AgentExecutor } = await import('./agent/executor');
                    const executor = new AgentExecutor(llm, fsTool, rootPath, outputChannel);

                    await executor.executePlan(plan, (status, logs) => {
                        // Forward timestamped logs
                        const stampedLogs = logs.map(l => `[${new Date().toLocaleTimeString()}] ${l}`);
                        sidebarProvider.updateStatus(status, stampedLogs);
                    });

                    // Save updated plan with completed tasks
                    await fsTool.writeFile(`${artifactsDir}/task.json`, JSON.stringify(plan, null, 2));

                    const endTime = new Date();
                    const durationMs = endTime.getTime() - startTime.getTime();
                    const durationSec = (durationMs / 1000).toFixed(1);
                    const completeLog = `[${endTime.toLocaleTimeString()}] COMPLETED in ${durationSec}s`;

                    sidebarProvider.updateStatus("Complete", ["Execution finished!", completeLog, "Check .localgravity/execution_log.md for details"]);
                    outputChannel.appendLine(`=== ${completeLog} ===`);
                } else {
                    const endTime = new Date();
                    const durationMs = endTime.getTime() - startTime.getTime();
                    const durationSec = (durationMs / 1000).toFixed(1);
                    sidebarProvider.updateStatus("Idle", [`[${endTime.toLocaleTimeString()}] Planning Finished in ${durationSec}s`, "Plan saved to .localgravity/implementation_plan.md", "Enable 'Auto Execute' in settings to run automatically"]);
                }
            } catch (e: any) {
                sidebarProvider.updateStatus("Error", [`Failed: ${e.message}`]);
            }
        }
    });

    context.subscriptions.push(disposable);
}

export function deactivate() { }
