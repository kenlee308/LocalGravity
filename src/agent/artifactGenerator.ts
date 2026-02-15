import { Plan } from "./planner";

export class ArtifactGenerator {

    static generateImplementationPlan(plan: Plan): string {
        let md = `# Implementation Plan\n\n`;
        md += `**Goal**: ${plan.intent}\n\n`;
        md += `## Proposed Changes\n`;
        md += `### Prerequisites\n`;
        md += `- [ ] **Critical**: Ensure VS Code is installed and accessible.\n\n`;

        // Group tasks or just list them
        // For simplicity in this phase, we map tasks to a checklist

        md += `### Task List\n`;
        plan.tasks.forEach(task => {
            md += `- [${task.completed ? 'x' : ' '}] **Step ${task.id}**: ${task.description}\n`;
        });

        md += `\n## Verification Plan\n`;
        md += `- [ ] Run automated tests\n`;
        md += `- [ ] **Critical**: Run \`./Run_System_Verification.bat\` to verify system integrity.\n`;
        md += `- [ ] Manual verification\n`;

        return md;
    }

    static generateWalkthrough(plan: Plan): string {
        let md = `# Walkthrough\n\n`;
        md += `I have completed the task: ${plan.intent}\n\n`;
        md += `## Changes\n`;
        plan.tasks.forEach(task => {
            if (task.completed) {
                md += `- Completed: ${task.description}\n`;
            }
        });
        return md;
    }
}
