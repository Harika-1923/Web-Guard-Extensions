// Service Worker - Background script for WebGuard

// Scoring functions
function calculateSecurityScore(data) {
  let score = 100;

  // Detect HTTPS 
  if (!data.isHttps) score -= 40;

  // Detect Trackers & Cookies 
  const trackerPenalty = data.trackerCount * 5;
  const cookiePenalty = data.cookieCount * 2;

  score = score - trackerPenalty - cookiePenalty;
  return Math.max(0, score);
}

function getRiskLevel(score) {
  if (score >= 80) return { label: 'Low', color: 'bg-green-500', desc: 'Minimal threats detected. This site appears safe.' };
  if (score >= 50) return { label: 'Medium', color: 'bg-yellow-500', desc: 'Some tracking scripts active. Consider review site privacy policy.' };
  if (score >= 30) return { label: 'High', color: 'bg-orange-500', desc: 'Multiple privacy risks found. Exercise caution.' };
  return { label: 'Critical', color: 'bg-red-500', desc: 'Unsecured connection or heavy tracking. Avoid sensitive data.' };
}

// Store for tracking analyzed sites in current session
const analyzedSites = new Map();

// Initialize extension
chrome.runtime.onInstalled.addListener(() => {
  console.log('WebGuard Extension Installed');
  initializeDailyReport();
});

// Handle messages from popup and content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Service worker: Received message:', message.type, 'from:', sender.tab ? sender.tab.url : 'popup');

  if (message.type === 'PAGE_ANALYSIS') {
    handlePageAnalysis(message.data, sender.tab).then(sendResponse);
    return true;
  } else if (message.type === 'GET_SITE_DATA') {
    getSiteData(sender.tab.url).then(sendResponse);
    return true;
  } else if (message.type === 'GET_DAILY_REPORT') {
    getDailyReport().then(sendResponse);
    return true;
  } else if (message.type === 'GET_HISTORY') {
    getAnalysisHistory().then(sendResponse);
    return true;
  }
});

async function handlePageAnalysis(analysisData, tab) {
  const url = new URL(tab.url);
  const domain = url.hostname;
  
  // Get tabs cookies
  const cookies = await chrome.cookies.getAll({ url: tab.url });
  const isHttps = tab.url.startsWith('https://');
  
  // Calculate security score
  const securityData = {
    isHttps,
    trackerCount: analysisData.trackerCount || 0,
    cookieCount: cookies.length,
    externalScripts: analysisData.externalScriptCount || 0
  };
  
  const score = calculateSecurityScore(securityData);
  const riskLevel = getRiskLevel(score);
  
  // Store analysis data
  const siteData = {
    domain,
    url: tab.url,
    title: tab.title,
    score,
    riskLevel: riskLevel.label,
    riskDescription: riskLevel.desc,
    trackerCount: securityData.trackerCount,
    cookieCount: securityData.cookieCount,
    externalScripts: securityData.externalScripts,
    isHttps,
    analysisDate: new Date().toISOString()
  };
  
  // Save to history
  await saveSiteAnalysis(siteData);
  
  // Update daily report
  await updateDailyReport(siteData);
  
  // Cache for session
  analyzedSites.set(domain, siteData);
  
  // Notify popup that analysis is complete
  try {
    // Send message to all extension contexts (including popup)
    chrome.runtime.sendMessage({
      type: 'PAGE_ANALYSIS_COMPLETE',
      data: siteData,
      tabId: tab.id
    }, (response) => {
      if (chrome.runtime.lastError) {
        console.log('Service worker: Could not send message to popup (popup may not be open):', chrome.runtime.lastError.message);
      }
    });
    console.log('Service worker: Sent PAGE_ANALYSIS_COMPLETE message for', domain);
  } catch (error) {
    console.error('Service worker: Error notifying popup:', error);
  }
  
  return siteData;
}

async function saveSiteAnalysis(siteData) {
  const storage = await chrome.storage.local.get('analysisHistory');
  let history = storage.analysisHistory || [];
  
  // Keep only last 100 analyses
  history = [siteData, ...history].slice(0, 100);
  
  await chrome.storage.local.set({ analysisHistory: history });
}

async function getSiteData(url) {
  const domain = new URL(url).hostname;
  
  // Check session cache first
  if (analyzedSites.has(domain)) {
    return analyzedSites.get(domain);
  }
  
  // Get from history
  const storage = await chrome.storage.local.get('analysisHistory');
  const history = storage.analysisHistory || [];
  
  const siteData = history.find(item => new URL(item.url).hostname === domain);
  if (siteData) {
    analyzedSites.set(domain, siteData);
    return siteData;
  }
  
  return null;
}

async function initializeDailyReport() {
  const today = getToday();
  const storage = await chrome.storage.local.get('dailyReports');
  const reports = storage.dailyReports || {};
  
  if (!reports[today]) {
    reports[today] = {
      date: today,
      visits: 0,
      totalScore: 0,
      riskySites: 0,
      averageScore: 0,
      trackerCount: 0,
      cookieCount: 0,
      secureVsInsecure: { https: 0, http: 0 }
    };
    await chrome.storage.local.set({ dailyReports: reports });
  }
}

async function updateDailyReport(siteData) {
  const today = getToday();
  const storage = await chrome.storage.local.get('dailyReports');
  let reports = storage.dailyReports || {};
  
  if (!reports[today]) {
    reports[today] = {
      date: today,
      visits: 0,
      totalScore: 0,
      riskySites: 0,
      averageScore: 0,
      trackerCount: 0,
      cookieCount: 0,
      secureVsInsecure: { https: 0, http: 0 }
    };
  }
  
  const report = reports[today];
  report.visits++;
  report.totalScore += siteData.score;
  report.averageScore = Math.round(report.totalScore / report.visits);
  report.trackerCount += siteData.trackerCount;
  report.cookieCount += siteData.cookieCount;
  
  if (siteData.score < 50) report.riskySites++;
  if (siteData.isHttps) {
    report.secureVsInsecure.https++;
  } else {
    report.secureVsInsecure.http++;
  }
  
  reports[today] = report;
  await chrome.storage.local.set({ dailyReports: reports });
}

async function getDailyReport() {
  const today = getToday();
  const storage = await chrome.storage.local.get('dailyReports');
  const reports = storage.dailyReports || {};
  
  if (!reports[today]) {
    await initializeDailyReport();
    return await getDailyReport();
  }
  
  return {
    daily: reports[today],
    sevenDayHistory: getLast7DaysData(reports)
  };
}

async function getAnalysisHistory() {
  const storage = await chrome.storage.local.get('analysisHistory');
  return storage.analysisHistory || [];
}

function getToday() {
  const date = new Date();
  return date.toISOString().split('T')[0];
}

function getLast7DaysData(reports) {
  const data = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    const dayReport = reports[dateStr] || {
      date: dateStr,
      visits: 0,
      averageScore: 0,
      riskySites: 0
    };
    
    data.push({
      date: dateStr,
      avgScore: dayReport.averageScore,
      visits: dayReport.visits,
      riskySites: dayReport.riskySites
    });
  }
  return data;
}