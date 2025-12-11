import express from 'express';
import {
    register,
    login,
    logout,
    sendVerifyOtp,
    verifyEmail,
    isAuthenticated,
    sendResetOtp,
    verifyResetOtp,
    resetPassword,
    getUserData
} from '../controllers/authController.js';

import userAuth from '../middleware/userAuth.js';

const router = express.Router();

// Auth
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);

// Verify Email
router.post('/send-verify-otp', userAuth, sendVerifyOtp);
router.post('/verify-email', userAuth, verifyEmail);

// Auth Check
router.post('/is-authenticated', userAuth, isAuthenticated);

// Reset Password
router.post('/send-reset-otp', sendResetOtp);
router.post('/verify-reset-otp', verifyResetOtp);
router.post('/reset-password', resetPassword);

// User Data
router.get('/data', userAuth, getUserData);

export default router;
