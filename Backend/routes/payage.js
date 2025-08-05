const express = require('express');
const { getPayageData } = require('../controllers/payageController');

const router = express.Router();

// Define the route for fetching payage data
router.post('/payage', getPayageData); // Using POST as your SAP RFC likely expects a body

module.exports = router;