package com.pramod.agent.service;

import com.pramod.agent.model.TaskItem;
import com.pramod.agent.model.TaskRequest;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class TaskService {

    private final ConcurrentHashMap<Long, TaskItem> tasks = new ConcurrentHashMap<>();
    private final AtomicLong idGenerator = new AtomicLong(1000);

    public TaskItem addTask(TaskRequest request) {
        if (request == null || request.title() == null || request.title().isBlank()) {
            throw new IllegalArgumentException("Task title must not be blank.");
        }

        String priority = normalizePriority(request.priority());
        long id = idGenerator.incrementAndGet();

        TaskItem task = new TaskItem(
                id,
                request.title().trim(),
                request.description() == null ? "" : request.description().trim(),
                request.dueDate(),
                priority,
                false,
                LocalDateTime.now());

        tasks.put(id, task);
        return task;
    }

    public List<TaskItem> getTasks(boolean pendingOnly) {
        return tasks.values().stream()
                .filter(task -> !pendingOnly || !task.completed())
                .sorted(Comparator.comparing(TaskItem::createdAt).reversed())
                .toList();
    }

    public TaskItem completeTask(Long id) {
        TaskItem existing = tasks.get(id);
        if (existing == null) {
            throw new IllegalArgumentException("No task found with id " + id);
        }
        TaskItem completed = existing.markCompleted();
        tasks.put(id, completed);
        return completed;
    }

    public boolean deleteTask(Long id) {
        return tasks.remove(id) != null;
    }

    private String normalizePriority(String priority) {
        if (priority == null || priority.isBlank()) {
            return "MEDIUM";
        }
        String value = priority.trim().toUpperCase(Locale.ROOT);
        if (!List.of("LOW", "MEDIUM", "HIGH").contains(value)) {
            throw new IllegalArgumentException("Priority must be LOW, MEDIUM, or HIGH.");
        }
        return value;
    }

    public TaskItem updateTask(Long id, TaskRequest request) {
        TaskItem existing = tasks.get(id);

        if (existing == null) {
            throw new IllegalArgumentException("No task found with id " + id);
        }

        if (request == null || request.title() == null || request.title().isBlank()) {
            throw new IllegalArgumentException("Task title must not be blank.");
        }

        TaskItem updated = new TaskItem(
                id,
                request.title().trim(),
                request.description() == null ? "" : request.description().trim(),
                request.dueDate(),
                normalizePriority(request.priority()),
                existing.completed(),
                existing.createdAt());

        tasks.put(id, updated);
        return updated;
    }
}
