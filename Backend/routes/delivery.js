const express = require('express');
const router = express.Router();
const deliveryController = require('../controllers/deliveryController');

// Route to get delivery list by customer number
router.post('/list', deliveryController.getDeliveryList);

module.exports = router;