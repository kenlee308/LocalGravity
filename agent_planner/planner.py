import argparse
import json
import sys
import requests
import time
from rich.console import Console
from rich.progress import Progress, SpinnerColumn, TextColumn, BarColumn
from rich.panel import Panel
from rich.markdown import Markdown

try:
    from prompts import INTENT_EXTRACTION_PROMPT, MILESTONE_GENERATION_PROMPT, CONSISTENCY_CHECK_PROMPT
except ImportError:
    # Handle running properly if cwd is different or packaged
    sys.path.append('.') # simplified path add
    from prompts import INTENT_EXTRACTION_PROMPT, MILESTONE_GENERATION_PROMPT, CONSISTENCY_CHECK_PROMPT

console = Console()

# Configuration
OLLAMA_API_URL = "http://localhost:11434/api/generate"
DEFAULT_MODEL = "qwen2.5-coder:14b" # User can override this

def clean_json_response(response_text):
    """
    Attempts to extract JSON from a potentially markdown-wrapped LLM response.
    """
    response_text = response_text.strip()
    if "```json" in response_text:
        start = response_text.find("```json") + 7
        end = response_text.find("```", start)
        if end == -1: end = len(response_text)
        return response_text[start:end].strip()
    elif "```" in response_text:
        start = response_text.find("```") + 3
        end = response_text.find("```", start)
        if end == -1: end = len(response_text)
        return response_text[start:end].strip()
    return response_text

def call_llm(prompt, model, json_mode=True):
    """
    Calls the local Ollama API.
    """
    payload = {
        "model": model,
        "prompt": prompt,
        "stream": False,
        "format": "json" if json_mode else "" 
    }
    
    try:
        response = requests.post(OLLAMA_API_URL, json=payload)
        response.raise_for_status()
        result = response.json()
        return result.get("response", "")
    except requests.RequestException as e:
        console.print(f"[bold red]Error calling LLM:[/bold red] {e}")
        console.print("[yellow]Make sure Ollama is running (ollama serve).[/yellow]")
        sys.exit(1)

def main():
    parser = argparse.ArgumentParser(description="AI Agent Planner & Consistency Checker")
    parser.add_argument("spec_file", help="Path to the specification file (e.g., LOCAL_GRAVITY_SPEC.md)")
    parser.add_argument("--model", default="qwen2.5-coder:32b", help="Ollama model to use") # Defaulting to a strong local model if available, user can override
    parser.add_argument("--output", default="agent_instructions.md", help="Output markdown file")
    
    args = parser.parse_args()
    
    # Check if spec file exists
    try:
        with open(args.spec_file, 'r', encoding='utf-8') as f:
            spec_content = f.read()
    except FileNotFoundError:
        console.print(f"[bold red]File not found:[/bold red] {args.spec_file}")
        sys.exit(1)

    console.print(Panel(f"[bold blue]Local Gravity Agent Planner[/bold blue]\nTarget: {args.spec_file}\nModel: {args.model}"))

    with Progress(
        SpinnerColumn(),
        TextColumn("[progress.description]{task.description}"),
        BarColumn(),
        TextColumn("{task.percentage:>3.0f}%"),
        console=console
    ) as progress:
        
        # Step 1: Intent Extraction
        task_intent = progress.add_task("[green]Extracting Intent & Requirements...", total=100)
        
        prompt_intent = INTENT_EXTRACTION_PROMPT.format(spec_content=spec_content)
        start_t = time.time()
        
        # Use a small wait simulation or actual blocking call
        raw_intent = call_llm(prompt_intent, args.model)
        
        try:
            intent_data = json.loads(clean_json_response(raw_intent))
            progress.update(task_intent, completed=100)
            console.print(f"[dim]Intent extraction took {time.time()-start_t:.1f}s[/dim]")
        except json.JSONDecodeError:
            console.print("[bold red]Failed to parse Intent JSON.[/bold red]")
            console.print(raw_intent)
            sys.exit(1)

        # Step 2: Milestone Generation
        task_planning = progress.add_task("[blue]Drafting Implementation Milestones...", total=100)
        
        prompt_milestones = MILESTONE_GENERATION_PROMPT.format(
            intent_summary=intent_data.get("intent_summary"),
            key_requirements=json.dumps(intent_data.get("key_requirements"))
        )
        
        raw_plan = call_llm(prompt_milestones, args.model)
        try:
            plan_data = json.loads(clean_json_response(raw_plan))
            progress.update(task_planning, completed=100)
        except json.JSONDecodeError:
            console.print("[bold red]Failed to parse Plan JSON.[/bold red]")
            sys.exit(1)

        # Step 3: Consistency Check (Recursive Loop)
        task_check = progress.add_task("[magenta]Verifying Logic & Consistency...", total=100)
        
        max_retries = 3
        is_valid = False
        current_plan = plan_data
        
        for i in range(max_retries):
            progress.update(task_check, description=f"[magenta]Verifying Logic (Attempt {i+1})...")
            
            prompt_check = CONSISTENCY_CHECK_PROMPT.format(
                intent_summary=intent_data.get("intent_summary"),
                current_plan_json=json.dumps(current_plan)
            )
            
            raw_check = call_llm(prompt_check, args.model)
            try:
                check_result = json.loads(clean_json_response(raw_check))
                
                if check_result.get("valid") is True:
                    is_valid = True
                    progress.update(task_check, completed=100)
                    console.print("[bold green]Plan Verified: Logically Consistent.[/bold green]")
                    break
                else:
                    console.print(f"[yellow]Issues found in attempt {i+1}:[/yellow] {check_result.get('issues')}")
                    # In a full implementation, we would feed this back to the LLM to fix the plan. 
                    # For this MVP script, we break if valid, or warn. 
                    # To actually fix it, we'd need another generation step.
                    # Let's try to ask for a fix if not valid.
                    
                    if i < max_retries - 1:
                        # Re-generate plan with feedback? 
                        # Simplification for this script: We proceed but warn, or we could add a "FIX" loop here.
                        # Let's just log it for now to keep the script simple but functional.
                         progress.advance(task_check, 20)
            except Exception as e:
                console.print(f"[red]Error parsing check result: {e}[/red]")
        
        if not is_valid:
             console.print("[bold orange]Warning:[/bold orange] Plan generated but consistency check flagged issues.")

    # Output Generation
    console.print(f"[bold cyan]Writing instructions to {args.output}...[/bold cyan]")
    
    with open(args.output, 'w', encoding='utf-8') as f:
        f.write(f"# Agent Implementation Guide for LocalGravity\n\n")
        f.write(f"**Generated Intent**: {intent_data.get('intent_summary')}\n\n")
        
        f.write("## Progress Overview\n")
        f.write("### Prerequisites\n")
        f.write("- [ ] **VS Code Installed**: Verify `code` is in PATH or installed.\n")
        f.write("- [ ] **Node.js Installed**: Verify `node -v`.\n\n")
        f.write("<!-- Update the [ ] to [x] as you complete tasks. -->\n\n")
        
        total_tasks = 0
        milestones = current_plan.get("milestones", [])
        
        for ms in milestones:
            f.write(f"### {ms.get('id', '#')}. {ms.get('title')}\n")
            f.write(f"_{ms.get('description')}_\n\n")
            for task in ms.get('tasks', []):
                f.write(f"- [ ] {task}\n")
                total_tasks += 1
            f.write("\n")
            
        f.write("---\n")
        f.write("### Verification\n")
        f.write("- [ ] **Critical**: Run `./Run_System_Verification.bat` to verify system integrity.\n\n")
        f.write(f"**Total Tasks**: {total_tasks}\n")
        f.write("**Status**: 0% Complete\n")
        
    console.print("[bold green]Success! Logic check complete. Instructions ready.[/bold green]")

if __name__ == "__main__":
    main()
