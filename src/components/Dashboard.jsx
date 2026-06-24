import React, { useEffect, useState } from "react";
import TaskForm from "./TaskForm";
import KanbanBoard from "./KanbanBoard.jsx";
import { getTasks, createTask, deleteTask, updateTask } from "../services/taskService";
import { connect, disconnect } from "../websocket/websocket.jsx";
import { fetchAllLabels } from "../services/taskService";
import TaskChart from "./TaskChart.jsx";
import { ToastContainer, toast } from "react-toastify";
import { useContext } from "react";

import "react-toastify/dist/ReactToastify.css";
import { ThemeContext } from "./ThemeContext.jsx";

export default function Dashboard() {

  const [tasks, setTasks] = useState([]);
  const token = localStorage.getItem("token");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLabel, setSelectedLabel] = useState("");

  const [labels, setLabels] = useState([]);

  const fetchTasks = async () => {
    try {
      const res = await getTasks();
      setTasks(res.data);
    } catch (err) {
      console.error("Error fetching tasks:", err);
    }
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch =
      task.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesLabel =
      !selectedLabel ||
      task.labels?.some(l => l.id === Number(selectedLabel));

    return matchesSearch && matchesLabel;
  });

  const handleCreate = async (task) => {
    try {
      const res = await createTask(task);
      setTasks((prev) => [...prev, res.data]);  // ⬅ immediately update UI
    } catch (err) {
      console.error("Error creating task:", err);
    }
  };

  const handleDelete = async (id) => {
    await deleteTask(id);
    fetchTasks();
  };

  const handleUpdate = async (id, updatedTask) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? updatedTask : t)));
    try {
      await updateTask(id, updatedTask);
    } catch {
      fetchTasks();
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  const stats = {
    total: tasks.length,
    todo: tasks.filter(t => t.status === "TODO").length,
    progress: tasks.filter(t => t.status === "IN_PROGRESS").length,
    completed: tasks.filter(t => t.status === "COMPLETED").length
  };

  const { darkMode, toggleTheme } =
    useContext(ThemeContext);

  const [showProfile, setShowProfile] =
    useState(false);

  useEffect(() => {
    if (!token) return;

    fetchTasks();

    connect((message) => {

      switch (message.type) {

        case "CREATE":
          toast.success(
            "New task created"
          );
          break;

        case "UPDATE":
          toast.info(
            "Task updated"
          );
          break;

        case "DELETE":
          toast.error(
            "Task deleted"
          );
          break;

        default:
          break;
      }

      fetchTasks();
    });

    return () => disconnect();
  }, [token]);

  useEffect(() => {
    fetchAllLabels()
      .then((res) => setLabels(res.data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">

        <div>
          <h1 className="dashboard-title">
            TaskFlow
          </h1>

          <p className="dashboard-subtitle">
            Manage projects and track team progress
          </p>
        </div>

        <div className="dashboard-actions">

          <input
            type="text"
            placeholder="🔍 Search tasks..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            className="label-filter"
            value={selectedLabel}
            onChange={(e) => setSelectedLabel(e.target.value)}
          >
            <option value="">All Labels</option>

            {labels.map((label) => (
              <option
                key={label.id}
                value={label.id}
              >
                {label.name}
              </option>
            ))}
          </select>
          <div
            className="profile-menu"
            onClick={() =>
              setShowProfile(!showProfile)
            }
          >
            <div className="profile-avatar">
              {localStorage
                .getItem("username")
                ?.charAt(0)
                .toUpperCase()}
            </div>

            {showProfile && (
              <div className="dropdown-content">

                <p>
                  {localStorage.getItem("username")}
                </p>

                <button
                  className="theme-btn"
                  onClick={toggleTheme}
                >
                  {darkMode ? "☀️" : "🌙"}
                </button>

                <button
                  className="logout-btn"
                  onClick={logout}
                >
                  Logout
                </button>

              </div>
            )}
          </div>
        </div>

      </div>

      <div className="stats-grid">

        <div className="stat-card">
          <h2>{stats.total}</h2>
          <p>Total Tasks</p>
        </div>

        <div className="stat-card">
          <h2>{stats.todo}</h2>
          <p>To Do</p>
        </div>

        <div className="stat-card">
          <h2>{stats.progress}</h2>
          <p>In Progress</p>
        </div>

        <div className="stat-card">
          <h2>{stats.completed}</h2>
          <p>Completed</p>
        </div>

      </div>

      <div className="chart-card">
        <TaskChart tasks={tasks} />
      </div>

      <div className="task-form-container">
        <TaskForm onCreate={handleCreate} />
      </div>
      <KanbanBoard tasks={filteredTasks} onUpdate={handleUpdate} onDelete={handleDelete} />
    </div>
  );
}
