import { JsxEmit } from "typescript";
import WebSocket,{ WebSocketServer } from "ws"
import errorMonitor from 'ws';

const wss = new WebSocketServer({ port: 8080 });

interface Message{
    type:string;
    roomId?:string;
    message?:string;

}

interface Room{
    client:Set<WebSocket>
}

const rooms = new Map<string, Room>();

wss.on("connection",(ws:WebSocket)=>{
    console.log("New Connection");
    ws.on("message",(data:WebSocket.Data)=>{
        const mesg = JSON.parse(data.toString());
        if(mesg.type == 'create' && mesg.roomId){
            const roomId = mesg.roomId;
            rooms.set(roomId, {client: new Set()});
            rooms.get(roomId)!.client.add(ws);
            (ws as any).roomId = roomId;
            console.log(`the come created and room id is ${roomId}`)
            ws.send(JSON.stringify({
                type: "created",
                roomId:roomId
            }));
        }
        else{
            ws.send(JSON.stringify({
                type:"error on user typeing",
                error:errorMonitor
            }))
        };
        
        if(mesg.type == 'join' && mesg.roomId){
            const roomId = mesg.roomId;
            
            if(rooms.has(roomId)){
                // rooms.set(roomId,{client: new Set()});
                rooms.get(roomId)!.client.add(ws);
                (ws as any).roomId = roomId;
                console.log(`the user is joinded and room id is ${roomId}`)
                ws.send(JSON.stringify({
                    type:'joined',
                    roomId:roomId
                }))
            }
        }else{
            ws.send(JSON.stringify({
                type:"error on user typeing",
                error:errorMonitor
            }))
        };

        if(mesg.type == 'chat'){
            const roomId = (ws as any).roomId;
            const message = mesg.message;
            console.log(`the message is ${message}`)
            if(rooms.has(roomId)){
                rooms.get(roomId)!.client.forEach(client=>{
                    client.send(JSON.stringify({
                        type:'chat',
                        message:message
                    }))
                })
            }
        }else{
            ws.send(JSON.stringify({
                type:"error on user typeing",
                error:errorMonitor
            }))
        };
    })
    
});

wss.on('close',()=>{
    console.log("Client Dissconnect");
});
