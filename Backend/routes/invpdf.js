// routes/invpdf.js
const express = require('express');
const router = express.Router();
const invpdfController = require('../controllers/invpdfController');

console.log('invpdfController:', invpdfController); // Add this line
console.log('Type of invpdfController.getInvoicePdf:', typeof invpdfController.getInvoicePdf); // And this line

router.get('/get-invoice-pdf', invpdfController.getInvoicePdf);

module.exports = router;