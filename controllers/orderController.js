const mongoose = require("mongoose");
const Order = require("../models/Order");
const Vegetable = require("../models/Vegetable");

// ================= PLACE ORDER =================
exports.placeOrder = async (req, res) => {

    const updatedStocks = [];
    let orderSaved = false;

    try {

        const { items, total, userId } = req.body;

        // CHECK CART
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Cart is empty"
            });
        }

        // CHECK TOTAL
        if (!Number.isFinite(Number(total)) || Number(total) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid order total"
            });
        }

        // VALIDATE ITEMS
        for (const item of items) {

            if (
                !item.name ||
                !Number.isFinite(Number(item.price)) ||
                Number(item.price) < 0 ||
                !Number.isInteger(Number(item.qty)) ||
                Number(item.qty) < 1
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid order item details"
                });
            }

            if (
                !item.vegetableId ||
                !mongoose.Types.ObjectId.isValid(item.vegetableId)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Vegetable ID missing for " + item.name
                });
            }
        }

        // REDUCE STOCK
        for (const item of items) {

            const qty = Number(item.qty);

            const vegetable = await Vegetable.findOneAndUpdate(
                {
                    _id: item.vegetableId,
                    stock: { $gte: qty }
                },
                {
                    $inc: { stock: -qty }
                },
                {
                    new: true
                }
            );

            if (!vegetable) {
                throw new Error(
                    item.name + " is out of stock or stock is insufficient"
                );
            }

            updatedStocks.push({
                id: vegetable._id,
                qty: qty
            });

            vegetable.status =
                vegetable.stock === 0
                    ? "Out of Stock"
                    : vegetable.stock <= 5
                    ? "Low Stock"
                    : "In Stock";

            await vegetable.save();
        }

        // CREATE ORDER
        const orderId = "ORD" + Date.now();

        const orderData = {
            orderId: orderId,

            items: items.map(item => ({
                vegetableId: item.vegetableId,
                name: item.name,
                price: Number(item.price),
                qty: Number(item.qty),
                emoji: item.emoji || "🥦"
            })),

            total: Number(total),
            status: "Pending"
        };

        if (userId && mongoose.Types.ObjectId.isValid(userId)) {
            orderData.userId = userId;
        }

        const newOrder = new Order(orderData);

        await newOrder.save();

        orderSaved = true;

        return res.status(201).json({
            success: true,
            message: "Order placed successfully!",
            order: newOrder
        });

    } catch (error) {

        console.log("PLACE ORDER ERROR:", error);

        // RESTORE STOCK IF ORDER FAILED
        if (!orderSaved) {

            for (const item of updatedStocks) {

                try {

                    const vegetable = await Vegetable.findByIdAndUpdate(
                        item.id,
                        { $inc: { stock: item.qty } },
                        { new: true }
                    );

                    if (vegetable) {

                        vegetable.status =
                            vegetable.stock === 0
                                ? "Out of Stock"
                                : vegetable.stock <= 5
                                ? "Low Stock"
                                : "In Stock";

                        await vegetable.save();
                    }

                } catch (rollbackError) {
                    console.log("STOCK RESTORE ERROR:", rollbackError);
                }
            }
        }

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// ================= GET ALL ORDERS =================
exports.getOrders = async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.log("GET ORDERS ERROR:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ================= GET SINGLE ORDER =================
exports.getSingleOrder = async (req, res) => {
    try {
        const order = await Order.findOne({
            orderId: req.params.orderId
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        res.status(200).json({
            success: true,
            order
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};