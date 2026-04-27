// Content Script - Runs on every page to detect trackers and security info
// This script runs early (document_start) to begin analysis before full page load

console.log('Content script: Loaded on page:', window.location.href);

// Known tracker domains and keywords
const TRACKER_PATTERNS = {
  domains: [
    'google-analytics.com',
    'analytics.google.com',
    'gtag.js',
    'facebook.com/tr',
    'connect.facebook.net',
    'facebook.net',
    'doubleclick.net',
    'amazon-adsystem.com',
    'googleadservices.com',
    'scorecardresearch.com',
    'segment.com',
    'mixpanel.com',
    'amplitude.com',
    'intercom.io',
    'hotjar.com',
    'fullstory.com',
    'mouseflow.com',
    'branch.io',
    'firebase.google.com',
    'crashlytics.com',
    'appsflyer.com',
    'adjust.com',
    'flurry.com',
    'localytics.com',
    'newrelic.com',
    'datadog',
    'bugsnag.com',
    'rollbar.com',
    'sentry.io'
  ],
  keywords: ['analytics', 'tracker', 'advert', 'beacon', 'collector', 'telemetry', 'facebook', 'google']
};

// Function to detect trackers
function detectTrackers() {
  try {
    const trackers = new Set();
    
    // Check all scripts loaded on the page
    const scripts = document.querySelectorAll('script');
    scripts.forEach(script => {
      try {
        const src = (script.getAttribute('src') || '').toLowerCase();
        const content = (script.textContent || '').toLowerCase();
        
        // Check against known tracker domains
        TRACKER_PATTERNS.domains.forEach(domain => {
          if (src.includes(domain.toLowerCase())) {
            trackers.add(domain);
          }
        });
        
        // Check for tracker-related keywords in src
        TRACKER_PATTERNS.keywords.forEach(keyword => {
          if (src.includes(keyword)) {
            try {
              const domain = new URL(script.getAttribute('src') || '', document.location).hostname;
              if (domain) trackers.add(domain);
            } catch (e) {
              // Invalid URL
            }
          }
        });
      } catch (e) {
        // Skip problematic scripts
      }
    });
    
    // Check images, pixels, and beacons
    try {
      const images = document.querySelectorAll('img[src*="analytics"], img[src*="tracker"], img[src*="beacon"]');
      images.forEach(img => {
        trackers.add('pixel-tracker');
      });
    } catch (e) {
      // Skip image analysis if it fails
    }
    
    // Check for form tracking
    try {
      const forms = document.querySelectorAll('form');
      forms.forEach(form => {
        const action = (form.getAttribute('action') || '').toLowerCase();
        TRACKER_PATTERNS.domains.forEach(domain => {
          if (action.includes(domain.toLowerCase())) {
            trackers.add(domain);
          }
        });
      });
    } catch (e) {
      // Skip form analysis if it fails
    }
    
    return trackers.size;
  } catch (error) {
    console.error('Error detecting trackers:', error);
    return 0;
  }
}

// Function to detect external scripts
function detectExternalScripts() {
  try {
    const currentDomain = new URL(document.location).hostname;
    const externalScripts = new Set();
    
    const scripts = document.querySelectorAll('script[src]');
    scripts.forEach(script => {
      try {
        const src = script.getAttribute('src') || '';
        if (src) {
          const scriptDomain = new URL(src, document.location).hostname;
          if (scriptDomain && scriptDomain !== currentDomain) {
            externalScripts.add(scriptDomain);
          }
        }
      } catch (e) {
        // Invalid URL
      }
    });
    
    return externalScripts.size;
  } catch (error) {
    console.error('Error detecting external scripts:', error);
    return 0;
  }
}

// Main analysis function
function analyzePageSecurity() {
  try {
    const analysis = {
      trackerCount: detectTrackers(),
      externalScriptCount: detectExternalScripts(),
      hasWebWorkers: !!window.Worker,
      hasServiceWorker: 'serviceWorker' in navigator,
      documentTitle: document.title || 'Untitled',
      url: window.location.href,
      timestamp: new Date().toISOString()
    };
    
    return analysis;
  } catch (error) {
    console.error('Error analyzing page security:', error);
    return {
      trackerCount: 0,
      externalScriptCount: 0,
      hasWebWorkers: false,
      hasServiceWorker: false,
      documentTitle: 'Error',
      url: window.location.href,
      timestamp: new Date().toISOString(),
      error: error.message
    };
  }
}

// Send analysis immediately when DOM is ready
function sendAnalysisToServiceWorker(analysis) {
  console.log('Content script: About to send analysis to service worker:', analysis);
  try {
    console.log('Content script: Sending analysis to service worker', analysis);
    chrome.runtime.sendMessage({
      type: 'PAGE_ANALYSIS',
      data: analysis
    }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('Content script: Error sending message:', chrome.runtime.lastError);
      } else {
        console.log('Content script: Message sent successfully, response:', response);
      }
    });
  } catch (error) {
    console.error('Content script: Error sending analysis:', error);
  }
}

// Function to notify popup that analysis is complete
function notifyPopupOfCompletion(analysis) {
  // No longer needed - service worker handles this
}

// Analyze page on document start (early analysis)
if (document.readyState === 'loading') {
  setTimeout(() => {
    const earlyAnalysis = analyzePageSecurity();
    console.log('Content script: Sending early analysis');
    sendAnalysisToServiceWorker(earlyAnalysis);
  }, 100);
}

// Re-analyze when DOM is ready (interactive)
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    try {
      const analysis = analyzePageSecurity();
      console.log('Content script: Sending DOM ready analysis');
      sendAnalysisToServiceWorker(analysis);
    } catch (error) {
      console.error('Error in DOMContentLoaded:', error);
    }
  }, 200);
});

// Re-analyze after page fully loads (most complete analysis)
window.addEventListener('load', () => {
  setTimeout(() => {
    try {
      const analysis = analyzePageSecurity();
      console.log('Content script: Sending load complete analysis');
      sendAnalysisToServiceWorker(analysis);
    } catch (error) {
      console.error('Error in load event:', error);
    }
  }, 500);
});

// Also send analysis immediately if document is already interactive/complete
if (document.readyState === 'interactive' || document.readyState === 'complete') {
  setTimeout(() => {
    const analysis = analyzePageSecurity();
    console.log('Content script: Sending immediate analysis');
    sendAnalysisToServiceWorker(analysis);
  }, 100);
}
