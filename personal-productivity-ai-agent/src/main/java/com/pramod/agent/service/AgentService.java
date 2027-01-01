package com.pramod.agent.service;

import com.pramod.agent.tools.TaskTools;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

@Service
public class AgentService {

    private static final String SYSTEM_PROMPT = """
            You are a helpful personal productivity assistant.
            Help the user manage a simple task list using the available tools.
            Use tools whenever the user asks to add, list, complete, or delete tasks.
            Never claim an operation succeeded unless the tool result confirms it.
            Ask a short follow-up question when required information is missing.
            For delete requests, ask for explicit confirmation before calling the delete tool.
            Use ISO dates (YYYY-MM-DD) when passing dates to tools.
            Be concise, friendly, and clear. Do not invent task ids or task data.
            """;

    private final ChatClient chatClient;

    public AgentService(ChatClient.Builder builder, TaskTools taskTools) {
        this.chatClient = builder
                .defaultSystem(SYSTEM_PROMPT)
                .defaultTools(taskTools)
                .build();
    }

    public String chat(String message) {
        if (message == null || message.isBlank()) {
            throw new IllegalArgumentException("Message must not be blank.");
        }

        return chatClient.prompt()
                .user(message)
                .call()
                .content();
    }
}
