const express = require('express');
const router = express.Router();
const allsalesController = require('../controllers/allsaleController');

router.post('/overall-sales', allsalesController.getOverallSalesData);

module.exports = router;