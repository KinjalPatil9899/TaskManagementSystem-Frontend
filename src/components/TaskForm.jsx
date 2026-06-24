import { useState, useEffect } from "react";
import { fetchAllUsers } from "../services/taskService";

function TaskForm({ onCreate }) {

  const [task, setTask] = useState({
    title: "",
    description: "",
    status: "TODO",
    dueDate: "",
    assignedUserIds: []
  });

  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchAllUsers()
      .then((res) => setUsers(res.data))
      .catch((err) => console.error("User fetch failed", err));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = {
      title: task.title,
      description: task.description,
      status: task.status,
      dueDate: task.dueDate,
      assignedUserIds: task.assignedUserIds
    };

    onCreate(payload);

    setTask({
      title: "",
      description: "",
      status: "TODO",
      assignedUserIds: []
    });
  };


  const toggleAssign = (id) => {
    setTask((prev) => {
      const arr = new Set(prev.assignedUserIds);
      arr.has(id) ? arr.delete(id) : arr.add(id);
      return { ...prev, assignedUserIds: Array.from(arr) };
    });
  };

  return (
    <div className="d-flex justify-content-center mt-4 mb-4">
      <div className="card p-4 shadow" style={{ width: "600px" }}>
        <h4 className="text-center mb-3">Add New Task</h4>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Title</label>
            <input
              type="text"
              className="modern-input"
              value={task.title}
              onChange={(e) => setTask({ ...task, title: e.target.value })}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Description</label>
            <textarea
              className="modern-input"
              rows="3"
              value={task.description}
              onChange={(e) =>
                setTask({ ...task, description: e.target.value })
              }
            ></textarea>
          </div>

          <div className="mb-3">
            <label>Due Date</label>

            <input
              type="date"
              className="modern-input"
              value={task.dueDate}
              onChange={(e) =>
                setTask({
                  ...task,
                  dueDate: e.target.value
                })
              }
            />
          </div>

          {/* Assign Users section */}
          <div className="mb-3">
            <label className="form-label">Assign Users</label>
            <div style={{ maxHeight: 150, overflowY: "auto" }}>
              {users.map((user) => (
                <label key={user.id} style={{ display: "block" }}>
                  <input
                    type="checkbox"
                    checked={task.assignedUserIds.includes(user.id)}
                    onChange={() => toggleAssign(user.id)}
                  />
                  {" "}{user.username}
                </label>
              ))}
            </div>
          </div>

          <button className="btn btn-primary w-100" type="submit">
            Create Task
          </button>
        </form>
      </div>
    </div>
  );
}

export default TaskForm;
