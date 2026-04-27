// INSTALLATION & SETUP GUIDE FOR WEBGUARD

/* ============================================
   STEP 1: PREPARE YOUR ENVIRONMENT
   ============================================ */
   
Before you can use WebGuard as a browser extension, ensure you have:
- Google Chrome (version 88 or later)
- All extension files in a single folder
- Developer mode enabled in Chrome

/* ============================================
   STEP 2: INSTALL THE EXTENSION
   ============================================ */

OPTION A: Load as Unpacked Extension (Development)
────────────────────────────────────────────────

1. Open Chrome and navigate to: chrome://extensions/

2. In the top-right corner, toggle "Developer mode" ON

3. Click the "Load unpacked" button

4. Select the folder containing all WebGuard files 
   (the "harika" folder with all .js, .html, .css files)

5. The extension should now appear in your extension list

6. Click the icon in your Chrome toolbar to use it


OPTION B: Use as Installed Extension (Production)
───────────────────────────────────────────────

This would require packaging and uploading to Chrome Web Store,
which requires:
- Developer account on Chrome Web Store
- One-time registration fee ($5)
- Privacy policy
- Screenshots and descriptions
- Review process by Google


/* ============================================
   STEP 3: VERIFY INSTALLATION
   ============================================ */

After loading the extension:

✓ The WebGuard icon (shield) should appear in your Chrome toolbar
✓ Clicking the icon shows the security analysis popup
✓ Visit any website to see live analysis
✓ Click "Daily Privacy Report" to view your privacy dashboard


/* ============================================
   STEP 4: GRANT PERMISSIONS
   ============================================ */

When you first use WebGuard, Chrome may ask for permissions:

- "Access your data on all websites" - Needed to analyze pages
- "Read and modify your cookies" - To count and analyze cookies
- "Read your browsing activity" - To track visits and create reports

Click "Allow" or "Allow on all sites" to enable all features.


/* ============================================
   FILE CHECKLIST
   ============================================ */

Make sure all these files are in your extension folder:

Required Files:
□ manifest.json           (Extension configuration)
□ popup.html              (Popup interface)
□ popup.js                (Popup logic)
□ style.css               (Popup styling)
□ contentscript.js        (Page analysis script)
□ serviceworker.js        (Background service)
□ scoring.js              (Scoring algorithms)
□ dashboard.html          (Report dashboard)
□ dashboard.js            (Dashboard logic)
□ dashboard-style.css     (Dashboard styling)
□ README.md               (Documentation)


/* ============================================
   FIRST-TIME USAGE
   ============================================ */

1. Click the WebGuard icon in your toolbar

2. You'll see "Analyzing..." - this is normal for first visit

3. Within a few seconds, you'll see:
   - Security Score (0-100)
   - Risk Level (Low/Medium/High/Critical)
   - HTTPS Status
   - Number of Trackers
   - Number of Cookies
   - Detailed explanation

4. Click "Daily Privacy Report" to see:
   - Statistics for today
   - 7-day trend chart
   - Recent site analyses
   - Privacy recommendations


/* ============================================
   TROUBLESHOOTING
   ============================================ */

ISSUE: Extension doesn't appear in toolbar
SOLUTION: 
- Go to chrome://extensions/
- Make sure the WebGuard extension is enabled (toggle ON)
- Pin it to your toolbar: Extensions menu → Pin WebGuard


ISSUE: "Analyzing..." never completes
SOLUTION:
- Refresh the website (Ctrl+R or Cmd+R)
- Try on a different website
- Restart Chrome completely
- Some pages may legitimately take longer


ISSUE: Permission errors
SOLUTION:
- Remove the extension completely from chrome://extensions/
- Reload it using "Load unpacked"
- Grant all permissions when prompted


ISSUE: Dashboard won't open
SOLUTION:
- Ensure dashboard.html and dashboard.js are in the folder
- Close all dashboard tabs and try again
- Clear browser data: Settings → Privacy → Clear browsing data


ISSUE: Scoring seems incorrect
SOLUTION:
- Remember: any unencrypted site gets -40 points automatically
- Each tracker = -5 points
- Each cookie = -2 points (max -20)
- Final score is capped at 0 minimum and 100 maximum


/* ============================================
   DAILY USE TIPS
   ============================================ */

💡 TIP 1: Check your daily report at end of day
   This helps you see which websites have privacy issues

💡 TIP 2: Export your reports weekly
   Dashboard → "Export Report" button
   Useful for tracking your browsing patterns

💡 TIP 3: Clear history monthly
   Dashboard → "Clear History" button
   Keeps your extension performance optimal

💡 TIP 4: Review the recommendations
   The privacy tips in the dashboard are best practices

💡 TIP 5: Use Low-Risk sites for sensitive data
   Avoid entering passwords/financial info on High-Risk sites


/* ============================================
   ADVANCED CONFIGURATION
   ============================================ */

To modify extension settings, edit manifest.json:

Change Name and Description:
  "name": "Your Custom Name"
  "description": "Your custom description"

Change Popup Size:
  Edit style.css - body { width: 380px; }

Add or Remove Tracker Domains:
  Edit contentscript.js - TRACKER_PATTERNS.domains array

Customize Risk Thresholds:
  Edit scoring.js - getRiskLevel() function


/* ============================================
   PERFORMANCE NOTES
   ============================================ */

✓ Extension uses ~2-5 MB of storage for history
✓ Local storage keeps last 100 site analyses
✓ Daily reports kept for 30 days automatically
✓ No internet connection required for analysis
✓ Minimal CPU/memory impact during browsing


/* ============================================
   UNINSTALLING
   ============================================ */

To remove WebGuard:

1. Go to chrome://extensions/
2. Find "WebGuard: Privacy & Security Analysis"
3. Click the "Remove" button
4. Confirm removal

This will delete all extension data and settings.


/* ============================================
   SUPPORT & FEEDBACK
   ============================================ */

For issues or feedback:
1. Check the README.md file for detailed information
2. Review the troubleshooting section above
3. Ensure all files are present and correct
4. Try on different websites to isolate issues


Happy Browsing! 🛡️

WebGuard - Your Online Privacy Guardian
