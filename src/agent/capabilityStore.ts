
import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { TestResult } from './capabilityTester';

export interface ModelCapabilityData {
    lastTested: string; // ISO date string
    results: TestResult[];
}

export interface CapabilityStoreData {
    [modelName: string]: ModelCapabilityData;
}

export class CapabilityStore {
    private storagePath: string;

    constructor(rootPath: string) {
        this.storagePath = path.join(rootPath, '.localgravity', 'model_capabilities.json');
    }

    public async load(): Promise<CapabilityStoreData> {
        try {
            if (fs.existsSync(this.storagePath)) {
                const content = await fs.promises.readFile(this.storagePath, 'utf8');
                return JSON.parse(content);
            }
        } catch (e) {
            console.error("Failed to load capability store:", e);
        }
        return {};
    }

    public async save(data: CapabilityStoreData): Promise<void> {
        try {
            const dir = path.dirname(this.storagePath);
            if (!fs.existsSync(dir)) {
                await fs.promises.mkdir(dir, { recursive: true });
            }
            await fs.promises.writeFile(this.storagePath, JSON.stringify(data, null, 2));
        } catch (e) {
            console.error("Failed to save capability store:", e);
        }
    }

    public async getResults(model: string): Promise<ModelCapabilityData | null> {
        const data = await this.load();
        return data[model] || null;
    }

    public async saveResults(model: string, results: TestResult[]): Promise<void> {
        const data = await this.load();
        data[model] = {
            lastTested: new Date().toISOString(),
            results: results
        };
        await this.save(data);
    }
}
