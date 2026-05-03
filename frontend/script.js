const API_BASE_URL = 'http://localhost:3000/api';

/**
 * Utility to find key with highest value in an object.
 */
function getTopCategory(dataObject) {
  let topKey = null;
  let topValue = -Infinity;

  Object.entries(dataObject).forEach(([key, value]) => {
    if (value > topValue) {
      topValue = value;
      topKey = key;
    }
  });

  return topKey;
}

/**
 * Creates all charts and insights once data is loaded.
 */
async function initializeDashboard() {
  try {
    const [methodRes, timeRes, failRes] = await Promise.all([
      fetch(`${API_BASE_URL}/payment-method-usage`),
      fetch(`${API_BASE_URL}/time-of-day`),
      fetch(`${API_BASE_URL}/failures`)
    ]);

    const paymentMethodData = await methodRes.json();
    const timeOfDayData = await timeRes.json();
    const failureData = await failRes.json();

    // Payment Method Usage Bar Chart
    new Chart(document.getElementById('paymentMethodChart'), {
      type: 'bar',
      data: {
        labels: Object.keys(paymentMethodData),
        datasets: [{
          label: 'Transactions',
          data: Object.values(paymentMethodData),
          backgroundColor: 'rgba(148, 246, 219, 0.75)', borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        scales: {
          x: { ticks: { color: '#c8d2e0' }, grid: { color: 'rgba(255,255,255,0.06)' } },
          y: { ticks: { color: '#c8d2e0' }, grid: { color: 'rgba(255,255,255,0.06)' } }
        },
        plugins: { legend: { display: false } }
      }
    });

    // Time of Day Bar Chart
    new Chart(document.getElementById('timeOfDayChart'), {
      type: 'bar',
      data: {
        labels: Object.keys(timeOfDayData),
        datasets: [{
          label: 'Transactions',
          data: Object.values(timeOfDayData),
          backgroundColor: 'rgba(157, 179, 255, 0.78)', borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        scales: {
          x: { ticks: { color: '#c8d2e0' }, grid: { color: 'rgba(255,255,255,0.06)' } },
          y: { ticks: { color: '#c8d2e0' }, grid: { color: 'rgba(255,255,255,0.06)' } }
        },
        plugins: { legend: { display: false } }
      }
    });

    // Failure Reason Pie Chart
    new Chart(document.getElementById('failureChart'), {
      type: 'pie',
      data: {
        labels: Object.keys(failureData),
        datasets: [{
          label: 'Failure Reasons',
          data: Object.values(failureData),
          backgroundColor: ['rgba(255, 120, 142, 0.86)', 'rgba(148, 246, 219, 0.86)', 'rgba(157, 179, 255, 0.84)']
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { labels: { color: '#d7dfeb' } } }
      }
    });

    // Auto-generated insights
    const topMethod = getTopCategory(paymentMethodData);
    const topTime = getTopCategory(timeOfDayData);
    const topFailure = getTopCategory(failureData);

    const insights = [
      `${topMethod} is the most used payment method.`,
      `Most transactions happen during the ${topTime.toLowerCase()}.`,
      `${topFailure} is the main cause of failed transactions.`,
      'Digital payments show usage across all times of the day, indicating strong adoption.'
    ];

    const insightsList = document.getElementById('insightsList');
    insights.forEach((insight) => {
      const li = document.createElement('li');
      li.textContent = insight;
      insightsList.appendChild(li);
    });
  } catch (error) {
    console.error('Error loading dashboard data:', error);
    alert('Could not load data. Please ensure backend server is running on port 3000.');
  }
}

initializeDashboard();
