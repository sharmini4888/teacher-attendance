# 🧪 Testing Guide - Teacher Attendance System

Complete testing checklist to ensure everything works before deploying to teachers.

---

## 🎯 Testing Strategy

Test in this order:
1. **Unit Testing**: Test individual components
2. **Integration Testing**: Test components working together
3. **User Testing**: Test complete user flows
4. **Edge Cases**: Test error scenarios

---

## 1️⃣ Unit Testing

### Test Time Checker

**File**: `assets/js/time-checker.js`

**Test Cases**:

```javascript
// Open browser console (F12) and run these tests:

// Test 1: Before 8:30 AM
console.log('Test 1 - Before window:', checkTimeWindow(8, 20)); // Should be false

// Test 2: At 8:30 AM
console.log('Test 2 - Start of window:', checkTimeWindow(8, 30)); // Should be true

// Test 3: During window
console.log('Test 3 - During window:', checkTimeWindow(8, 45)); // Should be true

// Test 4: At 9:00 AM
console.log('Test 4 - End of window:', checkTimeWindow(9, 0)); // Should be true

// Test 5: After 9:00 AM
console.log('Test 5 - After window:', checkTimeWindow(9, 5)); // Should be false

// Test 6: Get time message
console.log('Test 6 - Time message:', getTimeWindowMessage());
```

**Expected Results**:
- ✅ Only returns true between 8:30-9:00 AM
- ✅ Returns appropriate messages for each time

---

### Test Location Checker

**File**: `assets/js/location-checker.js`

**Test Cases**:

```javascript
// Test distance calculation (in browser console)

// Test 1: Same location (0 meters)
const distance1 = calculateDistance(28.6139, 77.2090, 28.6139, 77.2090);
console.log('Test 1 - Same location:', distance1); // Should be ~0

// Test 2: 10 meters away
const distance2 = calculateDistance(28.6139, 77.2090, 28.6140, 77.2090);
console.log('Test 2 - Close distance:', distance2); // Should be ~10-15m

// Test 3: 1 km away
const distance3 = calculateDistance(28.6139, 77.2090, 28.6239, 77.2090);
console.log('Test 3 - Far distance:', distance3); // Should be ~1000m

// Test 4: Get distance message
console.log('Test 4 - Distance message:', getDistanceMessage(25));
console.log('Test 5 - Distance message:', getDistanceMessage(500));
```

**Live Testing**:
1. Enable location in browser
2. Call `checkLocation()` while at school
3. Should return true
4. Move 100m away and test again
5. Should return false

---

### Test Mood Handler

**File**: `assets/js/mood-handler.js`

**Test Cases**:

```javascript
// Test in browser console

// Test 1: Change theme to each mood
changeMoodTheme('happy');   // Should see green background
setTimeout(() => changeMoodTheme('okay'), 2000);    // Blue background
setTimeout(() => changeMoodTheme('sad'), 4000);     // Lavender background
setTimeout(() => changeMoodTheme('tired'), 6000);   // Beige background

// Test 2: Get messages for each mood
console.log('Happy message:', getMoodMessage('happy'));
console.log('Okay message:', getMoodMessage('okay'));
console.log('Sad message:', getMoodMessage('sad'));
console.log('Tired message:', getMoodMessage('tired'));

// Test 3: Get different messages (randomization)
for (let i = 0; i < 5; i++) {
    console.log(`Happy ${i}:`, getMoodMessage('happy'));
}

// Test 4: Preview all themes
previewMoodThemes();
```

**Expected Results**:
- ✅ Background colors change smoothly
- ✅ Each mood has multiple messages
- ✅ Messages are supportive and appropriate

---

### Test Backend API

**File**: `assets/js/backend-api.js`

**Test Cases**:

```javascript
// Test validation

// Test 1: Valid data
const validData = {
    teacherName: 'Test Teacher',
    date: '2026-02-09',
    time: '8:45 AM',
    mood: 'happy',
    locationVerified: true
};
console.log('Valid:', validateAttendanceData(validData)); // Should be {valid: true}

// Test 2: Missing teacher name
const invalidData1 = {...validData, teacherName: ''};
console.log('Missing name:', validateAttendanceData(invalidData1)); // Should be {valid: false}

// Test 3: Invalid mood
const invalidData2 = {...validData, mood: 'excited'};
console.log('Invalid mood:', validateAttendanceData(invalidData2)); // Should be {valid: false}

// Test 4: Invalid date format
const invalidData3 = {...validData, date: '09-02-2026'};
console.log('Invalid date:', validateAttendanceData(invalidData3)); // Should be {valid: false}

// Test 5: Check backend status
console.log('Backend status:', getBackendStatus());
```

---

## 2️⃣ Integration Testing

### Test Complete Flow (With Test Mode)

1. **Enable Test Mode**: Uncomment test functions in:
   - `qr-scanner.js` (simulate QR scan)
   - `location-checker.js` (bypass GPS)
   - `backend-api.js` (simulate backend)

2. **Test Flow**:
   ```
   Open mark-attendance.html
   → Click "Start"
   → Should pass time/location checks
   → Should show simulated QR scan
   → Click a mood button
   → Should see color change
   → Should see success message
   ```

3. **Verify**:
   - ✅ All sections appear in correct order
   - ✅ Transitions are smooth
   - ✅ Colors change based on mood
   - ✅ Success message appears

---

### Test QR Code Generation

1. **Open**: `admin/generate-qr.html`

2. **Test Cases**:
   - Click "Generate Today's QR Code"
   - ✅ QR code appears
   - ✅ Shows today's date below QR
   - ✅ Action buttons appear
   - Click "Print" → ✅ Print dialog opens
   - Click "Download" → ✅ PNG file downloads
   - Click "Regenerate" → ✅ New QR generated

3. **Verify QR Content**:
   - Scan QR with phone's camera app
   - Should see today's date (YYYY-MM-DD format)

---

## 3️⃣ User Flow Testing

### Admin Flow

**Prerequisites**: Admin page hosted on web server

**Steps**:
1. Open admin page in browser
2. Click "Generate Today's QR Code"
3. Display on screen or print
4. Leave visible in staff room

**Expected**:
- ✅ QR code is clear and scannable
- ✅ Date is correct
- ✅ Can be displayed/printed easily

---

### Teacher Flow (Happy Path)

**Prerequisites**:
- Time: 8:30-9:00 AM
- Location: At school
- QR code generated and visible

**Steps**:
1. Open teacher page on phone
2. Click "Start Attendance Process"
3. Wait for validation
4. Scan QR code (point camera at QR)
5. Select "Happy" mood
6. Read feedback message
7. Click "Done"

**Expected**:
- ✅ Time validation passes
- ✅ Location validation passes
- ✅ QR scanner opens camera
- ✅ QR scans successfully
- ✅ Mood buttons appear
- ✅ Background turns green
- ✅ Success message appears
- ✅ Data saves to Google Sheets

---

### Teacher Flow (With Errors)

**Test 1: Wrong Time**
- Try at 10:00 AM
- ✅ Should show: "Attendance can only be marked between 8:30 AM and 9:00 AM"
- ✅ Shows "Try Again" button

**Test 2: Wrong Location**
- Try from home (100m+ away)
- ✅ Should show: "You must be at school to mark attendance"
- ✅ Shows "Try Again" button

**Test 3: Invalid QR Code**
- Scan yesterday's QR code
- ✅ Should show: "Invalid QR code. Please scan today's QR code"
- ✅ Returns to start

**Test 4: Duplicate Attendance**
- Mark attendance successfully once
- Try to mark again same day
- ✅ Should show: "You have already marked attendance today"
- ✅ Data not duplicated in Google Sheets

---

## 4️⃣ Backend Testing

### Test Google Apps Script

**In Apps Script Editor**:

1. **Test Setup**:
   ```javascript
   // Run testSetup() function
   // Check execution log
   ```
   - ✅ Should show "✅ SETUP TEST PASSED"
   - ✅ All required sheets present

2. **Test with Sample Data**:
   ```javascript
   // Run testWithSampleData() function
   // Check execution log
   ```
   - ✅ Should show "Response: {status: 'success'}"
   - ✅ Check Google Sheet - new row should appear

3. **Test Duplicate Check**:
   ```javascript
   // Run testWithSampleData() twice
   // Second time should fail with duplicate error
   ```
   - ✅ First run: Success
   - ✅ Second run: "You have already marked attendance today"

4. **Test Auto-Absent**:
   ```javascript
   // Run markAbsentees() function manually
   // Check execution log
   ```
   - ✅ Should show "Absent teachers: X"
   - ✅ Check Google Sheet - absent teachers marked

5. **Test Statistics**:
   ```javascript
   // Run getAttendanceStats() function
   // Check execution log
   ```
   - ✅ Should show counts of present/absent
   - ✅ Should show mood breakdown

---

## 5️⃣ Device Testing

### Desktop Browsers

Test on:
- ✅ Chrome (Windows/Mac)
- ✅ Firefox (Windows/Mac)
- ✅ Safari (Mac)
- ✅ Edge (Windows)

**What to test**:
- Page loads correctly
- Buttons work
- Colors display correctly
- Admin QR generation works

---

### Mobile Devices

Test on:
- ✅ Android Chrome
- ✅ iPhone Safari
- ✅ Android Firefox

**What to test**:
- Responsive layout (fits screen)
- Touch interactions work
- Camera opens for QR scanning
- GPS location works
- Colors display correctly
- Feedback messages readable

---

## 6️⃣ Security Testing

### Test Time Validation

- ✅ Cannot mark before 8:30 AM
- ✅ Cannot mark after 9:00 AM
- ✅ Can only mark during window

### Test Location Validation

- ✅ Cannot mark from home
- ✅ Cannot mark from far locations
- ✅ Can only mark at school

### Test QR Validation

- ✅ Yesterday's QR rejected
- ✅ Random QR rejected
- ✅ Only today's QR accepted

### Test Duplicate Prevention

- ✅ Cannot mark twice same day
- ✅ Error message shown
- ✅ No duplicate rows in database

---

## 7️⃣ Performance Testing

### Load Testing

1. **Multiple teachers simultaneously**:
   - Have 5+ people mark attendance at same time
   - ✅ All should succeed
   - ✅ No data loss
   - ✅ No conflicts

2. **Large dataset**:
   - Add 100+ attendance records
   - ✅ Duplicate check still fast
   - ✅ Sheet loads quickly

---

## 8️⃣ Accessibility Testing

### Keyboard Navigation

- ✅ Can use Tab to navigate buttons
- ✅ Enter/Space activates buttons
- ✅ Focus indicators visible

### Screen Reader

- ✅ Buttons have clear labels
- ✅ Error messages are announced
- ✅ Form fields have labels

### Color Contrast

- ✅ Text readable on all mood colors
- ✅ Buttons have sufficient contrast
- ✅ Works in high contrast mode

---

## 9️⃣ Error Handling Testing

### Network Errors

1. **Disconnect internet**:
   - Try to mark attendance
   - ✅ Shows: "Network error" message
   - ✅ Doesn't crash

2. **Slow connection**:
   - Throttle network to 3G
   - ✅ Shows loading spinner
   - ✅ Eventually succeeds or times out gracefully

### Permission Errors

1. **Deny camera permission**:
   - ✅ Shows helpful error message
   - ✅ Tells user how to fix

2. **Deny location permission**:
   - ✅ Shows helpful error message
   - ✅ Tells user how to fix

---

## 🔟 Regression Testing

Before any code changes:

1. ✅ Run all unit tests
2. ✅ Test complete user flow
3. ✅ Verify data saves correctly
4. ✅ Check no new console errors
5. ✅ Test on multiple devices

---

## ✅ Pre-Deployment Checklist

Before going live:

**Configuration**:
- [ ] Backend URL updated in backend-api.js
- [ ] School coordinates updated in location-checker.js
- [ ] Time window is correct (8:30-9:00 AM)
- [ ] Test modes disabled (no bypassing security)

**Backend**:
- [ ] Google Sheets set up correctly
- [ ] Apps Script deployed as Web App
- [ ] Auto-absent trigger configured
- [ ] Test attendance saved successfully

**Frontend**:
- [ ] Hosted on HTTPS (not file://)
- [ ] All pages load correctly
- [ ] No console errors
- [ ] Works on target devices

**Testing**:
- [ ] Admin can generate QR codes
- [ ] Teachers can mark attendance
- [ ] Data saves to Google Sheets
- [ ] All validations working
- [ ] Error messages clear and helpful

**Documentation**:
- [ ] URLs shared with staff
- [ ] Instructions provided
- [ ] Support contact available

---

## 📊 Testing Log Template

Use this to track your testing:

```
Date: __________
Tester: __________

Test Case: __________
Expected Result: __________
Actual Result: __________
Status: ✅ PASS / ❌ FAIL

Issues Found:
1. __________
2. __________

Notes:
__________
```

---

## 🐛 Common Issues & Fixes

| Issue | Cause | Fix |
|-------|-------|-----|
| Camera won't open | Not on HTTPS | Deploy to HTTPS hosting |
| Location always fails | Wrong coordinates | Update school location |
| Backend not responding | Wrong URL | Check scriptUrl in backend-api.js |
| QR scan fails | Poor lighting | Use good lighting, hold steady |
| Time validation fails | Wrong timezone | Check device time settings |
| Duplicate not detected | Sheet name wrong | Verify sheet name is "Daily_Attendance" |

---

## 📞 Testing Support

If tests fail:
1. Check browser console (F12) for errors
2. Check Apps Script execution logs
3. Review this testing guide
4. Check code against original files

---

**Happy testing! 🧪**
