import React, { useEffect, useRef, useState } from 'react'
import { useContext } from 'react'
import { userDataContext } from '../context/UserContext'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import aiImg from "../assets/Ai.gif"
import userImg from "../assets/user.gif"
import { CgMenu } from "react-icons/cg";
import { RxCross1 } from "react-icons/rx";

function Home() {
  const {userData,serverUrl,setUserData,getGeminiResponse,clearHistory}=useContext(userDataContext)
  const navigate=useNavigate()

  const [listening,setListening]=useState(false);
  const [userText,setUserText]=useState("")
  const [aiText,setAiText]=useState("")
  const [ham,setHam]=useState(false)
  const isSpeakingRef=useRef(false)
  const recongnitionRef=useRef(null)
  const isRecongnizingRef = useRef(false); 
  const synth= window.speechSynthesis


  const handleLogOut=async()=>{
    try{
     const result=await axios.get(`${serverUrl}/api/auth/logout`,{withCredentials:true})
      setUserData(null)
     navigate("/signin")
    }catch(error){
       setUserData(null)
     console.log(error)
    }
  }

  

  const startRecognition=()=>{

    if(!isSpeakingRef.current && !isRecongnizingRef.current){
      try{
          recongnitionRef.current?.start();
         console.log("Recognition requestes to start");
    }catch(error){
      if(error.name !== "InvalidStateError"){
          console.error("Start error:", error);
      }
    }}
  }

  const speak=(text)=>{
    const utterence=new SpeechSynthesisUtterance(text)
       utterence.lang= 'hi-IN';
       const voices=window.speechSynthesis.getVoices()
       const hindiVoice=voices.find(v => v.lang === 'hi-IN');
       if(hindiVoice){
        utterence.voice=hindiVoice;
       }

    isSpeakingRef.current=true
    utterence.onend=()=>{
      setAiText("")
       isSpeakingRef.current=false
       setTimeout(()=>{
       startRecognition();
    },800);
  }
  synth.cancel();
    synth.speak(utterence)
  
  }
  const handleCommand = (data) => {
  const { type, userInput, response } = data;

  speak(response);

  // 🔎 Google Search
  if (type === "google-search") {
    const query = encodeURIComponent(userInput);
    window.open(`https://www.google.com/search?q=${query}`, "_blank");
  }

  // 🎥 YouTube Search
  if (type === "youtube-search") {
    const query = encodeURIComponent(userInput);
    window.open(`https://www.youtube.com/results?search_query=${query}`, "_blank");
  }

  // ▶️ YouTube Play (direct video search)
  if (type === "youtube-play") {
    const query = encodeURIComponent(userInput);
    window.open(`https://www.youtube.com/results?search_query=${query}`, "_blank");
  }

  // 📸 Instagram
  if (type === "instagram-open") {
    window.open("https://www.instagram.com/", "_blank");
  }

  // 📘 Facebook
  if (type === "facebook-open") {
    window.open("https://www.facebook.com/", "_blank");
  }

  // 💬 WhatsApp Web
  if (type === "whatsapp-open") {
    window.open("https://web.whatsapp.com/", "_blank");
  }

  // 📰 News
  if (type === "news-show") {
    window.open("https://news.google.com/", "_blank");
  }

  // 🗺️ Google Maps
  if (type === "maps-open") {
    const query = encodeURIComponent(userInput);
    window.open(`https://www.google.com/maps/search/${query}`, "_blank");
  }

  // 🌦️ Weather
  if (type === "weather-show") {
    const query = encodeURIComponent(userInput);
    window.open(`https://www.google.com/search?q=weather+${query}`, "_blank");
  }

  // 🧮 Calculator
  if (type === "calculator-open") {
    window.open("https://www.google.com/search?q=calculator", "_blank");
  }
};

 useEffect(()=>{
  const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

    recognition.continuous = true,
    recognition.lang = "en-US";
    recognition.interimResults=false;
    

    recongnitionRef.current=recognition

    let isMounted=true;
    const startTimeOut=setTimeout(()=>{
      if(isMounted && ! isSpeakingRef.current && !isRecongnizingRef.current){
        try{
           recognition.start();
           console.log("Recognition Requested to Start");
        }catch(e){
           if(e.name !== "InvalidStateError"){
            console.error(e);
           }
        }
      }
    },1000);


   
recognition.onstart=()=>{
  console.log("Recognition started");
  isRecongnizingRef.current=true;
  setListening(true);
};

recognition.onend=()=>{
  isRecongnizingRef.current=false;
  setListening(false);
  if(isMounted && !isSpeakingRef.current){
    setTimeout(()=>{
      if (isMounted){
        try{
           recognition.start();
             console.log("Recognition restarted");
        }catch(e){
             if(e.name !== "InvalidStateError"){
              console.error(e);   }
        }
      }
    }, 1000);
  }
 
};

  recognition.onerror=(event)=>{
    console.warn("Recognition error:", event.error);
    isRecongnizingRef.current=false;
    setListening(false);
    if(event.error !== "aborted" && isMounted && ! isSpeakingRef.current){
      setTimeout(()=>{
        if(isMounted){
          try{
             recognition.start();
               console.log("Recognition restarted after error");
          }catch(e){
               if(e.name !== "InvalidStateError"){
              console.error(e);   }
          }
        }
      }, 1000);
    }
  };

  recognition.onresult=async(e)=>{
    const transcript=e.results[e.results.length-1][0].transcript.trim()
    
    if(transcript.toLowerCase().includes(userData.assistantName.toLowerCase())){
       setAiText(""); 
      setUserText(transcript);
      recognition.stop();
      isRecongnizingRef.current=false;
      setListening(false);
 
      
    

         // 🤖 AI से response लो
       const data= await getGeminiResponse(transcript);
       handleCommand(data);

       setAiText(data.response);
       setUserText("");

      setUserData((prev) => ({
      ...prev,
      history: [
        ...(prev?.history || []),
        `You: ${transcript}`,
        `AI: ${data.response}`
      ],
    }));

    }
  };

  
    const greeting =new SpeechSynthesisUtterance(`Hello ${userData.name}, waht can I help You with?`);
    greeting.lang='hi-IN';
    window.speechSynthesis.speak(greeting);
  

  return() =>{
    isMounted=false;
    clearTimeout(startTimeOut);
    recognition.stop();
    setListening(false);
    isRecongnizingRef.current=false;
  };
   
     
 },[])


//  const [time, setTime] = useState("");

// // ⏰ time update every second
// useEffect(() => {
//   const timer = setInterval(() => {
//     setTime(new Date().toLocaleTimeString());
//   }, 1000);

//   return () => clearInterval(timer);
// }, []);




  return (
    <div className='w-full h-[100vh] bg-gradient-to-t from-[black] to-[#02024e] flex justify-center items-center flex-col gap-[15px]  overflow-hidden'>
        
           {/* Hamburger menu for mobile */}
         <CgMenu className='lg:hidden text-white absolute top-[20px] right-[20px] w-[25px] h-[25px]' onClick={()=>setHam(true)} />
        
           {/* Sidebar */}
  
 <div className={`fixed top-0 w-full h-full bg-[#00000059] backdrop-blur-lg p-[20px] flex flex-col gap-[20px] items-start  ${ham ? "translate-x-0" : "translate-x-full"} transition-transform  duration-300 ease-in-out lg:hidden`}>

           <RxCross1  className='text-white absolute top-[20px] right-[20px] w-[25px] h-[25px]'onClick={()=>setHam(false)}/>
            <button className='min-w-[150px] h-[55px]  bg-white  cursor-pointer rounded-full text-black font-semibold text-[19px]' onClick={handleLogOut}>Log Out</button>
         
         <button className='min-w-[150px] h-[55px]  bg-white cursor-pointer rounded-full text-black font-semibold text-[19px] px-[20px] py-[10px]' onClick={()=>navigate("/customize")}>Customize your Assistant</button>

         <div className='w-full h-[2px] bg-gray-400'></div>
         <h1 className='text-white font-semibold text-[19px]'>History</h1>
         <div className='w-full h-[400px] gap-[20px] overflow-y-auto flex flex-col '>
         <div className='w-full h-[400px] gap-[20px] overflow-y-auto flex flex-col'>
  {userData?.history?.map((his, index) => (
    <span key={index} className='text-gray-200 text-[18px] mt-[5px]'>
      {his}
    </span>
  ))}
</div>
{userData?.history?.length >0 &&
<button
    onClick={clearHistory}
    className="mt-1  w-[200px] bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg"
  >
    Delete All Chats
  </button>}
 </div>
         </div>



      {/* Top buttons for large screens */}

      
         <button className=' block max-lg:hidden min-w-[150px] h-[55px] mt-[30px] bg-white absolute top-[20px] right-[20px]  cursor-pointer rounded-full text-black font-semibold text-[19px] z-[50] ' onClick={handleLogOut}>Log Out</button>
         
         <button className='block max-lg:hidden min-w-[150px] h-[55px] mt-[30px] bg-white absolute  top-[100px] right-[20px]  cursor-pointer rounded-full text-black font-semibold text-[19px] px-[20px] py-[10px]' onClick={()=>navigate("/customize")}>Customize your Assistant</button>


         {/* 🕘 History section */}
         {userData?.history?.length >0 &&
<div className="absolute top-[200px] right-[20px] w-[280px] lg:w-[350px] max-lg:hidden">
  <h1 className="text-white font-semibold text-[19px] mb-[10px]">History</h1>
  <div className="w-full h-[400px] gap-[10px] overflow-y-auto flex flex-col pr-2">
    {userData?.history?.map((his, index) => (
      <span
        key={index}
        className="text-gray-200 text-[16px] bg-[#ffffff14] px-3 py-2 rounded-lg"
      >
        {his}
      </span>
    ))}
  </div>
  
         
  {/* 🗑️ Delete All Chats button */}
   <button
    onClick={clearHistory}
    className="mt-1  w-[200px] bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg"
  >
    Delete All Chats
  </button>

</div>}


          {/* <h2 className="text-white text-[20px] font-bold absolute top-[210px] right-[20px] px-[20px] py-[10px]">{time}</h2> */}
          {/* Assistant image */}
      <div className='w-[220px] h-[300px] sm:w-[300px] sm:h-[400px] flex justify-center items-center overflow-hidden rounded-4xl shadow-lg'>
        <img  src={userData?.assistantImage} alt='' className='h-full object-cover'/>
      </div>
        <h1 className='text-white text-[18px] font-semibold'>I'm {userData?.assistantName}</h1>
    
        {!aiText &&  <img src={userImg} alt=''   className='w-[200px]' />}
        {aiText &&  <img src= {aiImg} alt=''   className='w-[200px]' />}
     
       <h1 className='text-white text-[18px] font-semibold text-wrap'>{userText?userText:aiText?aiText:null}</h1>
    


    </div>
  )
}

export default Home
