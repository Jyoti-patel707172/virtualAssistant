import React, { useState, useContext } from "react";
import bg from "../assets/authBg.jpg";
import { IoMdEye } from "react-icons/io";
import { IoEyeOff } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { userDataContext } from "../context/UserContext";
import axios from "axios";

function SignIn() {
  const [showPassword, setShowPassword] = useState(false);
  const { serverUrl, setUserData } = useContext(userDataContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  // Handle login
  const handleSignIn = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);

    try {
      const result = await axios.post(
        `${serverUrl}/api/auth/signin`,
        { email, password },
        { withCredentials: true }
      );

      setUserData(result.data); // save user context
      setLoading(false);
      navigate("/"); // redirect to home
    } catch (error) {
      console.error(error);
      setUserData(null);
      setLoading(false);
      setErr(error?.response?.data?.message || "Something went wrong!");
    }
  };

  return (
    <div
      className="w-full h-screen bg-contain bg-center flex justify-center items-center"
      style={{ backgroundImage: `url(${bg})` }}
    >
      <form
        className="w-[90%] h-[600px] max-w-[500px] bg-[#00000065] backdrop-blur shadow-lg shadow-blue-950 flex flex-col items-center justify-center gap-[20px] px-[20px] rounded-2xl"
        onSubmit={handleSignIn}
      >
        <h1 className="text-white text-[30px] font-semibold mb-[30px]">
          Sign In to <span className="text-blue-400">Virtual Assistant</span>
        </h1>

        {/* Email Input */}
        <input
          type="email"
          name="email"
          placeholder="Email"
          autoComplete="email"
          className="w-full h-[60px] outline-none border-2 border-white bg-transparent text-white placeholder-gray-300 py-[10px] px-[20px] rounded-full text-[18px]"
          required
          onChange={(e) => setEmail(e.target.value)}
          value={email}
        />

        {/* Password Input */}
        <div className="w-full h-[60px] border-2 border-white bg-transparent text-white rounded-full text-[18px] relative">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Password"
            autoComplete="current-password"
            className="w-full h-full outline-none bg-transparent placeholder-gray-300 py-[10px] px-[20px] rounded-full"
            required
            onChange={(e) => setPassword(e.target.value)}
            value={password}
          />

          {!showPassword && (
            <IoMdEye
              className="absolute top-[18px] right-[20px] text-[white] w-[25px] h-[25px] cursor-pointer"
              onClick={() => setShowPassword(true)}
            />
          )}

          {showPassword && (
            <IoEyeOff
              className="absolute top-[18px] right-[20px] text-[white] w-[25px] h-[25px] cursor-pointer"
              onClick={() => setShowPassword(false)}
            />
          )}
        </div>

        {/* Error Message */}
        {err && (
          <p className="text-red-500 text-[17px] font-medium text-center">
            {err}
          </p>
        )}

        {/* Submit Button */}
        <button
          className="min-w-[150px] h-[55px] mt-[30px] bg-white rounded-full text-black font-semibold text-[19px] hover:bg-gray-200 transition"
          disabled={loading}
        >
          {loading ? "Loading..." : "Sign In"}
        </button>

        {/* Redirect to Sign Up */}
        <p
          className="text-[white] text-[18px] cursor-pointer mt-4"
          onClick={() => navigate("/signup")}
        >
          Don’t have an account?{" "}
          <span className="text-blue-400">Sign Up</span>
        </p>
      </form>
    </div>
  );
}

export default SignIn;