const express = require("express");
const router = express.Router();
const profileController = require("../controllers/profileController");

// GET customer profile
router.get("/:kunnr", profileController.getCustomerProfile);

module.exports = router;
