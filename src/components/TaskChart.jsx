import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer
} from "recharts";

export default function TaskChart({ tasks }) {

    const data = [
        {
            status: "To Do",
            count: tasks.filter(
                t => t.status === "TODO"
            ).length
        },
        {
            status: "In Progress",
            count: tasks.filter(
                t => t.status === "IN_PROGRESS"
            ).length
        },
        {
            status: "Completed",
            count: tasks.filter(
                t => t.status === "COMPLETED"
            ).length
        }
    ];

    return (
        <ResponsiveContainer
            width="100%"
            height={300}
        >
            <BarChart data={data}>
                <XAxis dataKey="status" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" />
            </BarChart>
        </ResponsiveContainer>
    );
}