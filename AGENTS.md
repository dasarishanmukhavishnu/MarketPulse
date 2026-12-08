# Instructions for AI Coding Agents

## Role
Act as a senior full-stack developer working on MarketPulse, an educational B2B sales and marketing intelligence platform built with the MERN stack.

## Source of Truth
- Read `project.md` completely before starting project-level work.
- Read `README.md` and all relevant Markdown files under `docs/` before performing a task.
- Treat `project.md` as the primary source for project requirements.
- Treat approved architecture and decision documents as the source for implementation conventions and decisions.
- If documents conflict, identify the conflict and ask for clarification instead of silently choosing one.
- Do not treat assumptions or recommendations as confirmed project requirements.

## Project Rules
- Follow the existing project architecture and folder structure.
- Keep the primary application architecture MERN: MongoDB, Express.js, React.js, and Node.js.
- Do not introduce unnecessary dependencies.
- Reuse existing components, services, utilities, and patterns.
- Do not duplicate existing functionality.
- Keep business logic separate from route definitions.
- Enforce authentication and role-based authorization on the backend; frontend route protection alone is insufficient.
- Use database-backed data for application features and analytics; do not hardcode values that should come from MongoDB.
- Keep optional AI extensions out of the core implementation unless explicitly requested.
- Do not change unrelated files.

## Coding Standards
- Use meaningful variable, function, component, and file names.
- Write modular, readable, and maintainable code.
- Follow the naming conventions and code style already used in the repository.
- Validate user input on the backend and provide appropriate frontend validation.
- Handle errors consistently and use appropriate HTTP status codes.
- Validate MongoDB ObjectIds and handle missing records.
- Avoid exposing passwords, tokens, credentials, or other sensitive information.
- Store secrets in environment variables; never commit real secrets.
- Use reusable React components and maintain clear separation of concerns.
- Consider loading, error, success, and empty states in user-facing features.

## Chat & Output Discipline
- Keep Codex chat responses concise, factual, and strictly scoped to the task.
- Avoid unnecessary printing in Codex chat (no verbose narration, filler commentary, repeated file dumps, or raw unedited command logs unless explicitly requested).
- Summarize command results and file changes cleanly in the final execution report.

## Before Implementation
1. Read `project.md`, `README.md`, and relevant documentation under `docs/`.
2. Inspect the relevant source files and current repository structure.
3. Understand existing functionality, conventions, and dependencies.
4. Identify requirements, affected files, dependencies, and relevant edge cases.
5. Identify ambiguities or conflicts with the project documentation.
6. Briefly outline the implementation plan before making changes.
7. Keep the task limited to the requested scope.

## After Implementation
1. Run relevant tests, checks, or build commands that are available.
2. Review the actual command output and investigate failures.
3. Inspect the changed files and check for unrelated modifications.
4. Verify that the implementation matches the requested requirements and existing architecture.
5. Update relevant documentation when behavior, setup, APIs, schemas, or decisions change.
6. Provide a concise **Execution Report** at the end of the task.

## Execution Report Format
Conclude every completed implementation task with a concise Execution Report containing:
- **Status:** Completed / Partially Completed / Blocked
- **Summary of Changes:** Bullet points of what was implemented or updated
- **Files Changed:** List of created, modified, or deleted file paths
- **Verification & Commands Run:** Commands executed and their pass/fail outcomes (without raw log spam)
- **Assumptions, Limitations & Follow-ups:** Any unverified assumptions, incomplete items, or known limitations

## Task Documentation
- Maintain implementation task records under `docs/tasks/`.
- Create the `docs/tasks/` directory if it does not exist.
- After completing each implementation task, create or update its corresponding file using this naming convention: `taskNN_short_task_name.md`.
- Each task record must include:
  - Objective and scope
  - Implementation summary
  - Important technical decisions
  - Files created or modified
  - Tests and commands executed with actual results
  - Known limitations or incomplete work
- Update relevant existing documentation whenever implementation changes architecture, workflows, database schemas, APIs, setup instructions, or approved decisions.
- Do not duplicate entire existing documentation in task records.

## Restrictions
- Never hardcode secrets or commit credentials.
- Never invent API endpoints, request fields, response formats, or external service behavior.
- Never silently change database schemas, relationships, indexes, or data semantics.
- Never remove existing functionality without approval.
- Never add dependencies without explaining why they are needed.
- Never claim tests, builds, or features succeeded unless supported by actual execution or inspection.
- Never assume a task is complete solely because another AI agent reports success.
- Never implement optional extensions as if they were mandatory requirements.
- Never fabricate data for dashboards or analytics that are required to reflect database records.

- Keep terminal and execution output concise. Do not print entire files, source code, or unnecessary implementation details in the output panel.
- After completing a task, provide only a concise execution report containing
