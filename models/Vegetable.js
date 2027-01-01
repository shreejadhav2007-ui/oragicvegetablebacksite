
const mongoose = require("mongoose");

const vegetableSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            required: true
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        stock: {
            type: Number,
            required: true,
            min: 0,
            default: 0
        },

        emoji: {
            type: String,
            default: "🥦"
        },

        // VEGETABLE IMAGE
        image: {
            type: String,
            default: ""
        },

        status: {
            type: String,
            default: "In Stock"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Vegetable", vegetableSchema);
