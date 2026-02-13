import WebSocket, { WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 8080 });

interface Message {
    type: string;
    roomId?: string;
    message?: string;
}

interface Room {
    client: Set<WebSocket>;
}

const rooms = new Map<string, Room>();

wss.on("connection", (ws: WebSocket) => {
    console.log("New Connection");
    
    ws.on("message", (data: WebSocket.Data) => {
        try {
            const mesg: Message = JSON.parse(data.toString());
            
            // Handle CREATE
            if (mesg.type === 'create' && mesg.roomId) {
                const roomId = mesg.roomId;
                rooms.set(roomId, { client: new Set() });
                rooms.get(roomId)!.client.add(ws);
                (ws as any).roomId = roomId;
                console.log(`Room created with room id: ${roomId}`);
                ws.send(JSON.stringify({
                    type: "created",
                    roomId: roomId
                }));
            }
            
            // Handle JOIN
            else if (mesg.type === 'join' && mesg.roomId) {
                const roomId = mesg.roomId;
                
                if (rooms.has(roomId)) {
                    rooms.get(roomId)!.client.add(ws);
                    (ws as any).roomId = roomId;
                    console.log(`User joined room id: ${roomId}`);
                    ws.send(JSON.stringify({
                        type: 'joined',
                        roomId: roomId
                    }));
                } else {
                    ws.send(JSON.stringify({
                        type: "error",
                        message: "Room does not exist"
                    }));
                }
            }
            
            // Handle CHAT
            else if (mesg.type === 'chat') {
                const roomId = (ws as any).roomId;
                const message = mesg.message;
                console.log(`Message received: ${message}`);
                
                if (roomId && rooms.has(roomId)) {
                    rooms.get(roomId)!.client.forEach(client => {
                        if (client.readyState === WebSocket.OPEN) {
                            client.send(JSON.stringify({
                                type: 'chat',
                                message: message
                            }));
                        }
                    });
                } else {
                    ws.send(JSON.stringify({
                        type: "error",
                        message: "You are not in a room"
                    }));
                }
            }
            
            // Handle unknown message type
            else {
                ws.send(JSON.stringify({
                    type: "error",
                    message: "Invalid message type or missing required fields"
                }));
            }
            
        } catch (error) {
            console.error("Error parsing message:", error);
            ws.send(JSON.stringify({
                type: "error",
                message: "Invalid JSON"
            }));
        }
    });
    
    ws.on('close', () => {
        console.log("Client disconnected");
        const roomId = (ws as any).roomId;
        
        // Remove client from room
        if (roomId && rooms.has(roomId)) {
            rooms.get(roomId)!.client.delete(ws);
            
            // Delete room if empty
            if (rooms.get(roomId)!.client.size === 0) {
                rooms.delete(roomId);
                console.log(`Room ${roomId} deleted (empty)`);
            }
        }
    });
});

console.log("WebSocket server is running on ws://localhost:8080");