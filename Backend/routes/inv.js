// routes/inv.js

const express = require('express');
const router = express.Router();
const invController = require('../controllers/invController');

router.post('/invoice-details', invController.getInvoiceDetails);

module.exports = router;