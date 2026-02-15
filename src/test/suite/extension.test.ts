import * as assert from 'assert';
import * as vscode from 'vscode';
// import *_ as myExtension from '../../extension';

suite('LocalGravity Extension Test Suite', () => {
    vscode.window.showInformationMessage('Start all tests.');

    test('Extension should be present', () => {
        assert.ok(vscode.extensions.getExtension('local.gravity'));
    });

    test('Start Agent command should be registered', async () => {
        const commands = await vscode.commands.getCommands(true);
        const commandExists = commands.includes('localgravity.startAgent');
        assert.strictEqual(commandExists, true, 'localgravity.startAgent command not found');
    });

    test('OllamaClient should be instantiable', async () => {
        // We can dynamically import the class to test it
        const { OllamaClient } = await import('../../llm/ollamaClient');
        const client = new OllamaClient();
        assert.ok(client, 'OllamaClient failed to initialize');
    });
});
