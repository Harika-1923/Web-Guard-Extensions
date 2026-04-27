#!/usr/bin/env node

/**
 * WebGuard Extension - Manual Test Runner
 * Run this to test the extension manually
 */

console.log('🧪 WebGuard Extension - Manual Test Runner');
console.log('=========================================\n');

console.log('📋 MANUAL TESTING INSTRUCTIONS:');
console.log('================================\n');

console.log('STEP 1: Load Extension in Chrome');
console.log('---------------------------------');
console.log('1. Open Chrome browser');
console.log('2. Go to: chrome://extensions/');
console.log('3. Enable "Developer mode" (top-right toggle)');
console.log('4. Click "Load unpacked"');
console.log('5. Select folder: C:\\Users\\abdul\\OneDrive\\Desktop\\harika');
console.log('6. Click "Open"');
console.log('7. WebGuard should appear in extensions list\n');

console.log('STEP 2: Test Popup Functionality');
console.log('---------------------------------');
console.log('1. Visit: https://duckduckgo.com');
console.log('2. Click WebGuard icon in toolbar');
console.log('3. IMMEDIATE TEST: Popup should show test data automatically');
console.log('   - Score: 77');
console.log('   - Risk: Medium');
console.log('   - HTTPS: ✓ Secure');
console.log('   - Trackers: 1');
console.log('   - Cookies: 5');
console.log('4. Click "🧪 TEST UI" button');
console.log('   - Score should change to: 85');
console.log('   - Risk: Low');
console.log('   - Trackers: 2');
console.log('   - Cookies: 3\n');

console.log('STEP 3: Test Real Analysis');
console.log('---------------------------');
console.log('1. Visit: https://google.com');
console.log('2. Click WebGuard icon');
console.log('3. Open DevTools (F12) → Console tab');
console.log('4. Watch for messages:');
console.log('   - "Content script: Sending analysis"');
console.log('   - "Service worker: Received message"');
console.log('   - "Popup: Received PAGE_ANALYSIS_COMPLETE"');
console.log('   - "Popup: updateUI called"');
console.log('5. Popup should update with real data within 10 seconds\n');

console.log('STEP 4: Test Dashboard');
console.log('-----------------------');
console.log('1. Click "📊 Daily Report" button');
console.log('2. New tab should open with dashboard');
console.log('3. Should show stats and charts');
console.log('4. Click "Export Report" to test export\n');

console.log('STEP 5: Test Different Sites');
console.log('-----------------------------');
console.log('Test these sites and note the scores:');
console.log('');
console.log('Privacy-Friendly (High Scores):');
console.log('• https://duckduckgo.com    → Expected: 80-100 (Low Risk)');
console.log('• https://protonmail.com    → Expected: 80-100 (Low Risk)');
console.log('');
console.log('Tracking-Heavy (Low Scores):');
console.log('• https://google.com        → Expected: 30-49 (High Risk)');
console.log('• https://facebook.com      → Expected: 20-40 (Critical)');
console.log('• https://amazon.com        → Expected: 40-60 (Medium Risk)');
console.log('');

console.log('🔍 DEBUGGING CHECKLIST:');
console.log('=======================');
console.log('');
console.log('If popup shows "Analyzing..." forever:');
console.log('• Check console for "Content script: Sending analysis"');
console.log('• Check console for "Service worker: Received message"');
console.log('• Check console for "Popup: Received PAGE_ANALYSIS_COMPLETE"');
console.log('');
console.log('If popup shows data but UI doesn\'t update:');
console.log('• Click "🧪 TEST UI" button - should work immediately');
console.log('• Check console for "Popup: updateUI called"');
console.log('• Check console for DOM element errors');
console.log('');
console.log('If nothing works:');
console.log('• Reload extension in chrome://extensions/');
console.log('• Check for JavaScript errors in console');
console.log('• Try incognito mode');
console.log('');

console.log('✅ EXPECTED WORKING BEHAVIOR:');
console.log('==============================');
console.log('• Popup opens instantly');
console.log('• Shows test data immediately (score: 77)');
console.log('• TEST UI button works (score: 85)');
console.log('• Real analysis completes within 10 seconds');
console.log('• Dashboard opens with stats');
console.log('• Export downloads JSON file');
console.log('• Different sites show different scores');
console.log('');

console.log('🚀 READY TO TEST!');
console.log('==================');
console.log('Follow the steps above to test WebGuard.');
console.log('Report any issues you find!');
console.log('');
console.log('Happy testing! 🛡️');