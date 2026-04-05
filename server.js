require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose'); // Kept specifically for the temporary mock user route
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./src/docs/swagger');

// Import Database Configuration
const connectDB = require('./src/config/db');

// Import Routes
const transactionRoutes = require('./src/routes/transactionRoutes');

// Import Global Error Handler
const errorHandler = require('./src/middlewares/errorHandler');

// Initialize the Express app
const app = express();

// ==========================================
// 1. Global Middlewares
// ==========================================
app.use(helmet()); 
app.use(cors()); 
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));


// TEMPORARY ROUTE FOR POSTMAN TESTING (Remove before submission)
const { generateToken } = require('./src/utils/jwtHelper');

app.get('/api/test-token/:role', (req, res) => {
  const role = req.params.role; // 'Admin', 'Analyst', or 'Viewer'
  // Mocking a user object
  const mockUser = {
    _id: new mongoose.Types.ObjectId(), // Generates a random valid Mongo ID
    role: role
  };
  
  const token = generateToken(mockUser);
  res.json({ role: role, token: token });
});


// ==========================================
// 2. API Routes
// ==========================================
// Mount Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: "Finance Dashboard API Docs"
}));

// A simple health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'success', message: 'API is running smoothly.' });
});

// Mount the core business routes
app.use('/api/transactions', transactionRoutes); 


// ==========================================
// 3. Fallback Route & Error Handling
// ==========================================
// Handle 404 for undefined routes
app.use((req, res, next) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global Error Handling Middleware (Must be the last middleware)
app.use(errorHandler);


// ==========================================
// 4. Database Connection & Server Boot
// ==========================================
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // 1. Connect to the database first
  await connectDB();

  // 2. Once connected, start listening for requests
  app.listen(PORT, () => {
    console.log(`🚀 Server is running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
};

// Execute the boot sequence
startServer();