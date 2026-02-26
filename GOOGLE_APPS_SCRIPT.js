/**
 * ================================================
 * TEACHER ATTENDANCE SYSTEM - GOOGLE APPS SCRIPT
 * ================================================
 *
 * SETUP INSTRUCTIONS:
 * 1. Open your Google Sheet
 * 2. Go to Extensions → Apps Script
 * 3. Delete any existing code
 * 4. Copy and paste this entire file
 * 5. Save (Ctrl+S or Cmd+S)
 * 6. Deploy as Web App (see README for detailed steps)
 * 7. Copy the Web App URL and paste it in backend-api.js
 *
 * REQUIRED SHEETS IN YOUR GOOGLE SHEET:
 * - Daily_Attendance: Stores all attendance records
 * - Teacher_List: Master list of all teachers
 * - QR_Codes: Optional, for tracking generated QR codes
 */

/**
 * Handle POST requests from teacher's phone
 * This is the main entry point when attendance data is submitted
 *
 * @param {Object} e - Event object containing POST data
 * @returns {Object} - JSON response
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    Logger.log('Incoming request action: ' + data.action);

    // Route to the correct handler based on action
    if (data.action === 'register') {
      return handleDeviceRegistration(data);
    } else {
      return handleAttendance(data);
    }

  } catch (error) {
    Logger.log('ERROR in doPost: ' + error.toString());
    return createErrorResponse('Server error: ' + error.toString());
  }
}

// ============================================
// DEVICE REGISTRATION
// ============================================

/**
 * Handle device registration requests from teachers' phones.
 * Saves a new entry in the Device_Registry sheet with status "Pending".
 * Admin must manually change status to "Approved" in Google Sheets.
 */
function handleDeviceRegistration(data) {
  Logger.log('==== DEVICE REGISTRATION REQUEST ====');
  Logger.log('Teacher: ' + data.teacherName + ' | Token: ' + data.token);

  if (!data.teacherName || !data.token) {
    return createErrorResponse('Teacher name and device token are required.');
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // Create Device_Registry sheet if it doesn't exist
  let deviceSheet = ss.getSheetByName('Device_Registry');
  if (!deviceSheet) {
    deviceSheet = ss.insertSheet('Device_Registry');
    deviceSheet.appendRow(['Teacher_Name', 'Device_Token', 'Status', 'Registered_Date', 'Device_Info']);
    Logger.log('Created Device_Registry sheet');
  }

  const existing = deviceSheet.getDataRange().getValues();

  // Check if this token is already registered
  for (let i = 1; i < existing.length; i++) {
    if (existing[i][1] === data.token) {
      Logger.log('Token already exists for: ' + existing[i][0]);
      return createSuccessResponse('Device already registered. Waiting for admin approval if still Pending.');
    }
  }

  // Check if teacher already has an approved device
  for (let i = 1; i < existing.length; i++) {
    if (existing[i][0] === data.teacherName && existing[i][2] === 'Approved') {
      Logger.log('Teacher already has approved device: ' + data.teacherName);
      return createErrorResponse(
        data.teacherName + ' already has an approved device. Ask admin to remove the old entry in Device_Registry before registering a new phone.'
      );
    }
  }

  // Save new registration as Pending
  deviceSheet.appendRow([
    data.teacherName,
    data.token,
    'Pending',
    new Date().toISOString(),
    data.deviceInfo || 'Unknown'
  ]);

  Logger.log('Device registration saved as Pending for: ' + data.teacherName);
  return createSuccessResponse('Registration submitted! Ask admin to approve your device in Google Sheets → Device_Registry tab.');
}

/**
 * Validate that a device token belongs to the given teacher and is Approved.
 * Returns { valid: true } or { valid: false, error: '...' }
 */
function validateDeviceToken(teacherName, token) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const deviceSheet = ss.getSheetByName('Device_Registry');

  if (!deviceSheet) {
    return { valid: false, error: 'Device registry not found. Ask admin to set up the Device_Registry sheet.' };
  }

  const rows = deviceSheet.getDataRange().getValues();

  for (let i = 1; i < rows.length; i++) {
    const regName   = rows[i][0];
    const regToken  = rows[i][1];
    const regStatus = rows[i][2];

    if (regToken === token) {
      if (regName !== teacherName) {
        return { valid: false, error: 'This device is registered to a different teacher. Proxy attendance is not allowed.' };
      }
      if (regStatus !== 'Approved') {
        return { valid: false, error: 'Your device is pending admin approval. Please wait for the admin to approve your device.' };
      }
      return { valid: true };
    }
  }

  return { valid: false, error: 'This device is not registered. Please register your device first.' };
}

// ============================================
// ATTENDANCE HANDLING
// ============================================

/**
 * Handle attendance submission from a registered, approved device.
 */
function handleAttendance(data) {
  Logger.log('==== NEW ATTENDANCE REQUEST ====');
  Logger.log('Received data: ' + JSON.stringify(data));
  Logger.log('Timestamp: ' + new Date().toISOString());

  // Step 1: Validate device token
  if (!data.deviceToken) {
    return createErrorResponse('Device token missing. Please register your device first.');
  }

  const deviceCheck = validateDeviceToken(data.teacherName, data.deviceToken);
  if (!deviceCheck.valid) {
    Logger.log('Device validation failed: ' + deviceCheck.error);
    return createErrorResponse(deviceCheck.error);
  }

  Logger.log('Device validated for: ' + data.teacherName);

  // Step 2: Get attendance sheet
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const attendanceSheet = ss.getSheetByName('Daily_Attendance');

  if (!attendanceSheet) {
    throw new Error('Daily_Attendance sheet not found. Please create it.');
  }

  // Step 3: Validate attendance data fields
  const validation = validateAttendanceData(data);
  if (!validation.valid) {
    Logger.log('Validation failed: ' + validation.error);
    return createErrorResponse(validation.error);
  }

  // Step 4: Check for duplicate attendance (same teacher, same day)
  const isDuplicate = checkDuplicateAttendance(attendanceSheet, data.teacherName, data.date);
  if (isDuplicate) {
    Logger.log('Duplicate attendance attempt by: ' + data.teacherName);
    return createErrorResponse('You have already marked attendance today.');
  }

  // Step 5: Save attendance record
  const saved = saveAttendanceRecord(attendanceSheet, data);
  if (saved) {
    Logger.log('Attendance saved successfully for: ' + data.teacherName);
    return createSuccessResponse('Attendance marked successfully!');
  } else {
    throw new Error('Failed to save attendance record');
  }
}

/**
 * Validate attendance data before processing
 *
 * @param {Object} data - Attendance data to validate
 * @returns {Object} - {valid: boolean, error: string}
 */
function validateAttendanceData(data) {
  // Check required fields
  if (!data.teacherName || data.teacherName.trim() === '') {
    return { valid: false, error: 'Teacher name is required' };
  }

  if (!data.date || !isValidDateFormat(data.date)) {
    return { valid: false, error: 'Valid date is required (YYYY-MM-DD format)' };
  }

  if (!data.time || data.time.trim() === '') {
    return { valid: false, error: 'Time is required' };
  }

  if (!data.mood || !['happy', 'okay', 'sad', 'tired'].includes(data.mood)) {
    return { valid: false, error: 'Valid mood is required (happy, okay, sad, or tired)' };
  }

  if (typeof data.locationVerified !== 'boolean') {
    return { valid: false, error: 'Location verification status is required' };
  }

  // Check if date is today (prevent backdating)
  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  if (data.date !== today) {
    return { valid: false, error: 'Can only mark attendance for today' };
  }

  return { valid: true };
}

/**
 * Check if date string is in valid YYYY-MM-DD format
 *
 * @param {string} dateString - Date string to validate
 * @returns {boolean}
 */
function isValidDateFormat(dateString) {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  return regex.test(dateString);
}

/**
 * Check if teacher has already marked attendance for the given date
 *
 * @param {Sheet} sheet - The attendance sheet
 * @param {string} teacherName - Teacher's name
 * @param {string} date - Date to check (YYYY-MM-DD)
 * @returns {boolean} - true if duplicate found
 */
function checkDuplicateAttendance(sheet, teacherName, date) {
  // Get all data from sheet
  const data = sheet.getDataRange().getValues();

  // Skip header row (row 0), check each attendance record
  for (let i = 1; i < data.length; i++) {
    const recordDate = data[i][0];
    const recordName = data[i][1];

    // Convert date to string for comparison
    let recordDateStr;
    if (recordDate instanceof Date) {
      recordDateStr = Utilities.formatDate(
        recordDate,
        Session.getScriptTimeZone(),
        'yyyy-MM-dd'
      );
    } else {
      recordDateStr = recordDate.toString();
    }

    // Check if same teacher and same date
    if (recordDateStr === date && recordName === teacherName) {
      return true; // Duplicate found!
    }
  }

  return false; // No duplicate
}

/**
 * Save attendance record to Google Sheet
 *
 * @param {Sheet} sheet - The attendance sheet
 * @param {Object} data - Attendance data to save
 * @returns {boolean} - true if saved successfully
 */
function saveAttendanceRecord(sheet, data) {
  try {
    // Build Google Maps link from coordinates for easy verification
    const mapsLink = (data.latitude && data.longitude)
      ? 'https://maps.google.com/?q=' + data.latitude + ',' + data.longitude
      : 'N/A';

    // Prepare row data with geo-tag columns
    const rowData = [
      data.date,                                          // Column A: Date
      data.teacherName,                                   // Column B: Teacher Name
      data.time,                                          // Column C: Time
      data.mood,                                          // Column D: Mood
      'Present',                                          // Column E: Status
      data.locationVerified ? 'Yes' : 'No',              // Column F: Location Verified
      data.latitude  || 'N/A',                           // Column G: Latitude
      data.longitude || 'N/A',                           // Column H: Longitude
      data.distanceFromSchool !== null
        ? data.distanceFromSchool + 'm' : 'N/A',         // Column I: Distance from School
      mapsLink                                            // Column J: Google Maps Link
    ];

    // Append new row to sheet
    sheet.appendRow(rowData);

    Logger.log('Geo-tag saved: lat=' + data.latitude + ', lon=' + data.longitude + ', dist=' + data.distanceFromSchool + 'm');

    return true;

  } catch (error) {
    Logger.log('Error saving record: ' + error.toString());
    return false;
  }
}

/**
 * Create a success JSON response
 *
 * @param {string} message - Success message
 * @returns {TextOutput} - JSON response
 */
function createSuccessResponse(message) {
  return ContentService
    .createTextOutput(JSON.stringify({
      status: 'success',
      message: message,
      timestamp: new Date().toISOString()
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Create an error JSON response
 *
 * @param {string} message - Error message
 * @returns {TextOutput} - JSON response
 */
function createErrorResponse(message) {
  return ContentService
    .createTextOutput(JSON.stringify({
      status: 'error',
      message: message,
      timestamp: new Date().toISOString()
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * ================================================
 * AUTOMATIC ABSENT MARKING
 * ================================================
 *
 * This function runs automatically at 9:00 AM every day
 * It marks all teachers who didn't mark attendance as "Absent"
 *
 * SETUP:
 * 1. In Apps Script, click the clock icon (Triggers)
 * 2. Add Trigger
 * 3. Function: markAbsentees
 * 4. Event source: Time-driven
 * 5. Type: Day timer
 * 6. Time: 9 AM to 10 AM
 * 7. Save
 */
function markAbsentees() {
  try {
    Logger.log('==== RUNNING AUTO-ABSENT MARKING ====');
    Logger.log('Time: ' + new Date().toISOString());

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const attendanceSheet = ss.getSheetByName('Daily_Attendance');
    const teacherSheet = ss.getSheetByName('Teacher_List');

    // Verify sheets exist
    if (!attendanceSheet || !teacherSheet) {
      throw new Error('Required sheets not found');
    }

    // Get today's date
    const today = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone(),
      'yyyy-MM-dd'
    );

    Logger.log('Checking attendance for date: ' + today);

    // Get all teachers from Teacher_List
    const teacherData = teacherSheet.getDataRange().getValues();
    const allTeachers = [];

    // Skip header row, get all teacher names
    for (let i = 1; i < teacherData.length; i++) {
      const teacherName = teacherData[i][1]; // Column B: Name
      if (teacherName && teacherName.trim() !== '') {
        allTeachers.push(teacherName);
      }
    }

    Logger.log('Total teachers: ' + allTeachers.length);

    // Get today's attendance records
    const attendanceData = attendanceSheet.getDataRange().getValues();
    const presentToday = [];

    // Check who has already marked attendance today
    for (let i = 1; i < attendanceData.length; i++) {
      const recordDate = attendanceData[i][0];

      // Convert to string for comparison
      let recordDateStr;
      if (recordDate instanceof Date) {
        recordDateStr = Utilities.formatDate(
          recordDate,
          Session.getScriptTimeZone(),
          'yyyy-MM-dd'
        );
      } else {
        recordDateStr = recordDate.toString();
      }

      // If this record is for today, add teacher to present list
      if (recordDateStr === today) {
        const teacherName = attendanceData[i][1]; // Column B: Teacher Name
        presentToday.push(teacherName);
      }
    }

    Logger.log('Present today: ' + presentToday.length);

    // Find absent teachers and mark them
    let absentCount = 0;

    for (let i = 0; i < allTeachers.length; i++) {
      const teacherName = allTeachers[i];

      // If teacher is not in present list, mark as absent
      if (!presentToday.includes(teacherName)) {
        attendanceSheet.appendRow([
          today,          // Date
          teacherName,    // Teacher Name
          'N/A',          // Time
          'N/A',          // Mood
          'Absent',       // Status
          'N/A',          // Location Verified
          'N/A',          // Latitude
          'N/A',          // Longitude
          'N/A',          // Distance from School
          'N/A'           // Maps Link
        ]);

        Logger.log('Marked absent: ' + teacherName);
        absentCount++;
      }
    }

    Logger.log('==== ABSENT MARKING COMPLETED ====');
    Logger.log('Absent teachers: ' + absentCount);

  } catch (error) {
    Logger.log('ERROR in markAbsentees: ' + error.toString());
    Logger.log('Stack trace: ' + error.stack);

    // Optionally, send email notification about the error
    // MailApp.sendEmail('admin@school.com', 'Absent Marking Error', error.toString());
  }
}

/**
 * ================================================
 * TESTING & UTILITY FUNCTIONS
 * ================================================
 */

/**
 * Test the entire setup
 * Run this function to verify everything is configured correctly
 */
function testSetup() {
  Logger.log('==== TESTING SETUP ====');

  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // Check spreadsheet
  Logger.log('Spreadsheet name: ' + ss.getName());
  Logger.log('Spreadsheet ID: ' + ss.getId());

  // Check sheets
  const sheets = ss.getSheets();
  Logger.log('\nSheets found: ' + sheets.length);
  sheets.forEach(sheet => {
    Logger.log('  - ' + sheet.getName() + ' (' + sheet.getLastRow() + ' rows)');
  });

  // Check for required sheets
  const requiredSheets = ['Daily_Attendance', 'Teacher_List'];
  let allSheetsPresent = true;

  requiredSheets.forEach(sheetName => {
    const sheet = ss.getSheetByName(sheetName);
    if (sheet) {
      Logger.log('\n✅ ' + sheetName + ' sheet exists');
    } else {
      Logger.log('\n❌ ' + sheetName + ' sheet MISSING');
      allSheetsPresent = false;
    }
  });

  // Check timezone
  Logger.log('\nTimezone: ' + Session.getScriptTimeZone());

  // Check current date/time
  const now = new Date();
  Logger.log('Current time: ' + now.toISOString());
  Logger.log('Current date (formatted): ' + Utilities.formatDate(now, Session.getScriptTimeZone(), 'yyyy-MM-dd'));

  if (allSheetsPresent) {
    Logger.log('\n==== ✅ SETUP TEST PASSED ====');
  } else {
    Logger.log('\n==== ❌ SETUP TEST FAILED ====');
    Logger.log('Please create missing sheets');
  }
}

/**
 * Test with sample attendance data
 * Run this to simulate a teacher marking attendance
 */
function testWithSampleData() {
  Logger.log('==== TESTING WITH SAMPLE DATA ====');

  const sampleData = {
    teacherName: 'Test Teacher',
    date: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd'),
    time: '8:45 AM',
    mood: 'happy',
    locationVerified: true
  };

  Logger.log('Sample data: ' + JSON.stringify(sampleData));

  // Simulate POST request
  const mockEvent = {
    postData: {
      contents: JSON.stringify(sampleData)
    }
  };

  const response = doPost(mockEvent);
  Logger.log('Response: ' + response.getContent());

  Logger.log('==== TEST COMPLETED ====');
}

/**
 * Clear all test data (use carefully!)
 * This removes all rows except headers in Daily_Attendance
 */
function clearTestData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const attendanceSheet = ss.getSheetByName('Daily_Attendance');

  if (attendanceSheet.getLastRow() > 1) {
    const numRows = attendanceSheet.getLastRow() - 1;
    attendanceSheet.deleteRows(2, numRows);
    Logger.log('Cleared ' + numRows + ' rows of test data');
  } else {
    Logger.log('No data to clear');
  }
}

/**
 * Get attendance statistics for a specific date
 * Useful for admin dashboard
 *
 * @param {string} date - Date in YYYY-MM-DD format (optional, defaults to today)
 * @returns {Object} - Statistics object
 */
function getAttendanceStats(date) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const attendanceSheet = ss.getSheetByName('Daily_Attendance');

  // Use today if no date provided
  if (!date) {
    date = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }

  const data = attendanceSheet.getDataRange().getValues();

  const stats = {
    date: date,
    total: 0,
    present: 0,
    absent: 0,
    moods: {
      happy: 0,
      okay: 0,
      sad: 0,
      tired: 0
    }
  };

  // Count records for the specified date
  for (let i = 1; i < data.length; i++) {
    let recordDateStr;
    if (data[i][0] instanceof Date) {
      recordDateStr = Utilities.formatDate(data[i][0], Session.getScriptTimeZone(), 'yyyy-MM-dd');
    } else {
      recordDateStr = data[i][0].toString();
    }

    if (recordDateStr === date) {
      stats.total++;

      const status = data[i][4]; // Column E: Status
      if (status === 'Present') {
        stats.present++;

        const mood = data[i][3]; // Column D: Mood
        if (stats.moods.hasOwnProperty(mood)) {
          stats.moods[mood]++;
        }
      } else if (status === 'Absent') {
        stats.absent++;
      }
    }
  }

  Logger.log('Stats for ' + date + ': ' + JSON.stringify(stats));
  return stats;
}
