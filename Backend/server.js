// server.js
const express = require('express');
const cors = require('cors'); // Import the cors middleware
const dotenv = require('dotenv');
const loginRoutes = require('./routes/login'); // Import the login routes
const profileRoutes = require('./routes/profile');
const inqRoutes = require('./routes/inq');
const saleordRoutes = require('./routes/saleord');
const deliveryRoutes = require('./routes/delivery');
const invRoutes = require('./routes/inv');
const payageRoutes = require('./routes/payage');
const memoRoutes = require('./routes/memo');
const allsalesRoutes = require('./routes/allsale');
const invPdfRoutes = require('./routes/invpdf');
// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// =======================================================
// === UPDATED: Cors middleware is now placed first. =====
// =======================================================
app.use(cors({
  origin: 'http://localhost:4200' // Explicitly allow your Angular app
}));

// Now place your other middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api', loginRoutes);
app.use("/api/profile", profileRoutes);
app.use('/api', inqRoutes);
app.use('/api', saleordRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api', invRoutes); 
app.use('/api', payageRoutes);
app.use('/api', memoRoutes); 
app.use('/api', allsalesRoutes);
app.use('/api', invPdfRoutes);

app.get('/', (req, res) => {
  res.send('Node.js server is running and ready for SAP login validation!');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Access the login endpoint at http://localhost:${PORT}/api/login`);
});