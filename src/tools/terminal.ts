import * as vscode from 'vscode';

export class TerminalTool {

    async runCommand(command: string): Promise<void> {
        const terminal = vscode.window.createTerminal('LocalGravity Agent');
        terminal.show();
        terminal.sendText(command);
        // Note: VS Code API doesn't easily return terminal output to extension without complex hacks.
        // For Phase 2, we just run it and let the user see.
    }
}
