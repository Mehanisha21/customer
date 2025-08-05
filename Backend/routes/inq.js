const express = require('express');
const router = express.Router();
const inquiryController = require('../controllers/inquiryController');

// Define a route to get inquiry data by customer number
router.post('/inquiry', inquiryController.getInquiryData);

module.exports = router;