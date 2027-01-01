import { useEffect, useState } from "react";
import "./App.css";

// const API = "http://localhost:8086";
const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:8086";

function App() {
  const [tasks, setTasks] = useState([]);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(false);

  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    dueDate: "",
    priority: "MEDIUM",
  });

  const [chat, setChat] = useState([
    {
      role: "assistant",
      text: "Hello! I'm your productivity assistant. What would you like to accomplish today?",
    },
  ]);

  // Fetch all tasks
  async function loadTasks() {
    try {
      const response = await fetch(`${API}/api/tasks`);

      if (!response.ok) {
        throw new Error("Could not load tasks");
      }

      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  // Send message to Gemini AI
  async function sendMessage(e) {
    e.preventDefault();

    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    setChat((previous) => [...previous, { role: "user", text: userMessage }]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/api/agent/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
        }),
      });

      if (!response.ok) {
        throw new Error("AI request failed");
      }

      const data = await response.json();

      setChat((previous) => [
        ...previous,
        { role: "assistant", text: data.response },
      ]);

      await loadTasks();
    } catch (error) {
      setChat((previous) => [
        ...previous,
        {
          role: "assistant",
          text: "Unable to connect to the AI service. Please check your backend.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  // Create a new task
  async function createTask(e) {
    e.preventDefault();

    try {
      const response = await fetch(`${API}/api/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...newTask,
          dueDate: newTask.dueDate || null,
        }),
      });

      if (!response.ok) {
        throw new Error("Task creation failed");
      }

      setNewTask({
        title: "",
        description: "",
        dueDate: "",
        priority: "MEDIUM",
      });

      setShowForm(false);
      setFilter("ALL");

      await loadTasks();
    } catch (error) {
      alert(error.message);
    }
  }

  // Update an existing task
  async function updateTask(e) {
    e.preventDefault();

    if (!editingTask) return;

    try {
      const response = await fetch(`${API}/api/tasks/${editingTask.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: editingTask.title,
          description: editingTask.description,
          dueDate: editingTask.dueDate || null,
          priority: editingTask.priority,
        }),
      });

      if (!response.ok) {
        throw new Error("Task update failed");
      }

      setEditingTask(null);
      await loadTasks();
    } catch (error) {
      alert(error.message);
    }
  }

  // Complete a task
  async function completeTask(id) {
    try {
      const response = await fetch(`${API}/api/tasks/${id}/complete`, {
        method: "PATCH",
      });

      if (!response.ok) {
        throw new Error("Could not complete task");
      }

      await loadTasks();
    } catch (error) {
      alert(error.message);
    }
  }

  // Delete a task
  async function deleteTask(id) {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/api/tasks/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Could not delete task");
      }

      if (editingTask?.id === id) {
        setEditingTask(null);
      }

      await loadTasks();
    } catch (error) {
      alert(error.message);
    }
  }

  // Dashboard calculations
  const pending = tasks.filter((task) => !task.completed);
  const completed = tasks.filter((task) => task.completed);

  const progress =
    tasks.length === 0
      ? 0
      : Math.round((completed.length / tasks.length) * 100);

  const today = new Date().toLocaleDateString("en-CA");

  const overdue = pending.filter(
    (task) => task.dueDate && task.dueDate < today,
  );

  const filteredTasks = tasks.filter((task) => {
    if (filter === "PENDING") return !task.completed;
    if (filter === "COMPLETED") return task.completed;
    return true;
  });

  // Open task editing form
  function openEditForm(task) {
    setEditingTask({
      ...task,
      dueDate: task.dueDate || "",
    });
  }

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">✦ FocusFlow</div>

        <p className="sidebar-label">WORKSPACE</p>

        <div className="nav-item active">▦ Dashboard</div>
        <div className="nav-item">✧ AI Assistant</div>

        <div className="sidebar-bottom">Your personal productivity space</div>
      </aside>

      {/* Main Dashboard */}
      <main className="main-content">
        {/* Header */}
        <header className="topbar">
          <div>
            <h1>Productivity Dashboard</h1>
            <p>Plan your day. Focus on what matters.</p>
          </div>

          <div className="status">
            <span />
            AI Assistant Online
          </div>
        </header>

        {/* Dashboard Statistics */}
        <section className="stats">
          <div className="stat-card">
            <span>Total Tasks</span>
            <strong>{tasks.length}</strong>
          </div>

          <div className="stat-card">
            <span>Pending</span>
            <strong>{pending.length}</strong>
          </div>

          <div className="stat-card">
            <span>Completed</span>
            <strong>{completed.length}</strong>
          </div>

          <div className="stat-card">
            <span>Overdue</span>
            <strong>{overdue.length}</strong>
          </div>
        </section>

        {/* Overall Progress */}
        <div className="panel progress-panel">
          <div className="panel-heading">
            <div>
              <h2>Overall Progress</h2>
              <p>Your task completion rate</p>
            </div>

            <strong>{progress}%</strong>
          </div>

          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <section className="content-grid">
          {/* AI Chat Panel */}
          <div className="panel chat-panel">
            <div className="panel-heading">
              <div>
                <h2>AI Assistant</h2>
                <p>Manage your tasks using natural language</p>
              </div>

              <span className="ai-icon">✦</span>
            </div>

            <div className="chat-messages">
              {chat.map((item, index) => (
                <div className={`message ${item.role}`} key={index}>
                  <span className="message-label">
                    {item.role === "user" ? "You" : "AI Assistant"}
                  </span>

                  <p>{item.text}</p>
                </div>
              ))}

              {loading && <p className="loading">Assistant is thinking...</p>}
            </div>

            <form className="chat-form" onSubmit={sendMessage}>
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask me to create, list or complete a task..."
              />

              <button disabled={loading || !message.trim()}>Send ↗</button>
            </form>
          </div>

          {/* Task Management Panel */}
          <div className="panel tasks-panel">
            <div className="panel-heading">
              <div>
                <h2>My Tasks</h2>
                <p>Your current task overview</p>
              </div>

              <button className="refresh-btn" onClick={loadTasks}>
                ↻
              </button>
            </div>

            {/* Add Task Button */}
            <button
              className="add-task-btn"
              onClick={() => setShowForm(!showForm)}
            >
              + Add New Task
            </button>

            {/* Create Task Form */}
            {showForm && (
              <form className="task-form" onSubmit={createTask}>
                <input
                  required
                  placeholder="Task title"
                  value={newTask.title}
                  onChange={(e) =>
                    setNewTask({
                      ...newTask,
                      title: e.target.value,
                    })
                  }
                />

                <textarea
                  placeholder="Description"
                  value={newTask.description}
                  onChange={(e) =>
                    setNewTask({
                      ...newTask,
                      description: e.target.value,
                    })
                  }
                />

                <label>Due date</label>

                <input
                  type="date"
                  value={newTask.dueDate}
                  onChange={(e) =>
                    setNewTask({
                      ...newTask,
                      dueDate: e.target.value,
                    })
                  }
                />

                <label>Priority</label>

                <select
                  value={newTask.priority}
                  onChange={(e) =>
                    setNewTask({
                      ...newTask,
                      priority: e.target.value,
                    })
                  }
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>

                <button type="submit">Create Task</button>
              </form>
            )}

            {/* Task Filters */}
            <div className="task-filters">
              {["ALL", "PENDING", "COMPLETED"].map((value) => (
                <button
                  key={value}
                  className={filter === value ? "selected" : ""}
                  onClick={() => setFilter(value)}
                >
                  {value.charAt(0) + value.slice(1).toLowerCase()}
                </button>
              ))}
            </div>

            {/* Task List */}
            <div className="task-list">
              {filteredTasks.length === 0 && (
                <p className="empty">No tasks in this category.</p>
              )}

              {filteredTasks.map((task) => (
                <div
                  className={`task-card ${task.completed ? "done" : ""}`}
                  key={task.id}
                >
                  <div className="task-info">
                    <h3>{task.title}</h3>

                    <p>{task.description || "No description"}</p>

                    <div className="task-meta">
                      <span
                        className={`priority ${task.priority?.toLowerCase()}`}
                      >
                        {task.priority}
                      </span>

                      {task.dueDate && <span>Due: {task.dueDate}</span>}

                      {task.dueDate &&
                        !task.completed &&
                        task.dueDate < today && (
                          <span className="overdue-label">Overdue</span>
                        )}
                    </div>
                  </div>

                  {/* Task Actions */}
                  <div className="task-actions">
                    {!task.completed && (
                      <button
                        title="Complete task"
                        onClick={() => completeTask(task.id)}
                      >
                        ✓
                      </button>
                    )}

                    <button
                      title="Edit task"
                      onClick={() => openEditForm(task)}
                    >
                      ✎
                    </button>

                    <button
                      title="Delete task"
                      onClick={() => deleteTask(task.id)}
                    >
                      ×
                    </button>
                  </div>

                  {/* Edit Task Form */}
                  {editingTask?.id === task.id && (
                    <form
                      className="task-form edit-task-form"
                      onSubmit={updateTask}
                    >
                      <h3>Edit Task</h3>

                      <label>Task title</label>

                      <input
                        required
                        value={editingTask.title}
                        onChange={(e) =>
                          setEditingTask({
                            ...editingTask,
                            title: e.target.value,
                          })
                        }
                      />

                      <label>Description</label>

                      <textarea
                        value={editingTask.description || ""}
                        onChange={(e) =>
                          setEditingTask({
                            ...editingTask,
                            description: e.target.value,
                          })
                        }
                      />

                      <label>Due date</label>

                      <input
                        type="date"
                        value={editingTask.dueDate}
                        onChange={(e) =>
                          setEditingTask({
                            ...editingTask,
                            dueDate: e.target.value,
                          })
                        }
                      />

                      <label>Priority</label>

                      <select
                        value={editingTask.priority}
                        onChange={(e) =>
                          setEditingTask({
                            ...editingTask,
                            priority: e.target.value,
                          })
                        }
                      >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                      </select>

                      <div className="edit-buttons">
                        <button type="submit">Save Changes</button>

                        <button
                          type="button"
                          onClick={() => setEditingTask(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
