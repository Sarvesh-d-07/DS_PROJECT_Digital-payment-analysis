// Import required packages
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

const app = express();
const PORT = 3000;

// Enable CORS so frontend can call backend APIs
app.use(cors());

/**
 * Reads CSV file and returns all rows as an array of objects.
 * We use this helper in each API endpoint.
 */
function loadCSVData() {
  return new Promise((resolve, reject) => {
    const results = [];
    const csvPath = path.join(__dirname, 'data.csv');

    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row) => results.push(row))
      .on('end', () => resolve(results))
      .on('error', (error) => reject(error));
  });
}

/**
 * GET /api/payment-method-usage
 * Returns how many times each payment method is used.
 */
app.get('/api/payment-method-usage', async (req, res) => {
  try {
    const data = await loadCSVData();
    const counts = {};

    data.forEach((row) => {
      const method = row.payment_method;
      counts[method] = (counts[method] || 0) + 1;
    });

    res.json(counts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to process payment method usage data.' });
  }
});

/**
 * GET /api/time-of-day
 * Returns transaction counts grouped by time_of_day.
 */
app.get('/api/time-of-day', async (req, res) => {
  try {
    const data = await loadCSVData();
    const counts = {};

    data.forEach((row) => {
      const time = row.time_of_day;
      counts[time] = (counts[time] || 0) + 1;
    });

    res.json(counts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to process time of day data.' });
  }
});

/**
 * GET /api/failures
 * Returns failure reason counts for failed transactions only.
 */
app.get('/api/failures', async (req, res) => {
  try {
    const data = await loadCSVData();
    const counts = {};

    data.forEach((row) => {
      if (row.status === 'Failed') {
        const reason = row.failure_reason;
        counts[reason] = (counts[reason] || 0) + 1;
      }
    });

    res.json(counts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to process failure data.' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
