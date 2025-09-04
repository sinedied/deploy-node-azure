const express = require('express');
const path = require('path');

// Configurable static files location
const STATIC_FILES_DIR = 'dist';

const app = express();
const port = process.env.FUNCTIONS_CUSTOMHANDLER_PORT || process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, STATIC_FILES_DIR)));

// Handle SPA routing - serve index.html for all non-static routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, STATIC_FILES_DIR, 'index.html'));
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
  console.log(`Serving static files from: ${path.join(__dirname, STATIC_FILES_DIR)}`);
});
