import React, { useContext } from 'react';
import ParaShield from '../assets/ParaShield.png';
import { assets } from '../assets/assets';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { toast } from 'react-toastify';
import axios from 'axios';

const Navbar = () => {
  const navigate = useNavigate();
  const { userData, backendUrl, setUserData, setIsLoggedIn } = useContext(AppContext);

  const sendVerificationOtp = async () => {
    try {
      axios.defaults.withCredentials = true;
      const { data } = await axios.post(backendUrl + '/api/auth/send-verify-otp');

      if (data.success) {
        toast.success(data.message);
        navigate('/email-verify');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  const logout = async () => {
    try {
      axios.defaults.withCredentials = true;
      const { data } = await axios.post(`${backendUrl}/api/auth/logout`);

      if (data.success) {
        setIsLoggedIn(false);
        setUserData(false);
        navigate('/');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className='w-full flex justify-between items-center p-4 sm:p-6 sm:px-24 absolute top-0 z-50'>
      <div
  className="w-40 sm:w-48 cursor-pointer"
  onClick={() => navigate('/')}
>
  <svg width="200" height="50" viewBox="0 0 250 50" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g transform="scale(1.3)">
      <path d="M41.4286 11H58L43.6883 35.1039H27.1169L41.4286 11Z" fill="#1E28FF"/>
      <path d="M26.3636 11H38.4156L24.1039 35.1039H12.0519L26.3636 11Z" fill="#5B62F6"/>
      <path d="M14.3117 11H23.3506L9.03896 35.1039H0L14.3117 11Z" fill="#8E93FF"/>
    </g>

    <text
      x="85"
      y="45"
      font-size="34"
      font-weight="600"
      font-family="Inter, Arial, sans-serif"
      fill="#3F3F3F"
    >
      ParaShield
    </text>
  </svg>
</div>


      {userData ? (
        <div className="w-8 h-8 flex justify-center items-center rounded-full bg-black text-white relative group cursor-pointer">
          {userData?.name?.[0]?.toUpperCase() || ''}
          <div className='absolute hidden group-hover:block top-0 right-0 z-50 text-black rounded pt-10'>
            <ul className='list-none m-0 p-2 bg-gray-100 text-sm shadow-lg rounded'>

              {!userData.isAccountVerified && (
                <li
                  onClick={sendVerificationOtp}
                  className='py-1 px-2 hover:bg-gray-200 cursor-pointer text-red-500'
                >
                  Verify Email
                </li>
              )}

              <li
                onClick={logout}
                className='py-1 px-2 hover:bg-gray-200 cursor-pointer pr-10'
              >
                Logout
              </li>
            </ul>
          </div>
        </div>
      ) : (
        <button
          onClick={() => navigate('/login')}
          className='flex items-center gap-2 border border-gray-500 rounded-full px-6 py-2 text-gray-800 hover:bg-gray-100 transition-all cursor-pointer'
        >
          Login <img src={assets.arrow_icon} alt="arrow" />
        </button>
      )}
    </div>
  );
};

export default Navbar;
