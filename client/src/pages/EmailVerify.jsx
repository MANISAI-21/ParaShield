import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { assets } from '../assets/assets'; // ✅ Adjust path if needed

const EmailVerify = () => {
  const [otp, setOtp] = useState(new Array(6).fill(""));
  const inputsRef = useRef([]);
  const navigate = useNavigate();
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const handleChange = (e, index) => {
    const value = e.target.value.replace(/\D/g, '');
    if (!value) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (index < 5 && value) {
      inputsRef.current[index + 1].focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalOtp = otp.join('');
    if (finalOtp.length !== 6) return toast.error("Enter full 6-digit OTP");

    try {
      const { data } = await axios.post(
        `${backendUrl}/api/auth/verify-email`,
        { otp: finalOtp },
        { withCredentials: true }
      );
      if (data.success) {
        toast.success(data.message);
        navigate('/');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Verification failed");
    }
  };

  return (
    <div className='flex items-center justify-center min-h-screen bg-linear-to-br from-blue-200 to-purple-400 relative'>
      <img
        onClick={() => navigate('/')}
        src={assets.logo}
        alt="logo"
        className='absolute left-5 sm:left-20 top-5 w-28 sm:w-32 cursor-pointer'
      />

      <form
        onSubmit={handleSubmit}
        className='bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm'
      >
        <h1 className='text-white text-2xl font-semibold text-center mb-4'>Email Verify OTP</h1>
        <p className='text-center mb-6 text-indigo-300'>Enter the 6-digit code sent to your email ID.</p>

        <div className='flex justify-between mb-8'>
          {Array(6).fill(0).map((_, index) => (
            <input
              key={index}
              type="text"
              maxLength="1"
              required
              value={otp[index]}
              onChange={(e) => handleChange(e, index)}
              ref={(el) => (inputsRef.current[index] = el)}
              className='w-12 h-12 bg-[#333A5C] text-white text-center text-xl rounded-md outline-none transition duration-200 focus:ring-2 focus:ring-indigo-400 focus:scale-110'
            />
          ))}
        </div>

        <button
          type="submit"
          className='w-full py-3 bg-linear-to-r from-indigo-500 to-indigo-900 text-white rounded-full transition-transform transform hover:scale-105 active:scale-95 hover:brightness-110'
        >
          Verify email
        </button>
      </form>
    </div>
  );
};

export default EmailVerify;
