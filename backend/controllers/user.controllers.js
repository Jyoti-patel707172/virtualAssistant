import User from "../models/user.model.js"
import uploadOnCloudinary from "../config/cloudinary.js"
import geminiRespone from "../gemini.js"
import moment from "moment";

export const getCurrentUser = async (req, res) => {
  try {
    const userId = req.userId
    const user = await User.findById(userId).select("-password")
    if (!user) {
      return res.status(400).json({ message: "user not found" })
    }
    return res.status(200).json(user)
  } catch (error) {
    return res.status(400).json({ message: "get current User error" })
  }
}

export const updateAssistant = async (req, res) => {
  try {
    const { assistantName, imageUrl } = req.body;
    let assistantImage;
    if (req.file) {
      assistantImage = await uploadOnCloudinary(req.file.path)
    } else {
      assistantImage = imageUrl
    }               
    const user = await User.findByIdAndUpdate(req.userId, { assistantName, assistantImage }, { new: true }).select("-password")
    return res.status(200).json(user)

  } catch (error) {
    return res.status(400).json({ message: "update assistant User error" })
  }
}

export const askToassistant = async (req, res) => {
  try {
    const { command } = req.body
    const user = await User.findById(req.userId);
    user.history.push(command)
    user.save()
    
    const userName = user.name;
    const assistantName = user.assistantName;
    // Gemini से call
    const result = await geminiRespone(command, assistantName, userName)
    const jsonMatch = result.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(400).json({ response: "sorry, i con't understant" })
    }
    const gemResult = JSON.parse(jsonMatch[0]);
    const type = gemResult.type

    switch (type) {
      case 'get-date':
        return res.json({
          type,
          userInput: gemResult.userInput,
          response: `current data is ${moment().format("YYYY-MM-DD")}`
        })
      case 'get-time':
        return res.json({
          type,
          userInput: gemResult.userInput,
          response: `current time is ${moment().format("hh:mm:A")}`
        })
      case 'get-day':
        return res.json({
          type,
          userInput: gemResult.userInput,
          response: `Today is ${moment().format("dddd")}`
        })
      case 'get-month':
        return res.json({
          type,
          userInput: gemResult.userInput,
          response: `Today is ${moment().format("MMMM")}`
        })
      case 'get-full-date':
        return res.json({
          type,
          userInput: gemResult.userInput,
          response: `Today is ${moment().format("dddd, Do MMMM YYYY")}`
        });
      case "general":
      case "google-search":
      case "youtube-search":
      case "youtube-play":
      case "instagram-open":
      case "facebook-open":
      case "whatsapp-open":
      case "news-show":
      case "maps-open":
      case "weather-show":
      case "calculator-open":
      return res.json({
          type,
          userInput: gemResult.userInput,
          response: gemResult.response,
        });




      case "other-show":
        return res.json({
          type,
          userInput: gemResult.userInput,
          response: "I can help with that request."
        });

        default:
    return res.status(400).json({
      type: "unknown",
      userInput: gemResult.userInput,
      response: "Sorry, I didn’t understand that."
    });
    }
     
  } catch (error) {
   return res.status(400).json({ message: "ask assistant error" })
  }
}

// 🗑️ Clear Chat History
export const clearHistory = async (req, res) => {
  try {
    const userId = req.userId; // Use userId from middleware
    await User.findByIdAndUpdate(userId, { history: [] });
    res.json({ success: true, message: "Chat history cleared!" });
  } catch (error) {
    console.error("Error clearing history:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
