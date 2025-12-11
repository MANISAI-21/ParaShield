import userModel from '../models/userModel.js';

export const getUserData = async (req, res) => {
    try {
        const userId = req.userid; // ✅ Set by auth middleware after verifying JWT

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "User ID is missing from token"
            });
        }

        // Fetch user and return only needed fields
        const user = await userModel.findById(userId, 'name email isAccountVerified').lean();

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            userData: {
                name: user.name,
                email: user.email,
                isAccountVerified: user.isAccountVerified || false
            }
        });

    } catch (error) {
        console.error("Get User Data Error:", error);
        return res.status(500).json({
            success: false,
            message: "An error occurred while fetching user data",
            error: error.message
        });
    }
};
