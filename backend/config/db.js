import mongoose from "mongoose"

const connectDB=async()=>{
  try{
    await mongoose.connect(process.env.MONGODB_URL)
    console.log("db Connection")
  }catch(error){
      console.log(error)
  }
}
export default connectDB