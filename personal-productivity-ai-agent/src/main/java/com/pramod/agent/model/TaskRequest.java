package com.pramod.agent.model;

import java.time.LocalDate;

public record TaskRequest(
        String title,
        String description,
        LocalDate dueDate,
        String priority
) {
}
