import axios from "axios";

const API = "http://localhost:8080";
export const API_BASE_URL = `${API}/api/tasks`;

// Helper to get token from localStorage
const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Tasks
export const getTasks = () =>
  axios.get(API_BASE_URL, { headers: getAuthHeaders() });

export const createTask = (task) =>
  axios.post(API_BASE_URL, task, { headers: getAuthHeaders() });

export const deleteTask = (id) =>
  axios.delete(`${API_BASE_URL}/${id}`, { headers: getAuthHeaders() });

export const updateTask = (id, updatedTask) =>
  axios.put(`${API_BASE_URL}/${id}`, updatedTask, { headers: getAuthHeaders() });

// Labels
export const addTaskLabel = (taskId, labelId) =>
  axios.post(`${API_BASE_URL}/${taskId}/labels/${labelId}`, null, { headers: getAuthHeaders() });

export const removeTaskLabel = (taskId, labelId) =>
  axios.delete(`${API_BASE_URL}/${taskId}/labels/${labelId}`, { headers: getAuthHeaders() });

export const fetchAllLabels = () =>
  axios.get(`${API}/api/labels`, { headers: getAuthHeaders() });

// NEW: Users
export const fetchAllUsers = () =>
  axios.get(`${API_BASE_URL}/users`, { headers: getAuthHeaders() }); // matches controller above

// NEW: Assign users to a task
export const assignUsersToTask = (taskId, userIds) =>
  axios.post(`${API_BASE_URL}/${taskId}/assign-users`, { userIds }, { headers: getAuthHeaders() });
