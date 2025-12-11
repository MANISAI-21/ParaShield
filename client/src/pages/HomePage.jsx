import React, { useContext } from 'react';
import Navbar from '../components/Navbar';
import Header from '../components/Header';
import { AppContext } from '../context/AppContext';
import { Navigate } from 'react-router-dom';

const HomePage = () => {
  const { isLoggedIn } = useContext(AppContext);

  if (!isLoggedIn) return <Navigate to="/login" />;

  return (
    <div className='flex flex-col items-center justify-center min-h-screen bg-[url("/bg_img.png")] bg-cover bg-center'>
      <Navbar />
      <Header />
    </div>
  );
};

export default HomePage;
