
const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
    {
        orderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
            required: true
        },

        paymentMethod: {
            type: String,
            enum: ["UPI", "Card", "COD"],
            required: true
        },

        paymentApp: {
            type: String,
            default: ""
        },

        amount: {
            type: Number,
            required: true,
            min: 1
        },

        paymentStatus: {
            type: String,
            enum: ["Pending", "Success", "Failed"],
            default: "Pending"
        },

        paymentDate: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Payment", paymentSchema);
