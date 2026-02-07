import WebSocket,{ WebSocketServer } from "ws"

const wss = new WebSocketServer({ port: 8080 });

interface  join {
    event:'join'
    data:{
        username:string
    };
}

interface joined {
    event:"joined-room"
    data:{
        userId:string
    };
}

interface roomData {
    event:"Room-Data"
    data:{
        roomid:string,
        users:[]
    };
}

interface sendMessage {
    event:"message"
    data:{
        roomid:string
        text:string
    };
}

interface NewMessage {
    event: "message"
    data:{
        roomId:string;
        userId:string;
        text:string
    };
}

const user = new Map<WebSocket, {userId:string, username:string}>();
const room = new Map<string, Set<WebSocket>>();

wss.on("connection",(socket)=>{
    console.log("New Connection");
    socket.on("message",(data:string)=>{
        const message = JSON.parse(data);

        switch (message.event){
            case 'join':
                const userId = Date.now().toString();
                user.set(socket,{userId ,username:message.data.username})
                socket.send(JSON.stringify({event : 'joined', data: {userId}}))
                break
            
            case 'joined-room':
                const roomId = message.data.rooId;
                if(!room.has(roomId)) room.set(roomId, new Set());
                room.get(roomId)!.add(socket)

                const roomUsers = Array.from(room.get(roomId)!).map(sok => user.get(sok)?.userId).filter(Boolean)
        }
        
    })
    
})

