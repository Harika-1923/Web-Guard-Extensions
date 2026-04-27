// Popup Script - WebGuard Security Analysis Display

let currentTab = null;
let analysisInProgress = false;

// Listen for live analysis completion from the service worker
chrome.runtime.onMessage.addListener((message, sender) => {
  if (message.type === 'PAGE_ANALYSIS_COMPLETE' && currentTab && message.tabId === currentTab.id) {
    console.log('Popup: Received PAGE_ANALYSIS_COMPLETE message');
    updateUI(message.data);
    hideError();
    analysisInProgress = false;
    setButtonsDisabled(false);
  }
});

// DOM Elements
const scoreElement = document.getElementById('score');
const riskBadgeElement = document.getElementById('risk-level');
const httpsElement = document.getElementById('https-val');
const trackerElement = document.getElementById('tracker-val');
const cookieElement = document.getElementById('cookie-val');
const explanationElement = document.getElementById('explanation');
const reportBtn = document.getElementById('report-btn');
const refreshBtn = document.getElementById('refresh-btn');
const errorContainer = document.getElementById('error-container');
const errorMessage = document.getElementById('error-message');

// Initialize on popup load
document.addEventListener('DOMContentLoaded', async () => {
  console.log('Popup: DOMContentLoaded, initializing...');
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs && tabs.length > 0) {
      currentTab = tabs[0];
      console.log('Popup: Current tab:', currentTab.url);
      await analyzeCurrentSite();
    } else {
      showError('Unable to get current tab information');
    }
  } catch (error) {
    console.error('Popup initialization error:', error);
    showError('Extension initialization error. Please reload.');
  }

  // Setup event listeners
  reportBtn.addEventListener('click', openDailyReport);
  refreshBtn.addEventListener('click', refreshAnalysis);
});

// Analyze current site
async function analyzeCurrentSite() {
  if (!currentTab || !currentTab.url) {
    showError('Cannot analyze this page');
    return;
  }

  // Check if it's a restricted page
  if (isRestrictedPage(currentTab.url)) {
    showRestrictedPageMessage();
    return;
  }

  analysisInProgress = true;
  showAnalyzing();
  setButtonsDisabled(true);

  try {
    // Wait a moment for content script to potentially send analysis
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Try to get data from service worker (should have been stored by content script)
    let analysisData = await new Promise((resolve) => {
      chrome.runtime.sendMessage(
        { type: 'GET_SITE_DATA', url: currentTab.url },
        (response) => {
          console.log('Popup: Service worker response for current site:', response);
          resolve(response);
        }
      );
    });

    if (analysisData) {
      console.log('Popup: Got analysis data from service worker');
      updateUI(analysisData);
      analysisInProgress = false;
      setButtonsDisabled(false);
      hideError();
      return;
    }

    // If no data yet, wait for content script analysis
    console.log('Popup: No cached data, waiting for analysis...');
    analysisData = await waitForPageAnalysis(5000);

    if (analysisData) {
      updateUI(analysisData);
      hideError();
    } else {
      showError('Analysis taking too long. Try refreshing the page or clicking refresh.');
    }
  } catch (error) {
    console.error('Analysis error:', error);
    showError('Error analyzing page: ' + error.message);
  } finally {
    analysisInProgress = false;
    setButtonsDisabled(false);
  }
}

// Wait for page analysis from content script
function waitForPageAnalysis(timeout = 3000) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    console.log('Popup: Waiting for PAGE_ANALYSIS_COMPLETE message...');
    
    const messageHandler = (message, sender, sendResponse) => {
      if (message.type === 'PAGE_ANALYSIS_COMPLETE' && message.tabId === currentTab.id) {
        console.log('Popup: Analysis complete! Data received');
        chrome.runtime.onMessage.removeListener(messageHandler);
        resolve(message.data);
      }
    };

    chrome.runtime.onMessage.addListener(messageHandler);

    // Timeout if no message received
    const timeoutId = setTimeout(() => {
      console.log('Popup: Timeout waiting for analysis');
      chrome.runtime.onMessage.removeListener(messageHandler);
      resolve(null);
    }, timeout);
  });
}

// Check if page is restricted
function isRestrictedPage(url) {
  const restrictedPrefixes = ['chrome://', 'about:', 'edge://', 'file://', 'view-source:'];
  return restrictedPrefixes.some(prefix => url.startsWith(prefix));
}

// Show restricted page message
function showRestrictedPageMessage() {
  scoreElement.textContent = '--';
  riskBadgeElement.textContent = 'Restricted';
  riskBadgeElement.className = 'risk-badge high';
  httpsElement.textContent = 'N/A';
  trackerElement.textContent = '--';
  cookieElement.textContent = '--';
  explanationElement.textContent = 'WebGuard cannot analyze this type of page (system pages, file://, etc.)';
  setButtonsDisabled(true);
}

// Update UI with analysis data
function updateUI(siteData) {
  console.log('Popup: updateUI called with data:', siteData);
  
  if (!siteData) {
    console.log('Popup: No siteData provided to updateUI');
    return;
  }

  // Update score
  if (scoreElement) scoreElement.textContent = siteData.score ?? '--';

  // Update HTTPS status with icon
  if (siteData.isHttps !== undefined && httpsElement) {
    httpsElement.textContent = siteData.isHttps ? '✓ Secure' : '✗ Insecure';
    httpsElement.style.color = siteData.isHttps ? '#2ecc71' : '#e74c3c';
  }

  // Update trackers and cookies
  if (trackerElement) trackerElement.textContent = siteData.trackerCount ?? 0;
  if (cookieElement) cookieElement.textContent = siteData.cookieCount ?? 0;

  // Update risk level badge
  if (siteData.score !== undefined && riskBadgeElement) {
    const riskClass = getRiskClass(siteData.score);
    riskBadgeElement.textContent = siteData.riskLevel || 'Unknown';
    riskBadgeElement.className = 'risk-badge ' + riskClass;
  }

  // Update explanation
  if (explanationElement) explanationElement.textContent = siteData.riskDescription || 'Analysis complete';
  
  console.log('Popup: UI update complete');
}

// Get risk class for badge styling
function getRiskClass(score) {
  if (score >= 80) return 'low';
  if (score >= 50) return 'med';
  if (score >= 30) return 'high';
  return 'critical';
}

// Show analyzing state
function showAnalyzing() {
  scoreElement.textContent = '--';
  riskBadgeElement.textContent = 'Analyzing...';
  riskBadgeElement.className = 'risk-badge med';
  httpsElement.textContent = 'Checking...';
  trackerElement.textContent = '--';
  cookieElement.textContent = '--';
  explanationElement.textContent = 'Analyzing page security (this may take up to 10 seconds)...';
}

// Show error message
function showError(message) {
  errorContainer.style.display = 'block';
  errorMessage.textContent = message;
  console.error('WebGuard Error:', message);
}

// Hide error message
function hideError() {
  errorContainer.style.display = 'none';
  errorMessage.textContent = '';
}

// Set button disabled state
function setButtonsDisabled(disabled) {
  reportBtn.disabled = disabled;
  refreshBtn.disabled = disabled;
  reportBtn.style.opacity = disabled ? '0.6' : '1';
  refreshBtn.style.opacity = disabled ? '0.6' : '1';
  reportBtn.style.cursor = disabled ? 'not-allowed' : 'pointer';
  refreshBtn.style.cursor = disabled ? 'not-allowed' : 'pointer';
}

// Refresh analysis
async function refreshAnalysis() {
  if (analysisInProgress || !currentTab) return;
  
  // Reload the tab to trigger new analysis
  try {
    await chrome.tabs.reload(currentTab.id);
    showAnalyzing();
    setButtonsDisabled(true);
  } catch (error) {
    showError('Cannot reload tab: ' + error.message);
  }
}

// Open daily report
async function openDailyReport() {
  if (!reportBtn.disabled) {
    try {
      chrome.tabs.create({
        url: chrome.runtime.getURL('dashboard.html')
      });
    } catch (error) {
      showError('Cannot open report: ' + error.message);
    }
  }
}