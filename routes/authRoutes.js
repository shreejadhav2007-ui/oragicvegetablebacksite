
const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

// IMPORTANT: Import User Model
const User = require("../models/user");

console.log("AUTH ROUTES FILE LOADED");

// TEST API
router.get("/test", (req, res) => {
    res.status(200).send("Auth Route Working Successfully!");
});

// ================= SIGNUP API =================

router.post("/signup", async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: "Username and password required"
            });
        }

        const cleanUsername = username.trim();

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters"
            });
        }

        const oldUser = await User.findOne({
            username: cleanUsername
        });

        if (oldUser) {
            return res.status(409).json({
                success: false,
                message: "Username already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            username: cleanUsername,
            password: hashedPassword,
            role: "user",
            isBlocked: false
        });

        await newUser.save();

        return res.status(201).json({
            success: true,
            message: "Signup successful! Now login."
        });

    } catch (error) {
        console.log("SIGNUP ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ================= LOGIN API =================

router.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: "Username and password required"
            });
        }

        const user = await User.findOne({
            username: username.trim()
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found. Please Signup first."
            });
        }

        if (user.isBlocked === true) {
            return res.status(403).json({
                success: false,
                message: "Your account is blocked by Admin."
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Incorrect password!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Login Successful!",
            user: {
                id: user._id,
                username: user.username,
                role: user.role
            }
        });

    } catch (error) {
        console.log("LOGIN ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ================= GET ALL USERS =================

router.get("/users", async (req, res) => {
    try {
        const users = await User.find({
            role: "user"
        }).select("-password");

        return res.status(200).json({
            success: true,
            count: users.length,
            users: users
        });

    } catch (error) {
        console.log("GET USERS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ================= BLOCK / UNBLOCK USER =================

router.put("/block/:id", async (req, res) => {
    try {
        const userId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid User ID"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        user.isBlocked = !user.isBlocked;

        await user.save();

        return res.status(200).json({
            success: true,
            message: user.isBlocked
                ? "User Blocked Successfully"
                : "User Unblocked Successfully",
            user: {
                _id: user._id,
                username: user.username,
                role: user.role,
                isBlocked: user.isBlocked
            }
        });

    } catch (error) {
        console.log("BLOCK USER ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
