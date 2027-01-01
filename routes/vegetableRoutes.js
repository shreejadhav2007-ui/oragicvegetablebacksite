
const express = require("express");
const router = express.Router();
const Vegetable = require("../models/Vegetable");

// GET ALL VEGETABLES
router.get("/", async (req, res) => {
    try {
        const vegetables = await Vegetable.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: vegetables.length,
            vegetables
        });

    } catch (error) {
        console.log("GET VEGETABLE ERROR:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ADD VEGETABLE
router.post("/", async (req, res) => {
    try {
        const {
            name,
            category,
            price,
            stock,
            emoji,
            image
        } = req.body;

        if (!name || !category || price === undefined || stock === undefined) {
            return res.status(400).json({
                success: false,
                message: "All vegetable details are required"
            });
        }

        if (
            !Number.isFinite(Number(price)) ||
            Number(price) <= 0 ||
            !Number.isFinite(Number(stock)) ||
            Number(stock) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Enter valid price and stock"
            });
        }

        const vegetable = new Vegetable({
            name,
            category,
            price: Number(price),
            stock: Number(stock),
            emoji: emoji || "🥦",
            image: image || "",
            status: Number(stock) <= 10 ? "Low Stock" : "In Stock"
        });

        await vegetable.save();

        res.status(201).json({
            success: true,
            message: "Vegetable Added Successfully",
            vegetable
        });

    } catch (error) {
        console.log("ADD VEGETABLE ERROR:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// UPDATE VEGETABLE
router.put("/:id", async (req, res) => {
    try {
        const {
            name,
            category,
            price,
            stock,
            emoji,
            image
        } = req.body;

        const vegetable = await Vegetable.findById(req.params.id);

        if (!vegetable) {
            return res.status(404).json({
                success: false,
                message: "Vegetable not found"
            });
        }

        if (name !== undefined) vegetable.name = name;
        if (category !== undefined) vegetable.category = category;
        if (price !== undefined) vegetable.price = Number(price);
        if (stock !== undefined) vegetable.stock = Number(stock);
        if (emoji !== undefined) vegetable.emoji = emoji;

        // UPDATE IMAGE ONLY WHEN NEW IMAGE IS PROVIDED
        if (image !== undefined) {
            vegetable.image = image;
        }

        if (
            !Number.isFinite(vegetable.price) ||
            vegetable.price <= 0 ||
            !Number.isFinite(vegetable.stock) ||
            vegetable.stock < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Enter valid price and stock"
            });
        }

        vegetable.status =
            vegetable.stock === 0 ? "Out of Stock" :
            vegetable.stock <= 10 ? "Low Stock" : "In Stock";

        await vegetable.save();

        res.status(200).json({
            success: true,
            message: "Vegetable Updated Successfully",
            vegetable
        });

    } catch (error) {
        console.log("UPDATE VEGETABLE ERROR:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// DELETE VEGETABLE
router.delete("/:id", async (req, res) => {
    try {
        const vegetable = await Vegetable.findByIdAndDelete(req.params.id);

        if (!vegetable) {
            return res.status(404).json({
                success: false,
                message: "Vegetable not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Vegetable Deleted Successfully"
        });

    } catch (error) {
        console.log("DELETE VEGETABLE ERROR:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
