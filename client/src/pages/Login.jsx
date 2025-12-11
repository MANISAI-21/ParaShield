import React, { useState, useContext } from 'react'
import { assets } from '../assets/assets'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext.js'
import axios from 'axios'
import { toast } from 'react-toastify'

const Login = () => {
  const navigate = useNavigate()
  const { backendUrl, setIsLoggedIn, getUserData } = useContext(AppContext)

  const [state, setState] = useState('Login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const onSubmitHandler = async (e) => {
    try {
      e.preventDefault()
      axios.defaults.withCredentials = true

      if (state === 'Sign Up') {
        const { data } = await axios.post(backendUrl + '/api/auth/register', {
          name,
          email,
          password,
        })

        if (data.success) {
          setIsLoggedIn(true)
          getUserData?.()
          navigate('/')
        } else {
          toast.error(data.message)
        }
      } else {
        const { data } = await axios.post(backendUrl + '/api/auth/login', {
          email,
          password,
        })

        if (data.success) {
          setIsLoggedIn(true)
          getUserData?.()
          navigate('/')
        } else {
          toast.error(data.message)
        }
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <div className='flex items-center justify-center min-h-screen px-6 sm:px-0 bg-linear-to-br from-blue-200 to-purple-400'>
      <div
        className="absolute left-5 sm:left-20 top-5 w-40 sm:w-48 cursor-pointer"
        onClick={() => navigate('/')}
      >
        <svg
          width="200"
          height="50"
          viewBox="0 0 250 50"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g transform="scale(1.3)">
            <path d="M41.4286 11H58L43.6883 35.1039H27.1169L41.4286 11Z" fill="#1E28FF"/>
            <path d="M26.3636 11H38.4156L24.1039 35.1039H12.0519L26.3636 11Z" fill="#5B62F6"/>
            <path d="M14.3117 11H23.3506L9.03896 35.1039H0L14.3117 11Z" fill="#8E93FF"/>
          </g>
          <text
            x="85"
            y="45"
            fontSize="34"
            fontWeight="600"
            fontFamily="Inter, Arial, sans-serif"
            fill="#3F3F3F"
          >
            ParaShield
          </text>
        </svg>
      </div>

      <div className='bg-slate-900 p-10 rounded-lg shadow-lg w-full sm:w-96 text-indigo-300 text-sm'>
        <h2 className='text-3xl font-semi-bold text-white text-center mb-3'>
          {state === 'Sign Up' ? 'Create account' : 'Login'}
        </h2>
        <p className='text-center text-sm mb-6'>
          {state === 'Sign Up' ? 'Create your account' : 'Login to your account'}
        </p>

        <form onSubmit={onSubmitHandler}>
          {state === 'Sign Up' && (
            <div className='mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]'>
              <img src={assets.person_icon} alt='' />
              <input
                onChange={(e) => setName(e.target.value)}
                value={name}
                className='bg-transparent outline-none'
                type='text'
                placeholder='Full Name'
                required
              />
            </div>
          )}

          <div className='mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]'>
            <img src={assets.mail_icon} alt='' />
            <input
              onChange={(e) => setEmail(e.target.value)}
              value={email}
              className='bg-transparent outline-none'
              type='email'
              placeholder='Email ID'
              required
            />
          </div>
          <div className='mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]'>
            <img src={assets.lock_icon} alt='' />
            <input
              onChange={(e) => setPassword(e.target.value)}
              value={password}
              className='bg-transparent outline-none'
              type='password'
              placeholder='Password'
              required
            />
          </div>

          {/* Only show Forgot Password on Login */}
          {state === 'Login' && (
            <p
              onClick={() => navigate('/reset-password')}
              className='mb-4 text-indigo-500 cursor-pointer'
            >
              Forgot Password?
            </p>
          )}

          <button className='w-full py-2.5 rounded-full bg-linear-to-r from-indigo-500 to-indigo-900 text-white font-medium cursor-pointer'>
            {state}
          </button>
        </form>

        {state === 'Sign Up' ? (
          <p className='text-gray-400 text-center text-xs mt-4 cursor-pointer'>
            Already have an account?{' '}
            <span
              onClick={() => setState('Login')}
              className='text-blue-400 cursor-pointer underline'
            >
              Login here
            </span>
          </p>
        ) : (
          <p className='text-gray-400 text-center text-xs mt-4 cursor-pointer'>
            Don't have an account?{' '}
            <span
              onClick={() => setState('Sign Up')}
              className='text-blue-400 cursor-pointer underline'
            >
              Sign Up
            </span>
          </p>
        )}
      </div>
    </div>
  )
}

export default Login
