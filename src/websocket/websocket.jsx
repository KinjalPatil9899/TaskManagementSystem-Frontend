import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

let client;

export const connect = (onMessageReceived) => {
    const token = localStorage.getItem("token"); // get JWT token
    const socket = new SockJS("http://localhost:8080/ws");

    client = new Client({
        webSocketFactory: () => socket,
        connectHeaders: {
            Authorization: `Bearer ${token}` // send token during STOMP handshake
        },
        onConnect: () => {
            console.log("WebSocket connected");
            client.subscribe("/topic/tasks", (message) => {
                onMessageReceived(JSON.parse(message.body));
            });
        },
        onStompError: (frame) => {
            console.error("Broker error:", frame.headers["message"], frame.body);
        }
    });

    client.activate();
};

export const disconnect = () => {
    if (client) client.deactivate();
};
