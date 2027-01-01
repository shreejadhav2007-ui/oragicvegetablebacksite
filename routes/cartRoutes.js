
const express = require("express");
const router = express.Router();

const Cart = require("../models/Cart");
const Vegetable = require("../models/Vegetable");

// GET CART
router.get("/", async (req, res) => {
    try {
        let cart = await Cart.findOne();

        if (!cart) {
            cart = await Cart.create({ items: [] });
        }

        await cart.populate("items.vegetableId");

        const safeItems = cart.items.map(item => ({
            _id: item._id,
            vegetableId: item.vegetableId?._id || null,
            name: item.name,
            price: item.price,
            qty: item.qty,
            emoji: item.emoji
        }));

        res.status(200).json({
            success: true,
            cart: {
                _id: cart._id,
                items: safeItems
            }
        });

    } catch (error) {
        console.log("GET CART ERROR:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ADD TO CART
router.post("/add", async (req, res) => {
    try {
        const { vegetableId, qty } = req.body;

        if (!vegetableId) {
            return res.status(400).json({
                success: false,
                message: "Vegetable ID is required"
            });
        }

        const vegetable = await Vegetable.findById(vegetableId);

        if (!vegetable) {
            return res.status(404).json({
                success: false,
                message: "Vegetable not found"
            });
        }

        let cart = await Cart.findOne();

        if (!cart) {
            cart = await Cart.create({ items: [] });
        }

        const existingItem = cart.items.find(
            item => item.vegetableId &&
            item.vegetableId.toString() === vegetableId
        );

        const quantity = Math.max(1, Number(qty) || 1);

        if (existingItem) {
            existingItem.qty += quantity;
        } else {
            cart.items.push({
                vegetableId: vegetable._id,
                name: vegetable.name,
                price: vegetable.price,
                qty: quantity,
                emoji: vegetable.emoji || "🥦"
            });
        }

        await cart.save();

        res.status(200).json({
            success: true,
            message: "Added to cart successfully",
            cart
        });

    } catch (error) {
        console.log("ADD TO CART ERROR:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// REMOVE FROM CART
router.delete("/remove/:itemId", async (req, res) => {
    try {
        const { itemId } = req.params;

        const cart = await Cart.findOne();

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        const item = cart.items.id(itemId);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found"
            });
        }

        item.deleteOne();
        await cart.save();

        res.status(200).json({
            success: true,
            message: "Item removed successfully",
            cart
        });

    } catch (error) {
        console.log("REMOVE CART ERROR:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
