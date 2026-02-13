import { useEffect, useRef, useState } from 'react'

import './App.css'
const [message, setMessage ] = useState(["hii","hello"]);
//@ts-ignore
const wsRef = useRef();
function App() {
  useEffect(()=>{
  const ws = new WebSocket("http://localhost:8080")
    ws.onmessage = (event)=>{
      setMessage(m => [...m, event.data])
    }
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify({
        type:"join",
        roomId:"red"
      }))
    }
    return () =>{
      ws.close()
    }
  },[])

  return (
    <>
    {message.map(message => {message})}
    </>
  )
}

export default App
