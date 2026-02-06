import WebSocket,{ WebSocketServer } from "ws"

const wss = new WebSocketServer({ port: 8080 });

interface User {
    room:WebSocket,
    chat:WebSocket
}
let user = 0;
let allStocket:WebSocket[] = []
wss.on("connection",(socket)=>{
    socket.send("hii there")
    
    
})

