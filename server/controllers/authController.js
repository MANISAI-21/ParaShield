import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import UserModel from '../models/userModel.js';
import transporter from '../config/nodemailer.js';

// ========================
// Common Cookie Options
// ========================
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

// ========================
// Helper: Generate Secure OTP
// ========================
const generateOtp = () => String(crypto.randomInt(100000, 999999));

// ========================
// Helper: Hash OTP (Optional)
// ========================
const hashOtp = (otp) =>
    crypto.createHash('sha256').update(otp).digest('hex');

// ========================
// Register Controller
// ========================
export const register = async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ success: false, message: "All fields are required" });
    }

    try {
        const existingUser = await UserModel.findOne({ email });

        if (existingUser) {
            return res.status(400).json({ success: false, message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new UserModel({ name, email, password: hashedPassword });
        await user.save();

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.cookie('token', token, cookieOptions);

        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: email,
            subject: "Welcome to Our Service",
            text: `Hello ${name},\n\nThank you for registering! Your account has been created with email ID: ${email}.\n\nBest regards,\nDP NETHA.`
        };

        try {
            await transporter.sendMail(mailOptions);
        } catch (mailErr) {
            console.error("Mail Error (Register):", mailErr.message);
        }

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            token
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ========================
// Login Controller
// ========================
export const login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, message: "All fields are required" });
    }

    try {
        const user = await UserModel.findOne({ email });

        if (!user) {
            return res.status(400).json({ success: false, message: "Invalid email or password" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: "Invalid email or password" });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.cookie('token', token, cookieOptions);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ========================
// Logout Controller
// ========================
export const logout = (req, res) => {
    try {
        res.clearCookie('token', cookieOptions);
        return res.status(200).json({ success: true, message: "Logout successful" });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ========================
// Send Verification OTP
// ========================
export const sendVerifyOtp = async (req, res) => {
    try {
        const user = req.user;

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if (user.isAccountVerified) {
            return res.status(400).json({ success: false, message: "Account already verified" });
        }

        const otp = generateOtp();
        const hashed = hashOtp(otp);
        user.verifyOtp = hashed;
        user.verifyOtpExpires = Date.now() + 24 * 60 * 60 * 1000;

        await user.save();

        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: "Account Verification OTP",
            text: `Your OTP for account verification is ${otp}. It is valid for 24 hours.\n\nBest regards,\nDP NETHA.`
        };

        try {
            await transporter.sendMail(mailOptions);
        } catch (mailErr) {
            console.error("Mail Error (Verify OTP):", mailErr.message);
        }

        res.status(200).json({ success: true, message: "OTP sent to your email" });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ========================
// Verify Email
// ========================
export const verifyEmail = async (req, res) => {
    const { otp } = req.body;

    if (!otp) {
        return res.status(400).json({ success: false, message: "OTP is required" });
    }

    try {
        const userId = req.user?._id || req.userid;

        if (!userId) {
            return res.status(401).json({ success: false, message: "Unauthorized: No user ID found" });
        }

        const user = await UserModel.findById(userId).select('+verifyOtp +verifyOtpExpires');

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if (user.verifyOtpExpires < Date.now()) {
            user.verifyOtp = '';
            user.verifyOtpExpires = undefined;
            await user.save();
            return res.status(400).json({ success: false, message: "OTP expired" });
        }

        if (hashOtp(otp) !== user.verifyOtp) {
            return res.status(400).json({ success: false, message: "Invalid OTP" });
        }

        user.isAccountVerified = true;
        user.verifyOtp = '';
        user.verifyOtpExpires = undefined;

        await user.save();

        res.status(200).json({ success: true, message: "Account verified successfully" });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ========================
// Send Reset Password OTP
// ========================
export const sendResetOtp = async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ success: false, message: "Email is required" });
    }

    try {
        const user = await UserModel.findOne({ email });

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const otp = generateOtp();
        const hashed = hashOtp(otp);
        user.resetOtp = hashed;
        user.resetOtpExpires = Date.now() + 15 * 60 * 1000;

        await user.save();

        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: "Password Reset OTP",
            text: `Your OTP for password reset is ${otp}. It is valid for 15 minutes.`
        };

        try {
            await transporter.sendMail(mailOptions);
        } catch (mailErr) {
            console.error("Mail Error (Reset OTP):", mailErr.message);
        }

        return res.status(200).json({ success: true, message: "OTP sent to your email" });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ========================
// Verify Reset OTP
// ========================
export const verifyResetOtp = async (req, res) => {
    const { email, otp } = req.body;

    if (!email || !otp) {
        return res.status(400).json({ success: false, message: "Email and OTP are required" });
    }

    try {
        const user = await UserModel.findOne({ email }).select('+resetOtp +resetOtpExpires');

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if (user.resetOtpExpires < Date.now()) {
            user.resetOtp = '';
            user.resetOtpExpires = undefined;
            await user.save();
            return res.status(400).json({ success: false, message: "OTP expired" });
        }

        if (hashOtp(otp) !== user.resetOtp) {
            return res.status(400).json({ success: false, message: "Invalid OTP" });
        }

        return res.status(200).json({ success: true, message: "OTP verified successfully" });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ========================
// Final Step: Reset Password
// ========================
export const resetPassword = async (req, res) => {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
        return res.status(400).json({ success: false, message: "All fields are required" });
    }

    try {
        const user = await UserModel.findOne({ email }).select('+resetOtp +resetOtpExpires');

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if (user.resetOtpExpires < Date.now()) {
            user.resetOtp = '';
            user.resetOtpExpires = undefined;
            await user.save();
            return res.status(400).json({ success: false, message: "OTP expired" });
        }

        if (hashOtp(otp) !== user.resetOtp) {
            return res.status(400).json({ success: false, message: "Invalid OTP" });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        user.resetOtp = '';
        user.resetOtpExpires = undefined;

        await user.save();

        return res.status(200).json({ success: true, message: "Password has been reset successfully" });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ========================
// Get User Data
// ========================
export const getUserData = async (req, res) => {
    try {
        const user = req.user;

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        res.status(200).json({
            success: true,
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                isAccountVerified: user.isAccountVerified
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ========================
// Check if Authenticated
// ========================
export const isAuthenticated = (req, res) => {
    try {
        return res.status(200).json({ success: true });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
