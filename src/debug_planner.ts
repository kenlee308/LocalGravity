import * as readline from 'readline';
import { OllamaClient } from './llm/ollamaClient';
import { AgentPlanner } from './agent/planner';

async function askQuestion(query: string): Promise<string> {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });
    return new Promise(resolve => rl.question(query, ans => {
        rl.close();
        resolve(ans);
    }));
}

async function main() {
    let task = process.argv[2];

    console.log(`\n🤖 LocalGravity Debugger`);

    if (!task) {
        task = await askQuestion("Enter a task for the agent: ");
    } else {
        console.log(`Target Task: "${task}"`);
    }

    if (!task) return;

    console.log(`Connecting to Ollama...`);

    const llm = new OllamaClient();
    const planner = new AgentPlanner(llm);

    const startTime = Date.now();
    try {
        console.log("Planning...");
        const plan = await planner.createPlan(task);
        const duration = ((Date.now() - startTime) / 1000).toFixed(1);

        console.log(`\n✅ Plan Generated in ${duration}s:`);
        console.log("---------------------------------------------------");
        console.log(`Intent: ${plan.intent}`);
        console.log("Tasks:");
        plan.tasks.forEach(t => {
            console.log(` [${t.completed ? 'x' : ' '}] ${t.id}. ${t.description}`);
        });
        console.log("---------------------------------------------------");

    } catch (error: any) {
        console.error("\n❌ Error:", error.message);
        if (error.message.includes("Connection refused")) {
            console.log("Tip: Run 'ollama serve' in a separate terminal.");
        }
    }
}

main();
