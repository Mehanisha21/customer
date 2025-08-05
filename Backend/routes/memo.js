// routes/memo.js
const express = require('express');
const router = express.Router();
const memoController = require('../controllers/memoController');

// Define a POST route for fetching credit/debit memo data by customer number
// Angular will send IvKunnr in the request body
router.post('/memo', memoController.getMemoData);

module.exports = router;