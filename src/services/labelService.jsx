import axios from "axios";
const API = axios.create({ baseURL: "http://localhost:8080/api" });

export const fetchLabels = () => API.get("/labels");
export const createLabel = (label) => API.post("/labels", label);
export const updateLabel = (id, label) => API.put(`/labels/${id}`, label);
export const deleteLabel = (id) => API.delete(`/labels/${id}`);
