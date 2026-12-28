const express = require('express');
const path = require('path');
const fs = require('fs');
const auth = require('../api/auth');
const products = require('../api/products');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API routes

// Login endpoint
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  if (auth.authenticate(username, password)) {
    const token = auth.generateToken();
    res.json({ token });
  } else {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

// Get all products (protected)
app.get('/api/products', (req, res) => {
  const token = req.headers['authorization']?.split(' ')[1];
  const result = products.getAllProducts(token);
  if (result.error) {
    return res.status(401).json(result);
  }
  res.json(result);
});

// Get product by ID (protected)
app.get('/api/products/:id', (req, res) => {
  const productId = req.params.id;
  const token = req.headers['authorization']?.split(' ')[1];
  const result = products.getProductById(productId, token);
  if (result.error) {
    return res.status(401).json(result);
  }
  res.json(result);
});

// Create new product (protected)
app.post('/api/products', (req, res) => {
  const token = req.headers['authorization']?.split(' ')[1];
  const productData = req.body;
  const result = products.createProduct(productData, token);
  if (result.error) {
    return res.status(401).json(result);
  }
  res.status(201).json(result);
});

// Update existing product (protected)
app.put('/api/products/:id', (req, res) => {
  const productId = req.params.id;
  const token = req.headers['authorization']?.split(' ')[1];
  const productData = req.body;
  const result = products.updateProduct(productId, productData, token);
  if (result.error) {
    return res.status(401).json(result);
  }
  res.json(result);
});

// Delete product (protected)
app.delete('/api/products/:id', (req, res) => {
  const productId = req.params.id;
  const token = req.headers['authorization']?.split(' ')[1];
  const result = products.deleteProduct(productId, token);
  if (result.error) {
    return res.status(401).json(result);
  }
  res.json(result);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});