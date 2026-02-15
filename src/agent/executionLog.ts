import * as fs from 'fs';
import * as path from 'path';

export interface ExecutionLogEntry {
    timestamp: string;
    taskId: number;
    action: string;
    details: string;
    success: boolean;
    error?: string;
}

export class ExecutionLogger {
    private logPath: string;
    private entries: ExecutionLogEntry[] = [];

    constructor(workspaceRoot: string) {
        this.logPath = path.join(workspaceRoot, '.localgravity', 'execution_log.md');
    }

    log(entry: Omit<ExecutionLogEntry, 'timestamp'>): void {
        const fullEntry: ExecutionLogEntry = {
            ...entry,
            timestamp: new Date().toISOString()
        };
        this.entries.push(fullEntry);
    }

    async save(): Promise<void> {
        const logDir = path.dirname(this.logPath);
        if (!fs.existsSync(logDir)) {
            fs.mkdirSync(logDir, { recursive: true });
        }

        let markdown = '# Execution Log\n\n';
        markdown += `Generated: ${new Date().toISOString()}\n\n`;

        for (const entry of this.entries) {
            const status = entry.success ? '✅ SUCCESS' : '❌ FAILED';
            markdown += `## ${status} - Task ${entry.taskId}\n`;
            markdown += `**Time**: ${entry.timestamp}\n`;
            markdown += `**Action**: ${entry.action}\n`;
            markdown += `**Details**: ${entry.details}\n`;
            if (entry.error) {
                markdown += `**Error**: ${entry.error}\n`;
            }
            markdown += '\n---\n\n';
        }

        fs.writeFileSync(this.logPath, markdown, 'utf-8');
    }

    getEntries(): ExecutionLogEntry[] {
        return this.entries;
    }
}
