const express = require("express");
const analyticsController = require("../controllers/analyticsController");
const jwtMiddleware = require("../middleware/jwtMiddleware");

const router = express.Router();

router.get("/users/:id", jwtMiddleware, analyticsController.getUserAnalytics);
router.get("/users", jwtMiddleware, analyticsController.getUsersWithStats);
router.get("/tasks/search", jwtMiddleware, analyticsController.searchTasks);

module.exports = router;
