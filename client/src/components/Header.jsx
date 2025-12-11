import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { assets } from '../assets/assets';

const Header = () => {
  const { userData } = useContext(AppContext);

  return (
    <div className="relative bg-[url('https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/hero/gradientBackground.png')] bg-cover bg-center text-center text-gray-900 min-h-[600px] flex flex-col items-center justify-center px-4 pt-32">

      {/* Hero Image */}
      <img
        src={assets.header_img}
        alt="SentinelZ Pro"
        className="w-36 h-36 rounded-full mb-6 shadow-2xl shadow-blue-200 border-4 border-white"
      />

      {/* Greeting */}
      <h4 className="flex items-center gap-2 text-2xl sm:text-3xl md:text-4xl font-semibold mb-2">
        Welcome {userData ? userData.name : 'Developer'}!
        <img className="w-8 aspect-square" src={assets.hand_wave} alt="👋" />
      </h4>

      {/* Product Title */}
      <h2 className="text-5xl md:text-6xl font-semibold max-w-5xl text-center mt-4 md:leading-[70px]">
        ParaShield - <span className=" bg-linear-to-r from-indigo-700 to-indigo-600 bg-clip-text text-transparent text-nowrap">ZeroTrust Identity Platform</span>
      </h2>

      {/* Tagline */}
      <p className="max-w-md text-center text-base my-7">
        Secure your applications with AI-powered risk-based authentication,
        adaptive MFA, blockchain audit trails, and continuous Zero-Trust
        identity verification.  
        <br />
        Protect against credential theft, device spoofing, phishing, and insider threats.
      </p>

      {/* CTA Buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        <button className="px-8 py-3 rounded-full bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-shadow shadow-lg cursor-pointer">
          Get Started
        </button>
      </div>
    </div>
  );
};

export default Header;
