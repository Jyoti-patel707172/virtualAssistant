import axios from 'axios'
import React, { createContext, useEffect, useState } from 'react'
export const userDataContext=createContext()


function UserContext({children}) {
  const serverUrl="https://virtualassistant-backed.onrender.com"
  const [userData,setUserData]=useState(null)
  const [frontendImage,setFrontendImage]=useState(null)
    const [backendImage,setBackendImage]=useState(null)
    const [selectImage,setSelectImage]=useState(null)

      // 🟢 Current user fetch
  const handleCurrentUser=async()=>{
    try{
     const result=await axios.get(`${serverUrl}/api/user/current`,{withCredentials:true})

     setUserData({
        ...result.data,
        history: result.data.history || []
      })
     console.log(result.data)
    }catch(error){
   console.log(error)
    }
  }

  const getGeminiResponse=async(command)=>{
    try{
    const result=await axios.post(`${serverUrl}/api/user/asktoassistant`,{command},{withCredentials:true})
    return result.data
    }catch(error){
      console.log(error)
    }
  }

  // 🟢 Clear History (backend + frontend)
  const clearHistory = async () => {
    try {
      await axios.delete(`${serverUrl}/api/user/history/clear`, {
        withCredentials: true,
      });
      setUserData((prev) => ({ ...prev, history: [] }));
    } catch (error) {
      console.error("Error clearing history:", error);
    }
  };

  useEffect(() => {
    handleCurrentUser();
  }, []);

  useEffect(()=>{
   handleCurrentUser()
  },[])
  const value={
    serverUrl,
    userData,setUserData,backendImage,setBackendImage,frontendImage,setFrontendImage,selectImage,setSelectImage,getGeminiResponse, clearHistory
  }
  return (
      <userDataContext.Provider value={value}>
        {children}
        </userDataContext.Provider>
  
  )
}

export default UserContext
