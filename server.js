const path = require('path');
const express = require('express');
const cors = require('cors');
const api = require('./routes/api');

const app = express();
const port = process.env.PORT || 4001;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static files from html folder
app.use(express.static(path.join(__dirname, 'html')));

// API routes
app.use('/api', api);

// Fallback for HTML pages
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'html', 'dashboard.html'));
});

app.listen(port, () => {
  console.log(`Mayondo Wood backend running on http://localhost:${port}`);
});
