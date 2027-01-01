const Feedback = require("../models/Feedback");

// ================= GET ALL FEEDBACK =================
exports.getFeedbacks = async (req, res) => {
    try {
        const feedbacks = await Feedback.find().sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            count: feedbacks.length,
            feedbacks
        });

    } catch (error) {
        console.log("GET FEEDBACK ERROR:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ================= ADD FEEDBACK =================
exports.addFeedback = async (req, res) => {
    try {
        const { name, place, star, text } = req.body;

        if (!name || !text || !star) {
            return res.status(400).json({
                success: false,
                message: "Please fill all fields"
            });
        }

        const feedback = new Feedback({
            name,
            place,
            star,
            text
        });

        await feedback.save();

        res.status(201).json({
            success: true,
            message: "Feedback Saved Successfully!",
            feedback
        });

    } catch (error) {
        console.log("SAVE FEEDBACK ERROR:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};