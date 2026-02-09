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

const users = new Map<WebSocket, {userId:string, username:string}>();
const room = new Map<string, {
    token:string;
    createdId:string;
    member:Set<WebSocket>
    }>();

wss.on("connection",(socket)=>{
    console.log("New Connection");
    socket.on("message",(data:string)=>{
        const message = JSON.parse(data);
        
        function generateID(){
            return Math.random().toString(36)
        }

        switch (message.event){
            case 'join':
                const userId = generateID();
                users.set(socket,{userId ,username:message.data.username})
                socket.send(JSON.stringify({event : 'joined', data: {userId}}))
                break
            
            case 'create-room' :
                const user = users.get(socket);
                if(!user) return ;
                const roomId = generateID();
                const token = generateID(); 
                room.set(roomId,{
                    token,
                    createdId:user.userId,
                    member:new Set([socket])
                });
                socket.send(JSON.stringify({
                    event:'room-created',
                    data:{roomId, token}
                }));
                socket.send(JSON.stringify({
                    event:'room-data',
                    data:{roomId, users: [user.userId]}
                }))
                break;          
        }
        
    })
    
})

