# Personal Productivity AI Agent

A beginner-friendly tool-calling AI agent built with **Java 21, Spring Boot, Spring AI, and Google Gemini**.

The user chats with the agent in natural language. The LLM can select Java tools to create, list, complete, and delete tasks. The project also exposes ordinary REST endpoints so the task service can be tested without the LLM.

## What this project demonstrates

- LLM integration through Spring AI `ChatClient`
- Tool/function calling with Java methods annotated using `@Tool`
- Agent instructions through a system prompt
- REST API development with Spring Boot
- Service-layer design and in-memory task storage
- Input validation and centralized exception handling
- Unit testing with JUnit 5

> This is a small single-agent, tool-calling demo. It does not implement RAG, multi-agent orchestration, persistent database storage, or production-grade authentication.

## Requirements

- JDK 21
- Maven 3.9+
- Google Gemini API key
- Postman or curl

## Configure the API key

Never commit your real API key to GitHub.

**Windows PowerShell**
```powershell
$env:GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
```

**macOS/Linux**
```bash
export GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
```

Then run:
```bash
mvn spring-boot:run
```

The application starts at `http://localhost:8080`.

## Chat with the agent

POST `http://localhost:8080/api/agent/chat`

```json
{
  "message": "Add a high priority task called Learn Java Streams due on 2026-12-30"
}
```

Other prompts to try:
- `Show me all my tasks`
- `Show only my pending tasks`
- `Mark task 1001 as completed`
- `Delete task 1001`

The model should call the matching Java tool. For deletion, the system prompt instructs the agent to request confirmation first.

## Direct task REST endpoints

Create:
```http
POST /api/tasks
Content-Type: application/json
```
```json
{
  "title": "Prepare for Java interview",
  "description": "Revise collections and streams",
  "dueDate": "2026-12-30",
  "priority": "HIGH"
}
```

List all:
```http
GET /api/tasks
```

List pending:
```http
GET /api/tasks?pendingOnly=true
```

Complete:
```http
PATCH /api/tasks/1001/complete
```

Delete:
```http
DELETE /api/tasks/1001
```

## Run tests

```bash
mvn test
```

## Project structure

```text
src/main/java/com/pramod/agent/
├── ProductivityAgentApplication.java
├── controller/
│   ├── AgentController.java
│   ├── TaskController.java
│   └── ApiExceptionHandler.java
├── model/
│   ├── TaskItem.java
│   └── TaskRequest.java
├── service/
│   ├── AgentService.java
│   └── TaskService.java
└── tools/
    └── TaskTools.java
```

## How the agent works

1. The user sends a natural-language message to `/api/agent/chat`.
2. `AgentService` sends the message and system instructions to the Gemini model through Spring AI.
3. The model decides whether a task tool is needed.
4. Spring AI invokes the selected Java method in `TaskTools`.
5. The Java method calls `TaskService`, which performs the task operation.
6. The tool result is returned to the model, which creates a user-facing response.

## Important implementation notes

- Tasks are stored in memory using a `ConcurrentHashMap`; they are lost when the application restarts.
- The model is configured as `gemini-2.5-flash` in `application.yml`. If that model is unavailable for your API key or region, change it to a model enabled in your Google AI Studio account.
- The project uses Spring Boot 3.5.3 and Spring AI 1.0.0 as a reproducible baseline. If Maven reports that an artifact is unavailable, check the current Spring AI reference and update the BOM and starter coordinates together.
- For a public deployment, add authentication, authorization, rate limits, secret management, persistence, audit logging, and explicit server-side confirmation for destructive actions.
- Tool calls can have side effects. Do not expose delete or other destructive tools to untrusted users without a confirmation workflow enforced by the backend, not only by the prompt.

## Suggested GitHub description

`A beginner-friendly AI agent built with Java 21, Spring Boot, Spring AI and Gemini, demonstrating LLM-powered tool calling to manage personal tasks through natural language.`

## Resume wording after you build and test it

**Personal Productivity AI Agent | Java Backend & Generative AI Project**
- Built a tool-calling AI assistant using Java 21, Spring Boot, Spring AI and Google Gemini.
- Integrated Java backend tools for task creation, retrieval, completion and deletion through natural-language requests.
- Developed REST APIs, service-layer logic, input validation and exception handling for task management.
- Explored LLM prompts, tool selection, function execution and agent response generation.
