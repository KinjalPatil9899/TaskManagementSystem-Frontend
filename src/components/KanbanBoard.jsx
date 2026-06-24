import React, { useEffect, useState } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import TaskModal from "./TaskModal";
import { fetchAllLabels } from "../services/taskService"; // Use service with token

export default function KanbanBoard({ tasks, onUpdate, onDelete }) {
    const [selectedTask, setSelectedTask] = useState(null);
    const [labels, setLabels] = useState([]);

    // Fetch labels with token
    useEffect(() => {
        fetchAllLabels()
            .then(res => setLabels(res.data))
            .catch(err => console.error("Error fetching labels:", err));
    }, []);

    const handleTaskUpdate = (id, updatedTask) => {
        onUpdate(id, updatedTask);
    };

    const columns = {
        TODO: { title: "To Do", color: "bg-primary", tasks: tasks.filter(t => t.status === "TODO") },
        IN_PROGRESS: { title: "In Progress", color: "bg-warning text-dark", tasks: tasks.filter(t => t.status === "IN_PROGRESS") },
        COMPLETED: { title: "Completed", color: "bg-success", tasks: tasks.filter(t => t.status === "COMPLETED") },
        CANCELLED: { title: "Cancelled", color: "bg-danger", tasks: tasks.filter(t => t.status === "CANCELLED") }
    };

    const onDragEnd = (result) => {
        const { source, destination, draggableId } = result;
        if (!destination) return;
        if (source.droppableId !== destination.droppableId) {
            const movedTask = tasks.find(t => t.id.toString() === draggableId);
            handleTaskUpdate(draggableId, { ...movedTask, status: destination.droppableId });
        }
    };

    // const isOverdue = selectedTask.dueDate && new Date(selectedTask.dueDate) < new Date();

    const isOverdue =
        selectedTask?.dueDate &&
        new Date(selectedTask.dueDate) < new Date();

    return (
        <DragDropContext onDragEnd={onDragEnd}>
            <div className="kanban-board">
                {Object.entries(columns).map(([status, column]) => (
                    <Droppable droppableId={status} key={status}>
                        {(provided) => (
                            <div
                                className="kanban-column"
                                ref={provided.innerRef}
                                {...provided.droppableProps}
                            >
                                <div className="column-header">
                                    <h5>{column.title}</h5>
                                    <span>{column.tasks.length}</span>
                                </div>
                                {column.tasks.map((task, index) => (
                                    <Draggable key={task.id} draggableId={task.id.toString()} index={index}>
                                        {(provided) => (
                                            <div
                                                className="task-card p-2 mb-3 shadow-sm"
                                                onClick={() => setSelectedTask(task)}
                                                style={{ cursor: "pointer" }}
                                                ref={provided.innerRef}
                                                {...provided.draggableProps}
                                                {...provided.dragHandleProps}
                                            >
                                                <h6 className="mb-1">{task.title}</h6>
                                                <div className="d-flex flex-wrap gap-1 mb-1">
                                                    {task.labels?.map(label => (
                                                        <span
                                                            key={label.id}
                                                            className="badge text-white"
                                                            style={{
                                                                backgroundColor: label.color,
                                                                fontSize: "10px",
                                                                padding: "3px 6px"
                                                            }}
                                                            onClick={(e) => e.stopPropagation()}
                                                        >
                                                            {label.name}
                                                        </span>
                                                    ))}
                                                </div>
                                                <p className="small text-muted">{task.description}</p>
                                                <p>Created by: {task.createdBy?.username}</p>
                                                <div className="avatar-group">
                                                    {task.assignedUsers?.map(user => (
                                                        <div
                                                            key={user.id}
                                                            className="avatar"
                                                        >
                                                            {user.username[0]}
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="task-footer">

                                                    <small>
                                                        📅 {task.dueDate || "No due date"}
                                                    </small>

                                                    {isOverdue && (
                                                        <span className="overdue-badge">
                                                            Overdue
                                                        </span>
                                                    )}

                                                </div>

                                            </div>
                                        )}
                                    </Draggable>
                                ))}
                                {provided.placeholder}
                            </div>
                        )}
                    </Droppable>
                ))}
            </div>

            {selectedTask && (
                <TaskModal
                    show={true}
                    onClose={() => setSelectedTask(null)}
                    task={selectedTask}
                    onUpdate={handleTaskUpdate}
                    onDelete={(id) => { onDelete(id); setSelectedTask(null); }}
                    allLabels={labels}
                />
            )}
        </DragDropContext>
    );
}
