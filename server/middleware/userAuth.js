import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

const userAuth = async (req, res, next) => {
    try {
        const token = req.cookies?.token;

        if (!token) {
            console.warn("⚠️ No token found in cookies");
            return res.status(401).json({
                success: false,
                message: "Unauthorized: Please login again."
            });
        }

        // Verify JWT
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (!decoded || !decoded.id) {
            console.warn("⚠️ Token decoded but missing user ID");
            return res.status(401).json({
                success: false,
                message: "Invalid token. Please login again."
            });
        }

        // Fetch user from DB
        const user = await User.findById(decoded.id).select('-password');
        if (!user) {
            console.warn("⚠️ No user found for ID:", decoded.id);
            return res.status(401).json({
                success: false,
                message: "User not found. Account may have been deleted."
            });
        }

        // Attach user to request
        req.user = user;          // Full user object (safe to use in routes)
        req.userid = user._id;    // Convenience for legacy code

        next();
    } catch (error) {
        console.error("❌ Auth Middleware Error:", error.message);
        return res.status(401).json({
            success: false,
            message: "Invalid or expired session. Please login again."
        });
    }
};

export default userAuth;
