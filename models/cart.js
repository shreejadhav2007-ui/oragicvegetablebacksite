
const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema({
    vegetableId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Vegetable"
    },
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    qty: {
        type: Number,
        default: 1,
        min: 1
    },
    emoji: {
        type: String,
        default: "🥦"
    }
});

const cartSchema = new mongoose.Schema({
    items: [cartItemSchema]
}, {
    timestamps: true
});

module.exports = mongoose.model("Cart", cartSchema);
