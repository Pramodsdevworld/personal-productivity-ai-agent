package com.pramod.agent.controller;

import com.pramod.agent.model.TaskItem;
import com.pramod.agent.model.TaskRequest;
import com.pramod.agent.service.TaskService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public List<TaskItem> getTasks(@RequestParam(defaultValue = "false") boolean pendingOnly) {
        return taskService.getTasks(pendingOnly);
    }

    @PostMapping
    public TaskItem addTask(@RequestBody TaskRequest request) {
        return taskService.addTask(request);
    }

    @PatchMapping("/{id}/complete")
    public TaskItem completeTask(@PathVariable Long id) {
        return taskService.completeTask(id);
    }

    @DeleteMapping("/{id}")
    public void deleteTask(@PathVariable Long id) {
        if (!taskService.deleteTask(id)) {
            throw new IllegalArgumentException("No task found with id " + id);
        }
    }

    @PutMapping("/{id}")
    public TaskItem updateTask(
            @PathVariable Long id,
            @RequestBody TaskRequest request) {
        return taskService.updateTask(id, request);
    }
}
