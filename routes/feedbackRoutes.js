const express = require("express");
const router = express.Router();
const feedbackController = require("../controllers/feedbackcontroller");

console.log("FEEDBACK ROUTES MOUNTED SUCCESSFULLY");

// GET ALL FEEDBACK
router.get("/", feedbackController.getFeedbacks);

// ADD FEEDBACK
router.post("/add", feedbackController.addFeedback);

module.exports = router;