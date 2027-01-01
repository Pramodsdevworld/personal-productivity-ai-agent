package com.pramod.agent.service;

import com.pramod.agent.model.TaskRequest;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

class TaskServiceTest {

    private final TaskService taskService = new TaskService();

    @Test
    void addTaskShouldCreateTask() {
        var task = taskService.addTask(
                new TaskRequest("Learn Spring AI", "Build a small agent", LocalDate.now(), "HIGH")
        );

        assertNotNull(task.id());
        assertEquals("Learn Spring AI", task.title());
        assertEquals("HIGH", task.priority());
        assertFalse(task.completed());
    }

    @Test
    void completeTaskShouldMarkTaskCompleted() {
        var task = taskService.addTask(new TaskRequest("Read docs", "", null, "LOW"));

        var completed = taskService.completeTask(task.id());

        assertTrue(completed.completed());
    }

    @Test
    void blankTaskTitleShouldBeRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> taskService.addTask(new TaskRequest(" ", "", null, "MEDIUM")));
    }
}
