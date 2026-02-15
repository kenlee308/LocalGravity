import * as vscode from 'vscode';
import { TextDecoder, TextEncoder } from 'util';
import * as path from 'path';

export class FileTool {
    private workspaceRoot?: string;

    constructor(workspaceRoot?: string) {
        this.workspaceRoot = workspaceRoot;
    }

    private resolvePath(filePath: string): vscode.Uri {
        if (path.isAbsolute(filePath)) {
            return vscode.Uri.file(filePath);
        }
        if (this.workspaceRoot) {
            return vscode.Uri.file(path.join(this.workspaceRoot, filePath));
        }
        // Fallback: likely will fail or be relative to process cwd, but VS Code API expects absolute usually.
        return vscode.Uri.file(filePath);
    }

    async readFile(filePath: string): Promise<string> {
        try {
            const uri = this.resolvePath(filePath);
            const data = await vscode.workspace.fs.readFile(uri);
            return new TextDecoder().decode(data);
        } catch (error: any) {
            throw new Error(`Failed to read file ${filePath}: ${error.message}`);
        }
    }

    async writeFile(filePath: string, content: string): Promise<void> {
        try {
            const uri = this.resolvePath(filePath);
            const data = new TextEncoder().encode(content);
            await vscode.workspace.fs.writeFile(uri, data);
        } catch (error: any) {
            throw new Error(`Failed to write file ${filePath}: ${error.message}`);
        }
    }

    async listFiles(globPattern: string): Promise<string[]> {
        const files = await vscode.workspace.findFiles(globPattern);
        return files.map(f => f.fsPath);
    }
}
