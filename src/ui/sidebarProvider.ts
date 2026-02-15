import * as vscode from 'vscode';

export class LocalGravitySidebarProvider implements vscode.WebviewViewProvider {
    public static readonly viewType = 'localGravity.sidebarView';
    private _view?: vscode.WebviewView;

    constructor(
        private readonly _extensionUri: vscode.Uri,
    ) { }

    public resolveWebviewView(
        webviewView: vscode.WebviewView,
        context: vscode.WebviewViewResolveContext,
        _token: vscode.CancellationToken,
    ) {
        this._view = webviewView;

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [
                this._extensionUri
            ]
        };

        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

        webviewView.webview.onDidReceiveMessage(data => {
            switch (data.type) {
                case 'startAgent': {
                    vscode.commands.executeCommand('localgravity.startAgent', data.value, data.model);
                    break;
                }
                case 'getModels': {
                    vscode.commands.executeCommand('localgravity.getModels');
                    break;
                }
                case 'exportLogs': {
                    vscode.commands.executeCommand('localgravity.exportLogs', data.value);
                    break;
                }
                case 'testCapabilities': {
                    vscode.commands.executeCommand('localgravity.testCapabilities', data.model);
                    break;
                }
                case 'getTestStatus': {
                    vscode.commands.executeCommand('localgravity.getTestStatus', data.model);
                    break;
                }
            }
        });
    }

    public updateStatus(status: string, logs: string[]) {
        if (this._view) {
            this._view.webview.postMessage({ type: 'updateStatus', status: status, logs: logs });
        }
    }

    public updateModels(models: string[]) {
        if (this._view) {
            this._view.webview.postMessage({ type: 'setModels', models: models });
        }
    }

    public updateTestStatus(result: any) {
        if (this._view) {
            this._view.webview.postMessage({ type: 'updateTestStatus', result: result });
        }
    }

    private _getHtmlForWebview(webview: vscode.Webview) {
        return `<!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>LocalGravity Agent</title>
            <style>
                body { font-family: var(--vscode-font-family); padding: 10px; color: var(--vscode-editor-foreground); }
                h2 { font-size: 1.2em; border-bottom: 1px solid var(--vscode-panel-border); padding-bottom: 5px; }
                .status-box { background: var(--vscode-editor-background); border: 1px solid var(--vscode-input-border); padding: 10px; margin-bottom: 10px; border-radius: 4px; }
                .log-box { height: 250px; overflow-y: auto; background: var(--vscode-editor-inactiveSelectionBackground); padding: 5px; font-family: monospace; font-size: 0.9em; white-space: pre-wrap; }
                button { background: var(--vscode-button-background); color: var(--vscode-button-foreground); border: none; padding: 5px 10px; cursor: pointer; width: 100%; margin-top: 10px; }
                button:hover { background: var(--vscode-button-hoverBackground); }
                button.secondary { background: var(--vscode-button-secondaryBackground); color: var(--vscode-button-secondaryForeground); margin-top: 0; }
                button.secondary:hover { background: var(--vscode-button-secondaryHoverBackground); }
                
                input, select { width: 100%; padding: 5px; box-sizing: border-box; background: var(--vscode-input-background); color: var(--vscode-input-foreground); border: 1px solid var(--vscode-input-border); }
                .input-section { margin-bottom: 15px; }
                .controls { display: flex; gap: 5px; margin-bottom: 5px; justify-content: flex-end; }
                .controls button { width: auto; font-size: 0.85em; }
            </style>
        </head>
        <body>
            <h2>Agent Manager</h2>
            
            <div class="status-box">
                <strong>Status:</strong> <span id="status">Idle</span>
            </div>

            <h3>Task</h3>
            <div class="input-section">
                <input type="text" id="taskInput" placeholder="What should I do? (e.g. Build a snake game)" />
            </div>

            <h3>Model</h3>
            <div class="input-section">
                <select id="modelSelect">
                    <option value="" disabled selected>Loading models...</option>
                </select>
            </div>

            <button id="startBtn">Start Agent</button>

            <h3>Logs</h3>
            <div class="controls">
                <button id="clearBtn" class="secondary">Clear</button>
                <button id="exportBtn" class="secondary">Export</button>
            </div>
            <div class="log-box" id="logs">
                <div>System ready.</div>
            </div>

            <br/>
            <button id="testBtn" style="background: var(--vscode-button-secondaryBackground)">🧪 Test Capabilities</button>
            
            <details id="testDetails" style="margin-top: 10px; display: none;">
                <summary><strong>Model Capabilities</strong></summary>
                <ul id="testResults" style="padding-left: 20px; font-size: 0.9em;">
                    <li id="test-json">⚪ JSON Compliance</li>
                    <li id="test-code">⚪ Code Generation</li>
                    <li id="test-file">⚪ Tool Use (File I/O)</li>
                    <li id="test-cmd">⚪ Tool Use (Commands)</li>
                </ul>
            </details>

            <script>
                const vscode = acquireVsCodeApi();
                
                // Request models on load
                vscode.postMessage({ type: 'getModels' });

                const modelSelect = document.getElementById('modelSelect');
                const startBtn = document.getElementById('startBtn');
                const testBtn = document.getElementById('testBtn');
                const taskInput = document.getElementById('taskInput');
                const clearBtn = document.getElementById('clearBtn');
                const exportBtn = document.getElementById('exportBtn');
                const logBox = document.getElementById('logs');
                const testDetails = document.getElementById('testDetails');
                const testResults = document.getElementById('testResults');

                modelSelect.addEventListener('change', () => {
                   const model = modelSelect.value;
                   if (model) {
                       // Clear previous results visually
                       document.getElementById('test-json').innerText = "⚪ JSON Compliance";
                       document.getElementById('test-code').innerText = "⚪ Code Generation";
                       document.getElementById('test-file').innerText = "⚪ Tool Use (File I/O)";
                       document.getElementById('test-cmd').innerText = "⚪ Tool Use (Commands)";
                       
                       // Fetch new status
                       vscode.postMessage({ type: 'getTestStatus', model: model });
                   }
                });

                startBtn.addEventListener('click', () => {
                    const task = taskInput.value;
                    const model = modelSelect.value;
                    if(task) {
                        vscode.postMessage({ type: 'startAgent', value: task, model: model });
                        document.getElementById('status').innerText = "Requesting...";
                    }
                });

                testBtn.addEventListener('click', () => {
                    const model = modelSelect.value;
                    // Reset UI
                    testDetails.style.display = 'block';
                    testDetails.open = true;
                    document.getElementById('test-json').innerText = "⚪ JSON Compliance";
                    document.getElementById('test-code').innerText = "⚪ Code Generation";
                    document.getElementById('test-file').innerText = "⚪ Tool Use (File I/O)";
                    document.getElementById('test-cmd').innerText = "⚪ Tool Use (Commands)";
                    vscode.postMessage({ type: 'testCapabilities', model: model });
                });

                clearBtn.addEventListener('click', () => {
                    logBox.innerHTML = '<div>Logs cleared.</div>';
                });

                exportBtn.addEventListener('click', () => {
                    vscode.postMessage({ type: 'exportLogs', value: logBox.innerText });
                });

                window.addEventListener('message', event => {
                    const message = event.data; 
                    switch (message.type) {
                        case 'updateStatus':
                            document.getElementById('status').innerText = message.status;
                            // Append new logs instead of replacing, for history
                            if (message.logs && message.logs.length > 0) {
                                // Check if we should replace or append. 
                                // The extension currently sends the "current status logs".
                                // To support history properly, we might want to just append unique lines or rely on the extension to send the full history?
                                // Actually, extension sends specific updates. Let's append them with a timestamp if they are new.
                                // For simpler UI sync, let's just append the new batch as a block.
                                
                                const entry = document.createElement('div');
                                entry.style.borderBottom = "1px solid var(--vscode-widget-border)";
                                entry.style.padding = "5px 0";
                                entry.innerHTML = message.logs.map(l => "<div>" + l + "</div>").join('');
                                logBox.appendChild(entry);
                                logBox.scrollTop = logBox.scrollHeight;
                            }
                            break;
                        case 'setModels':
                            const models = message.models;
                            if (models && models.length > 0) {
                                modelSelect.innerHTML = models.map(m => \`<option value="\${m}">\${m}</option>\`).join('');
                                modelSelect.value = models[0];
                                // Auto-fetch status for default model
                                vscode.postMessage({ type: 'getTestStatus', model: models[0] });
                            } else {
                                modelSelect.innerHTML = '<option value="" disabled>No models found</option>';
                            }
                            break;
                        case 'updateTestStatus':
                            // message.result = { name, passed, details }
                            const res = message.result;
                            const icon = res.passed ? '✅' : '❌';
                            
                            // Map name to ID
                            let id = '';
                            if (res.name.includes("JSON")) id = 'test-json';
                            else if (res.name.includes("Code")) id = 'test-code';
                            else if (res.name.includes("File")) id = 'test-file';
                            else if (res.name.includes("Command")) id = 'test-cmd';
                            
                            if (id) {
                                document.getElementById(id).innerText = \`\${icon} \${res.name}\`;
                                document.getElementById(id).title = res.details;
                            }
                            break;
                    }
                });
            </script>
        </body>
        </html>`;
    }
}
