const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");

// PLACE ORDER
router.post("/place", orderController.placeOrder);

// GET ALL ORDERS
router.get("/", orderController.getOrders);

// GET SINGLE ORDER
router.get("/:orderId", orderController.getSingleOrder);

module.exports = router;