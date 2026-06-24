import axios from "axios";

const API_URL = "http://localhost:8080/api/tasks";

export const getTasks = () => axios.get(API_URL);
export const createTask = (task) => axios.post(API_URL, task);
export const updateTask = (id, dto) => axios.put(`${API_URL}/${id}`, dto);
export const deleteTask = (id) => axios.delete(`${API_URL}/${id}`);
