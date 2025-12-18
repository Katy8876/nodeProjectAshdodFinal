import React from 'react'
import './App.css'
import { useState, useEffect } from 'react'
import { RegisterComp } from './chatwithregister/RegisterComp'

function App() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const setRoomChat = () => {
      console.log("from App.jsx line 14 user:", user);
      socket.emit("join_room", user);
    }
    user ? setRoomChat() : ""
  }, [user])
  
  return (
    <div>
      {
            <RegisterComp    func1={setUser}             /> 
           
      }
    </div>
  )
}

export default App
