# Prompts for LLM interaction

INTENT_EXTRACTION_PROMPT = """
You are an expert software architect.
Read the following project specifiction documentation:

<SPECIFICATION>
{spec_content}
</SPECIFICATION>

Summarize the core "Intent" of this project in a single, concise paragraph. 
Focus on the "Why" and the high-level "What". 
Then, list the key Functional Requirements as bullet points.

Output Format (JSON):
{{
    "intent_summary": "...",
    "key_requirements": ["...", "..."]
}}
"""

MILESTONE_GENERATION_PROMPT = """
Based on the following Project Intent and Requirements, create a structured list of Milestones to build this application.
Each milestone should represent a significant phase of development.
Each milestone must have a list of specific, verifiable tasks.

<INTENT>
{intent_summary}
</INTENT>

<REQUIREMENTS>
{key_requirements}
</REQUIREMENTS>

Output Format (JSON):
{{
    "milestones": [
        {{
            "id": 1,
            "title": "Phase 1: Setup...",
            "description": "...",
            "tasks": ["Task 1", "Task 2"]
        }},
        ...
    ]
}}
"""

CONSISTENCY_CHECK_PROMPT = """
You are a recursive logic checker. 
Review the proposed Project Plan against the original Specification.

<SPECIFICATION_INTENT>
{intent_summary}
</SPECIFICATION_INTENT>

<PROPOSED_PLAN>
{current_plan_json}
</PROPOSED_PLAN>

Check for:
1. **Logical Order**: Do dependencies exist before they are used? (e.g. database setup before data saving).
2. **Completeness**: Are all key requirements covered?
3. **Contradictions**: Does the plan contradict the intent?

If issues are found, return "valid": false and provide specific feedback to fix it.
If the plan is good, return "valid": true.

Output Format (JSON):
{{
    "valid": true/false,
    "issues": ["Issue 1", "Issue 2"],
    "refined_plan_suggestion": "Optional text describing how to fix it..."
}}
"""
