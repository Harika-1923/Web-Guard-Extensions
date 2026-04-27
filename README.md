# WebGuard: Browser Extension for Website Privacy and Security Analysis

## Overview
WebGuard is a powerful browser extension designed to help users understand and protect their online privacy by analyzing the privacy and security risks of websites in real-time. It detects trackers, cookies, unsecured connections, and external scripts while providing an easy-to-understand security score for each visited website.

## Features

### 🛡️ Core Functionality
- **Real-time Website Analysis**: Automatically analyzes every website you visit
- **Security Score Calculation**: Generates a comprehensive security score (0-100) based on multiple factors
- **Tracker Detection**: Identifies known tracking scripts and beacons from analytics and advertising companies
- **Cookie Monitoring**: Tracks and counts all cookies set by websites
- **HTTPS Verification**: Checks if websites use secure HTTPS connections
- **Risk Classification**: Categorizes sites as Low, Medium, High, or Critical risk

### 📊 Daily Privacy Report
- **Browsing Statistics**: Shows total sites analyzed, average security score, and risky sites encountered
- **7-Day Trend Analysis**: Visualizes your security score trends over the past week
- **Threat Summary**: Displays total trackers detected and cookies collected
- **Risk Distribution**: Shows breakdown of safe, moderate, and risky sites visited
- **Detailed History**: View all recently analyzed websites with their security details

### 🔐 Privacy Features
- **Local Storage**: All data is stored locally on your device, not on external servers
- **History Tracking**: Maintains a complete history of website analyses
- **Export Functionality**: Export your privacy reports as JSON for backup or analysis
- **Clear History Option**: Easy option to clear all browsing history

## How to Install

### For Development/Testing:
1. Save all extension files to a folder (e.g., `harika`)
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select the folder containing the extension files
6. The WebGuard icon should appear in your Chrome toolbar

### File Structure
```
harika/
├── manifest.json           # Extension configuration
├── popup.html              # Popup UI
├── popup.js                # Popup logic
├── style.css               # Popup styling
├── contentscript.js        # Content script for page analysis
├── serviceworker.js        # Background service worker
├── scoring.js              # Scoring algorithms
├── dashboard.html          # Daily report dashboard
├── dashboard.js            # Dashboard functionality
├── dashboard-style.css     # Dashboard styling
└── README.md              # This file
```

## How It Works

### 1. **Content Script Analysis** (`contentscript.js`)
When you visit a website, the content script:
- Scans all loaded scripts for known tracker domains
- Detects external scripts from third-party domains
- Identifies tracking pixels and beacons
- Counts total external resources

### 2. **Scoring Algorithm** (`scoring.js`)
The security score is calculated as follows:
```
Base Score: 100
- HTTPS penalty: -40 points (if not HTTPS)
- Tracker penalty: -5 points per tracker
- Cookie penalty: -2 points per cookie
Final Score: max(0, calculated score)
```

### 3. **Risk Levels**
- **Low Risk (80-100)**: Minimal threats detected
- **Medium Risk (50-79)**: Some tracking scripts active
- **High Risk (30-49)**: Multiple privacy risks found
- **Critical (<30)**: Unsecured connection or heavy tracking

### 4. **Daily Reports**
The extension keeps track of:
- Daily visit statistics
- Average security scores
- Number of risky sites encountered
- Secure vs. insecure connection ratio
- Tracker and cookie totals

## Usage

### Popup Analysis
1. Click the WebGuard icon in your Chrome toolbar
2. The popup displays:
   - **Security Score**: 0-100 rating for the current site
   - **Risk Level**: Low/Medium/High/Critical classification
   - **HTTPS Status**: Whether the site uses encryption
   - **Tracker Count**: Number of tracking scripts detected
   - **Cookie Count**: Number of cookies on the site
   - **Explanation**: Description of identified risks

### Daily Report
1. Click the "Daily Privacy Report" button in the popup
2. View comprehensive statistics including:
   - Sites analyzed today
   - Average security score
   - Number of risky sites
   - Secure vs. insecure site ratio
   - Security trend chart (last 7 days)
   - Recent site analyses with detailed information
   - Risk distribution across all sites

### Export Your Report
1. Open the Daily Report dashboard
2. Click "Export Report" to download your data as JSON
3. Use this for privacy awareness or further analysis

## Known Tracker Domains Detected
WebGuard recognizes trackers from:
- Google Analytics & Google Ad Services
- Facebook & Pixel Trackers
- DoubleClick & Amazon Ads
- Segment, Mixpanel, Amplitude
- Intercom, Hotjar, Fullstory
- And many more advertising/analytics companies

## Privacy & Security
- ✅ **No Data Collection**: WebGuard doesn't send your data anywhere
- ✅ **Local Storage Only**: Everything is stored on your device
- ✅ **No Tracking**: We don't track your browsing activity
- ✅ **Open Source**: Transparent about what we analyze
- ✅ **Always On**: Continuous protection on every website

## Recommendations for Better Privacy

### General Tips
1. **Use HTTPS Sites**: Always prefer websites with HTTPS encryption
2. **Review Cookies**: Check your browser's cookie settings
3. **Privacy Extensions**: Combine with other privacy tools for better protection
4. **Privacy Mode**: Use Incognito/Private browsing for sensitive searches
5. **VPN Usage**: Consider using a VPN for additional anonymity

### Browser Settings
- Disable third-party cookies
- Enable tracking prevention
- Review extensions and permissions regularly
- Clear cookies and cache regularly

### Website-Specific
- Read privacy policies before sharing personal data
- Use strong, unique passwords
- Be cautious with forms requesting unnecessary information
- Consider using masked email addresses

## Technical Details

### Permissions Used
- `storage`: To save analysis history and daily reports
- `activeTab`: To analyze the currently active website
- `scripting`: To run content scripts on web pages
- `cookies`: To detect and count cookies
- `webNavigation`: To track website visits
- `history`: To supplement browsing data

### Browser Support
- Chrome 88+ (Manifest V3)
- Microsoft Edge (Chromium-based)
- Brave Browser
- Other Chromium-based browsers

## Troubleshooting

### Popup shows "Analyzing..." for a long time
- Some pages may take longer to analyze
- Try refreshing the page
- The popup will show results once analysis completes

### No trackers detected on a website
- Some websites may not use traditional trackers
- Some trackers may use obfuscated domain names
- Consider the low risk score as positive

### Extension not working
- Check that the extension is enabled in Chrome settings
- Reload the extension from `chrome://extensions`
- Ensure you're on a regular web page (not chrome://, about:, etc.)

### Clear History/Export not working
- Ensure you have sufficient storage space
- Try clearing browser cache
- Restart your browser

## Future Enhancements
- Integration with blocklists (EasyList, uBlock Origin filters)
- Browser fingerprinting detection
- Content Security Policy (CSP) analysis
- Certificate pinning violation detection
- Dark web data breach checking
- Custom tracking rules
- Historical privacy score comparisons

## Contributing
To improve WebGuard, you can:
- Report security issues responsibly
- Suggest new features on the GitHub repository
- Help identify new tracker domains
- Improve the scoring algorithm
- Enhance UI/UX design

## License
WebGuard is provided as-is for privacy-conscious users. All analysis is performed locally on your device.

## Support
For issues, questions, or feature requests, please refer to the documentation or submit feedback through the extension.

## Disclaimer
WebGuard provides security analysis based on publicly known trackers and security practices. No tool can guarantee 100% privacy or security. Always practice safe browsing habits and use multiple layers of protection for sensitive activities.

---

**Privacy is not a feature, it's a fundamental right. WebGuard helps you understand and protect yours.**

Version: 1.0.0 | Last Updated: 2026
