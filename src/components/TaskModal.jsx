import React, { useState, useEffect, useRef } from "react";
import '../assets/css/TaskModal.css';
import { updateTask, fetchAllUsers } from "../services/taskService";

export default function TaskModal({ show, onClose, task, onUpdate, onDelete, allLabels }) {
    if (!show || !task) return null;

    const [localTask, setLocalTask] = useState(task);
    const [selectedLabels, setSelectedLabels] = useState([]);
    const [selectedUserIds, setSelectedUserIds] = useState(new Set());
    const [users, setUsers] = useState([]);
    const [saveStatus, setSaveStatus] = useState("Saved");

    const saveTimer = useRef(null);

    useEffect(() => {
        setLocalTask(task);
        setSelectedLabels(task.labels?.map(l => l.id) || []);
        setSelectedUserIds(new Set(task.assignedUsers?.map(u => u.id) || []));
    }, [task]);

    useEffect(() => {
        fetchAllUsers()
            .then(res => setUsers(res.data))
            .catch(err => console.error("Failed to fetch users", err));
    }, []);

    const saveTaskToServer = async (taskData, labelIds, userIds) => {
        try {
            const payload = {
                title: taskData.title,
                description: taskData.description,
                status: taskData.status,
                dueDate: taskData.dueDate,
                labelIds,
                assignedUserIds: Array.from(userIds)
            };

            console.log("Final Payload Sent =", payload);
            await updateTask(task.id, payload);

        } catch (err) {
            console.error("Save failed", err);
        }
    };


    const startAutoSave = (
        updatedLocalTask,
        updatedLabels = selectedLabels,
        updatedUserIds = selectedUserIds
    ) => {
        setSaveStatus("Saving...");

        onUpdate(task.id, {
            ...updatedLocalTask,
            labels: allLabels.filter(l => updatedLabels.includes(l.id)),
            assignedUsers: users.filter(u => updatedUserIds.has(u.id))
        });

        if (saveTimer.current) clearTimeout(saveTimer.current);

        saveTimer.current = setTimeout(() => {
            saveTaskToServer(updatedLocalTask, updatedLabels, updatedUserIds);
            setSaveStatus("Saved");
        }, 600);
    };

    const handleChange = (e) => {
        const updated = { ...localTask, [e.target.name]: e.target.value };
        setLocalTask(updated);
        startAutoSave(updated);
    };

    const toggleLabel = (id) => {
        const updatedLabels = selectedLabels.includes(id)
            ? selectedLabels.filter(l => l !== id)
            : [...selectedLabels, id];

        setSelectedLabels(updatedLabels);
        startAutoSave(localTask, updatedLabels, selectedUserIds);
    };


    const toggleUser = (id) => {
        const updatedUsers = new Set(selectedUserIds);
        updatedUsers.has(id) ? updatedUsers.delete(id) : updatedUsers.add(id);

        setSelectedUserIds(updatedUsers);
        startAutoSave(localTask, selectedLabels, updatedUsers);
    };


    return (
        <div className="modal-backdrop-custom" onClick={onClose}>
            <div className="modal-dialog-centered custom-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-content p-3">

                    <div className="modal-header">
                        <h5 className="modal-title">Edit Task</h5>
                        <span className="badge bg-info text-dark">{saveStatus}</span>
                        <button className="btn-close" onClick={onClose} />
                    </div>

                    <div className="modal-body">
                        <input
                            name="title"
                            className="form-control mb-2"
                            value={localTask.title || ""}
                            onChange={handleChange}
                        />

                        <textarea
                            name="description"
                            className="form-control"
                            rows={3}
                            value={localTask.description || ""}
                            onChange={handleChange}
                        />

                        <div className="mt-3">
                            <label>Labels</label>
                            <div className="d-flex flex-wrap mt-1">
                                {allLabels.map(label => (
                                    <span
                                        key={label.id}
                                        onClick={() => toggleLabel(label.id)}
                                        style={{
                                            padding: "5px 10px",
                                            borderRadius: "6px",
                                            margin: "4px",
                                            cursor: "pointer",
                                            background: selectedLabels.includes(label.id)
                                                ? label.color
                                                : "#dcdcdc",
                                            color: selectedLabels.includes(label.id) ? "white" : "black",
                                        }}
                                    >
                                        {label.name}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="mt-3">
                            <label>Assign Users</label>
                            <div style={{ maxHeight: 150, overflowY: "auto" }}>
                                {users.map((user) => (
                                    <label key={user.id} style={{ display: "block" }}>
                                        <input
                                            type="checkbox"
                                            checked={selectedUserIds.has(user.id)}
                                            onChange={() => toggleUser(user.id)}
                                        />
                                        {" "}{user.username}
                                    </label>
                                ))}
                            </div>
                        </div>


                    </div>

                    <div className="modal-footer">
                        <button className="btn btn-danger" onClick={() => { onDelete(task.id); onClose(); }}>
                            Delete
                        </button>
                        <button className="btn btn-secondary" onClick={onClose}>
                            Close
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}
