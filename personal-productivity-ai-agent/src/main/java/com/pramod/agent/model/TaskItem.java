package com.pramod.agent.model;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record TaskItem(
        Long id,
        String title,
        String description,
        LocalDate dueDate,
        String priority,
        boolean completed,
        LocalDateTime createdAt
) {
    public TaskItem markCompleted() {
        return new TaskItem(id, title, description, dueDate, priority, true, createdAt);
    }
}
