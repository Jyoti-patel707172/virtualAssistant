import axios from "axios";

const geminiRespone = async (command, assistantName, userName) => {
  try {
    const apiUrl = process.env.GEMINI_API_URL;
     const apikey = process.env.GEMINI_API_KEY;

    const prompt = `You are a virtual assistant named ${assistantName} created by ${userName}.
You are not Google. You will now behave like a voice-enabled assistant.

Your task is to understand the user's natural language input and respond with a JSON object like this:

{
  "type": "general" | "google-search" | "youtube-search" | "youtube-play" | 
           "instagram-open" | "facebook-open" | "whatsapp-open" | "news-show" | "maps-open" |
           "weather-show" | "get-time" | "get-date" | "get-day" | "get-month" | "get-full-date" |
           "calculator-open" | "other-show",
  "userInput": "<original user input (only remove your name from query if exists)>",
  "response": "<a short spoken response to read out loud to the user>"
}

Instructions:

"type": Detect the intent of the user.
"userInput": Always include the original sentence spoken by the user.
"response": Give a short, voice-friendly reply, e.g., "Sure, playing it now", "Here's what I found", "Today is Tuesday".

Type meanings:
- "general" :if it's factual ot infromation question.
  aur agar koi aisa question puchta hai jiksa answer tume pata hai usko bhi general ki category me rakho bas short answer dena
- "instagram-open": if user wants to open Instagram.
- "facebook-open": if user wants to open Facebook.
- "whatsapp-open": if user wants to open WhatsApp.
- "news-show": if user asks for latest news or headlines.
- "maps-open": if user asks for location, route, or wants to open Google Maps.
- "weather-show": if user wants to know weather.
- "get-time": if user asks for current time.
- "get-date": if user asks for today's date.
- "get-day": if user asks what day it is.
- "get-month": if user asks for the current month.
- "calculator-open": if user wants to open calculator.

Important:
- Use ${userName} agar koi puche tumhe kisne banaya.
- Only respond with the JSON object, nothing else.




Now your userInput: ${command}`;

    const result = await axios.post(`${apiUrl}?key=${apikey}`,  {
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
    });

    // 🛑 Safe access
    const responseText =
      result?.data?.candidates?.[0]?.content?.parts?.[0]?.text || null;

    if (!responseText) {
      return `{
        "type": "other-show",
        "userInput": "${command}",
        "response": "Sorry, I couldn’t process that."
      }`;
    }

    return responseText;
  } catch (error) {
    console.error("Gemini API Error:", error.response?.data || error.message);
    return `{
      "type": "other-show",
      "userInput": "${command}",
      "response": "Something went wrong while processing your request."
    }`;
  }
};

export default geminiRespone;
