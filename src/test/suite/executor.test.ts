
import * as assert from 'assert';
import { AgentExecutor } from '../../agent/executor';
import { OllamaClient } from '../../llm/ollamaClient';
import { FileTool } from '../../tools/fileSystem';
import { Plan } from '../../agent/planner';
import * as sinon from 'sinon';

suite('AgentExecutor Test Suite', () => {
    let executor: AgentExecutor;
    let mockLlm: sinon.SinonStubbedInstance<OllamaClient>;
    let mockFs: sinon.SinonStubbedInstance<FileTool>;
    let workspaceRoot = '/test/root';

    setup(() => {
        // Create mocks using sinon
        mockLlm = sinon.createStubInstance(OllamaClient);
        mockFs = sinon.createStubInstance(FileTool);

        executor = new AgentExecutor(mockLlm as any, mockFs as any, workspaceRoot);
    });

    test('executePlan should create a file for create_file task', async () => {
        const plan: Plan = {
            intent: 'Create test file',
            tasks: [
                {
                    id: 1,
                    description: 'Create hello.txt',
                    completed: false,
                    type: 'create_file',
                    targetFile: 'hello.txt'
                }
            ]
        };

        // Mock LLM code generation
        mockLlm.generateCompletion.resolves('Hello World');

        await executor.executePlan(plan, (status, logs) => {
            // console.log(status);
        });

        // Verify generateCompletion called
        assert.ok(mockLlm.generateCompletion.calledOnce, 'LLM should be called to generate content');

        // Verify fsTool.writeFile called
        assert.ok(mockFs.writeFile.calledOnce, 'writeFile should be called');
        const args = mockFs.writeFile.firstCall.args;
        assert.strictEqual(args[0], 'hello.txt');
        assert.strictEqual(args[1], 'Hello World');
    });
});
