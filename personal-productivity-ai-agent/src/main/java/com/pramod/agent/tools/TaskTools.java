package com.pramod.agent.tools;

import com.pramod.agent.model.TaskItem;
import com.pramod.agent.model.TaskRequest;
import com.pramod.agent.service.TaskService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class TaskTools {

    private static final Logger log = LoggerFactory.getLogger(TaskTools.class);
    private final TaskService taskService;

    public TaskTools(TaskService taskService) {
        this.taskService = taskService;
    }

    @Tool(description = "Create a task for the user. Use this when the user asks to add, create, or remember a task.")
    public TaskItem addTask(
            @ToolParam(description = "Short title of the task") String title,
            @ToolParam(description = "Optional details about the task") String description,
            @ToolParam(description = "Due date in YYYY-MM-DD format, or null if not specified") String dueDate,
            @ToolParam(description = "Priority: LOW, MEDIUM, or HIGH. Use MEDIUM if not specified.") String priority) {

        LocalDate parsedDate = null;
        if (dueDate != null && !dueDate.isBlank() && !"null".equalsIgnoreCase(dueDate)) {
            parsedDate = LocalDate.parse(dueDate);
        }

        TaskItem created = taskService.addTask(new TaskRequest(title, description, parsedDate, priority));
        log.info("AI agent created task with id {}", created.id());
        return created;
    }

    @Tool(description = "List tasks. Set pendingOnly true to return only incomplete tasks; false to return all tasks.")
    public List<TaskItem> listTasks(
            @ToolParam(description = "True to list only incomplete tasks; false to list all tasks") boolean pendingOnly) {
        return taskService.getTasks(pendingOnly);
    }

    @Tool(description = "Mark a task as completed using its numeric task id.")
    public TaskItem completeTask(
            @ToolParam(description = "Numeric id of the task to complete") Long taskId) {
        return taskService.completeTask(taskId);
    }

    @Tool(description = "Delete a task using its numeric task id. Ask the user for confirmation before calling this tool.")
    public String deleteTask(
            @ToolParam(description = "Numeric id of the task to delete") Long taskId) {
        boolean deleted = taskService.deleteTask(taskId);
        return deleted ? "Task " + taskId + " deleted." : "No task found with id " + taskId + ".";
    }
}
