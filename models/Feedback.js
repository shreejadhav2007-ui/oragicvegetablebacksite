
const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        place: {
            type: String,
            default: "Solapur"
        },
        star: {
            type: Number,
            required: true,
            min: 1,
            max: 5
        },
        text: {
            type: String,
            required: true,
            trim: true
        },
        img: {
            type: String,
            default: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Feedback", feedbackSchema);
