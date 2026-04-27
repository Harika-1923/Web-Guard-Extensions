// Dashboard JavaScript - Load and display daily privacy report
// This script runs in the dashboard context and loads data from the service worker

document.addEventListener('DOMContentLoaded', async () => {
  try {
    // Load all dashboard data
    await loadDashboardData();
    setupEventListeners();
  } catch (error) {
    console.error('Dashboard error:', error);
    showError('Failed to load dashboard data: ' + error.message);
  }
});

// Load all dashboard data
async function loadDashboardData() {
  try {
    // Get daily report and history from service worker
    const reportData = await sendMessageToServiceWorker({
      type: 'GET_DAILY_REPORT'
    });

    if (reportData && reportData.daily) {
      displayDailyStats(reportData.daily);
      displayTrendChart(reportData.sevenDayHistory || []);
    }

    // Get full analysis history
    const history = await sendMessageToServiceWorker({
      type: 'GET_HISTORY'
    });

    if (history && history.length > 0) {
      displayRecentAnalyses(history);
      displayRiskDistribution(history);
    } else {
      document.getElementById('recent-list').innerHTML = '<p class="no-data">No sites analyzed yet. Start browsing with WebGuard!</p>';
    }
  } catch (error) {
    console.error('Error loading data:', error);
    throw error;
  }
}

// Send message to service worker with promise wrapper
function sendMessageToServiceWorker(message) {
  return new Promise((resolve, reject) => {
    try {
      chrome.runtime.sendMessage(message, (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          resolve(response);
        }
      });
    } catch (error) {
      reject(error);
    }
  });
}

// Display daily statistics
function displayDailyStats(dailyReport) {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  document.getElementById('report-date').innerText = today;

  document.getElementById('stat-visits').innerText = dailyReport.visits || 0;
  document.getElementById('stat-average').innerText = (dailyReport.averageScore || 0).toFixed(0);
  document.getElementById('stat-risky').innerText = dailyReport.riskySites || 0;

  const httpsCount = dailyReport.secureVsInsecure?.https || 0;
  const totalCount = dailyReport.visits || 0;
  document.getElementById('stat-secure').innerText = `${httpsCount}/${totalCount}`;

  document.getElementById('total-trackers').innerText = dailyReport.trackerCount || 0;
  document.getElementById('total-cookies').innerText = dailyReport.cookieCount || 0;
}

// Display 7-day trend chart
function displayTrendChart(sevenDayHistory) {
  const container = document.getElementById('chart-container');
  container.innerHTML = '';

  if (!sevenDayHistory || sevenDayHistory.length === 0) {
    container.innerHTML = '<div class="chart-placeholder">No data available</div>';
    return;
  }

  // Create simple bar chart
  let html = '<div class="simple-chart">';

  sevenDayHistory.forEach(day => {
    if (!day || day.avgScore === undefined) return;
    
    const date = new Date(day.date);
    const dayLabel = date.toLocaleDateString('en-US', { weekday: 'short' });
    const height = Math.min(day.avgScore, 100);
    const heightPx = height * 2;

    html += `
      <div class="chart-bar-wrapper">
        <div class="tooltip">${day.avgScore}/100</div>
        <div class="chart-bar" style="height: ${heightPx}px;" title="${dayLabel}: ${day.avgScore}"></div>
        <span class="chart-label">${dayLabel}</span>
      </div>
    `;
  });

  html += '</div>';
  container.innerHTML = html;
}

// Display recent site analyses
function displayRecentAnalyses(history) {
  const recentList = document.getElementById('recent-list');
  recentList.innerHTML = '';

  // Show last 10 analyses
  const recent = history.slice(0, 10);

  if (recent.length === 0) {
    recentList.innerHTML = '<p class="no-data">No sites analyzed yet.</p>';
    return;
  }

  recent.forEach(site => {
    try {
      const date = new Date(site.analysisDate);
      const timeStr = date.toLocaleTimeString();
      const riskClass = getRiskClass(site.score);
      const domain = new URL(site.url).hostname;

      const html = `
        <div class="recent-item risk-${riskClass}">
          <div class="recent-info">
            <a href="${escapeHtml(site.url)}" target="_blank" class="site-title">${escapeHtml(site.title || domain)}</a>
            <p class="site-domain">${escapeHtml(domain)}</p>
            <p class="analysis-time">${timeStr}</p>
          </div>
          <div class="recent-score">
            <span class="score-value">${site.score}</span>
            <span class="score-label">Score</span>
          </div>
          <div class="recent-details">
            <span class="detail-item">🔒 ${site.isHttps ? 'HTTPS' : 'HTTP'}</span>
            <span class="detail-item">🕵️ ${site.trackerCount || 0}</span>
            <span class="detail-item">🍪 ${site.cookieCount || 0}</span>
          </div>
        </div>
      `;

      recentList.innerHTML += html;
    } catch (error) {
      console.error('Error displaying site:', error);
    }
  });
}

// Display risk distribution
function displayRiskDistribution(history) {
  let lowCount = 0;
  let mediumCount = 0;
  let highCount = 0;

  history.forEach(site => {
    if (!site || site.score === undefined) return;
    const score = site.score;
    if (score >= 80) lowCount++;
    else if (score >= 50) mediumCount++;
    else highCount++;
  });

  const total = history.length;
  const lowPercent = total > 0 ? (lowCount / total) * 100 : 0;
  const mediumPercent = total > 0 ? (mediumCount / total) * 100 : 0;
  const highPercent = total > 0 ? (highCount / total) * 100 : 0;

  document.getElementById('bar-low').style.width = lowPercent + '%';
  document.getElementById('bar-medium').style.width = mediumPercent + '%';
  document.getElementById('bar-high').style.width = highPercent + '%';

  document.getElementById('count-low').innerText = lowCount;
  document.getElementById('count-medium').innerText = mediumCount;
  document.getElementById('count-high').innerText = highCount;
}

// Get risk class for styling
function getRiskClass(score) {
  if (score >= 80) return 'low';
  if (score >= 50) return 'medium';
  return 'high';
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  if (!text) return '';
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

// Setup event listeners
function setupEventListeners() {
  document.getElementById('btn-clear').addEventListener('click', clearHistory);
  document.getElementById('btn-export').addEventListener('click', exportReport);
}

// Clear history
function clearHistory() {
  if (confirm('Clear all browsing history? This cannot be undone.')) {
    try {
      chrome.storage.local.clear(() => {
        alert('History cleared successfully!');
        // Reload the page
        location.reload();
      });
    } catch (error) {
      showError('Error clearing history: ' + error.message);
    }
  }
}

// Export report
function exportReport() {
  try {
    sendMessageToServiceWorker({ type: 'GET_DAILY_REPORT' }).then(report => {
      sendMessageToServiceWorker({ type: 'GET_HISTORY' }).then(history => {
        const data = {
          exportDate: new Date().toISOString(),
          dailyReport: report?.daily || {},
          sevenDayTrend: report?.sevenDayHistory || [],
          recentAnalyses: (history || []).slice(0, 20)
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `webguard-report-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      });
    });
  } catch (error) {
    showError('Error exporting report: ' + error.message);
  }
}

// Show error message
function showError(message) {
  console.error('Dashboard Error:', message);
  const recentList = document.getElementById('recent-list');
  if (recentList) {
    recentList.innerHTML = `<p class="error-message">${escapeHtml(message)}</p>`;
  }
}
