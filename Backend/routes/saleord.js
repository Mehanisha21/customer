const express = require('express');
const router = express.Router();
const saleordController = require('../controllers/saleordController');

// Define a route to get sales order data by customer number
router.post('/salesorder', saleordController.getSalesOrderData);

module.exports = router;