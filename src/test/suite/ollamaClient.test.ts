import * as assert from 'assert';
import { OllamaClient } from '../../llm/ollamaClient';
import axios from 'axios';
import * as sinon from 'sinon';

suite('OllamaClient Test Suite', () => {
    let client: OllamaClient;
    let axiosStub: sinon.SinonStub;

    setup(() => {
        client = new OllamaClient();
        axiosStub = sinon.stub(axios, 'post');
    });

    teardown(() => {
        axiosStub.restore();
    });

    test('generateJson should parse valid JSON', async () => {
        axiosStub.resolves({
            data: { response: '{"intent": "test", "tasks": []}' }
        });

        const result = await client.generateJson('prompt');
        assert.deepStrictEqual(result, { intent: 'test', tasks: [] });
    });

    test('generateJson should handle markdown code blocks', async () => {
        axiosStub.resolves({
            data: {
                response: 'Here is the plan:\n```json\n{"intent": "markdown", "tasks": []}\n```'
            }
        });

        const result = await client.generateJson('prompt');
        assert.deepStrictEqual(result, { intent: 'markdown', tasks: [] });
    });

    test('generateJson should handle extra text', async () => {
        axiosStub.resolves({
            data: {
                response: 'Sure!\n{"intent": "extra", "tasks": []}\nHope that helps.'
            }
        });

        const result = await client.generateJson('prompt');
        assert.deepStrictEqual(result, { intent: 'extra', tasks: [] });
    });

    test('generateJson should retry on empty response', async () => {
        // First attempt empty, second attempt valid
        axiosStub.onCall(0).resolves({ data: { response: '' } });
        axiosStub.onCall(1).resolves({ data: { response: '{"intent": "retry", "tasks": []}' } });

        const result = await client.generateJson('prompt');
        assert.deepStrictEqual(result, { intent: 'retry', tasks: [] });
        assert.strictEqual(axiosStub.callCount, 2);
    });

    test('generateJson should fail gracefully after retries', async () => {
        axiosStub.resolves({ data: { response: '' } });

        try {
            await client.generateJson('prompt', undefined, 2);
            assert.fail('Should have thrown error');
        } catch (e: any) {
            assert.ok(e.message.includes('LLM JSON generation failed'));
        }
    });
});
