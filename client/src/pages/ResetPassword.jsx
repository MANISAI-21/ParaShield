import React, { useRef, useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const ResetPassword = () => {
  const [stage, setStage] = useState("email");
  const [email, setEmail] = useState("");
  const [otpArray, setOtpArray] = useState(new Array(6).fill(""));
  const otpRefs = useRef([]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  const navigate = useNavigate();

  



  // Auto-focus first OTP box on stage change
  useEffect(() => {
    if (stage === "otp") {
      otpRefs.current[0]?.focus();
    }
  }, [stage]);

  const sendOtp = async () => {
    if (!email) return toast.error("Email is required!");
    try {
      const res = await axios.post(`${backendUrl}/api/auth/send-reset-otp`, { email });
      if (res.data.success) {
        toast.success("OTP sent to your email");
        setStage("otp");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send OTP");
    }
  };

  const verifyOtp = async () => {
    const otp = otpArray.join("").trim();
    

  console.log("👉 Frontend: OTP to verify:", otp);  // debug

    if (otp.length < 6 || otpArray.some(d => d === "" || d == null)) {
      return toast.error("Please enter full 6-digit OTP");
    }

    try {
      const res = await axios.post(`${backendUrl}/api/auth/verify-reset-otp`, { email, otp });
      if (res.data.success) {
        toast.success("OTP Verified");
        setStage("newPassword");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid OTP");
    }
  };

  const handleReset = async () => {
    console.log("👉 Frontend: OTP to reset:", otpArray.join("").trim());  // debug

    if (!newPassword || !confirmPassword) return toast.error("Please fill all fields");
    if (newPassword !== confirmPassword) return toast.error("Passwords do not match");

    try {
      const res = await axios.post(`${backendUrl}/api/auth/reset-password`, {
        email,
        otp: otpArray.join("").trim(),
        newPassword,
      });
      if (res.data.success) {
        toast.success("Password reset successful");
        navigate("/login");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Reset failed");
    }
  };

  const handleOtpChange = (e, index) => {
    const value = e.target.value.replace(/\D/, "");

    if (!value) return;

    const newOtp = [...otpArray];
    newOtp[index] = value;
    setOtpArray(newOtp);

    if (index < 5) {
      setTimeout(() => {
        otpRefs.current[index + 1]?.focus();
      }, 10);
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otpArray[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-linear-to-br from-blue-200 to-purple-400 px-4">
      <form
        className="bg-slate-900 p-8 rounded-lg shadow-lg w-full max-w-sm text-sm"
        onSubmit={(e) => e.preventDefault()}
      >
        <h1 className="text-white text-2xl font-semibold text-center mb-4">Reset Password</h1>

        {stage === "email" && (
          <>
            <p className="text-indigo-300 mb-4 text-center">Enter your email to receive OTP</p>
            <input
              type="email"
              placeholder="Email"
              className="w-full px-4 py-2 rounded-md bg-[#333A5C] text-white outline-none focus:ring-2 ring-indigo-500 mb-4"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button
              onClick={sendOtp}
              className="w-full py-3 bg-linear-to-r from-indigo-500 to-indigo-900 text-white rounded-full hover:scale-105 hover:brightness-110 transition-transform cursor-pointer" 
            >
              Send OTP
            </button>
          </>
        )}

        {stage === "otp" && (
          <>
            <p className="text-indigo-300 mb-6 text-center">Enter the 6-digit OTP sent to your email</p>
            <div className="flex justify-between mb-6">
              {otpArray.map((val, i) => (
                <input
                  key={i}
                  type="text"
                  maxLength="1"
                  value={val}
                  onChange={(e) => handleOtpChange(e, i)}
                  onKeyDown={(e) => handleKeyDown(e, i)}
                  ref={(el) => (otpRefs.current[i] = el)}
                  className="w-12 h-12 bg-[#333A5C] text-white text-center text-xl rounded-md outline-none focus:ring-2 ring-indigo-500 transition-shadow shadow hover:shadow-indigo-400"
                />
              ))}
            </div>
            <button
              onClick={verifyOtp}
              className="w-full py-3 bg-linear-to-r from-indigo-500 to-indigo-900 text-white rounded-full hover:scale-105 hover:brightness-110 transition-transform"
            >
              Verify OTP
            </button>
          </>
        )}

        {stage === "newPassword" && (
          <>
            <p className="text-indigo-300 mb-6 text-center">Enter your new password</p>
            <input
              type="password"
              placeholder="New Password"
              className="w-full px-4 py-2 rounded-md bg-[#333A5C] text-white outline-none focus:ring-2 ring-indigo-500 mb-4"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Confirm Password"
              className="w-full px-4 py-2 rounded-md bg-[#333A5C] text-white outline-none focus:ring-2 ring-indigo-500 mb-4"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <button
              onClick={handleReset}
              className="w-full py-3 bg-linear-to-r from-indigo-500 to-indigo-900 text-white rounded-full hover:scale-105 hover:brightness-110 transition-transform"
            >
              Reset Password
            </button>
          </>
        )}
      </form>
    </div>
  );
};

export default ResetPassword;
