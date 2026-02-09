# 🎓 Teacher Attendance System

A location-based teacher attendance web app with mood tracking, built for beginners learning web development.

## ✨ Features

- 📍 **GPS Location Verification** - Teachers must be at school to mark attendance
- ⏰ **Time Window Restriction** - Attendance only between 8:30-9:00 AM
- 📱 **QR Code Scanning** - Daily QR code verification for security
- 😊 **Mood Tracking** - Teachers select their mood with supportive feedback
- 🎨 **Color-Coded UI** - Background changes based on selected mood
- ☁️ **Cloud Storage** - Data stored in Google Sheets (no server needed!)
- 🚫 **Duplicate Prevention** - Can't mark attendance twice in one day
- 🤖 **Auto-Absent Marking** - Automatically marks absent teachers after 9:00 AM

---

## 📁 Project Structure

```
Teacher-Attendance/
├── admin/
│   └── generate-qr.html          # Admin page to generate daily QR codes
├── teacher/
│   └── mark-attendance.html      # Teacher page to mark attendance
├── assets/
│   ├── css/
│   │   └── styles.css            # All styling and mood-based colors
│   └── js/
│       ├── qr-scanner.js         # QR code scanning logic
│       ├── location-checker.js   # GPS location verification
│       ├── time-checker.js       # Time window validation (8:30-9:00 AM)
│       ├── mood-handler.js       # Mood selection and UI color changes
│       └── backend-api.js        # Communication with Google Sheets
├── libraries/
│   └── html5-qrcode.min.js       # QR scanning library
└── README.md                      # This file
```

---

## 🚀 Setup Instructions

### Step 1: Set Up Google Sheets Database

1. **Create a new Google Sheet** named "Teacher Attendance System"

2. **Create Sheet 1: Daily_Attendance** with these columns:
   ```
   Date | Teacher_Name | Time | Mood | Status | Location_Verified
   ```

3. **Create Sheet 2: Teacher_List** with these columns:
   ```
   Teacher_ID | Name | Department | Phone
   ```

4. **Create Sheet 3: QR_Codes** with these columns:
   ```
   Date | QR_Value | Generated_Time
   ```

5. **Add sample teacher data** to `Teacher_List` sheet:
   ```
   T001 | Mr. Sharma   | Math    | 9876543210
   T002 | Ms. Gupta    | English | 9876543211
   T003 | Dr. Patel    | Science | 9876543212
   ```

### Step 2: Create Google Apps Script Backend

1. In your Google Sheet, go to **Extensions** → **Apps Script**

2. Delete any existing code and paste this complete script:

```javascript
// Google Apps Script Backend for Teacher Attendance System

/**
 * Handle POST requests from teacher's phone
 * This function receives attendance data and saves it to Google Sheets
 */
function doPost(e) {
  try {
    // Parse incoming JSON data
    const data = JSON.parse(e.postData.contents);

    // Log for debugging
    Logger.log('Received attendance data: ' + JSON.stringify(data));

    // Get the spreadsheet
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const attendanceSheet = ss.getSheetByName('Daily_Attendance');

    // Check for duplicate attendance (same teacher, same day)
    const isDuplicate = checkDuplicateAttendance(
      attendanceSheet,
      data.teacherName,
      data.date
    );

    if (isDuplicate) {
      return ContentService
        .createTextOutput(JSON.stringify({
          status: 'error',
          message: 'You have already marked attendance today.'
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // Save attendance record
    attendanceSheet.appendRow([
      data.date,
      data.teacherName,
      data.time,
      data.mood,
      'Present',
      data.locationVerified ? 'Yes' : 'No'
    ]);

    // Return success response
    return ContentService
      .createTextOutput(JSON.stringify({
        status: 'success',
        message: 'Attendance marked successfully!'
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    Logger.log('Error: ' + error.toString());

    return ContentService
      .createTextOutput(JSON.stringify({
        status: 'error',
        message: 'Server error: ' + error.toString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Check if teacher has already marked attendance today
 */
function checkDuplicateAttendance(sheet, teacherName, date) {
  const data = sheet.getDataRange().getValues();

  // Skip header row, check each record
  for (let i = 1; i < data.length; i++) {
    const recordDate = data[i][0];
    const recordName = data[i][1];

    // Convert dates to strings for comparison
    const recordDateStr = Utilities.formatDate(
      new Date(recordDate),
      Session.getScriptTimeZone(),
      'yyyy-MM-dd'
    );

    if (recordDateStr === date && recordName === teacherName) {
      return true; // Duplicate found
    }
  }

  return false; // No duplicate
}

/**
 * Mark absent teachers (Run this daily at 9:00 AM via trigger)
 */
function markAbsentees() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const attendanceSheet = ss.getSheetByName('Daily_Attendance');
  const teacherSheet = ss.getSheetByName('Teacher_List');

  // Get today's date
  const today = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone(),
    'yyyy-MM-dd'
  );

  // Get all teachers
  const teachers = teacherSheet.getDataRange().getValues();

  // Get today's attendance records
  const attendanceData = attendanceSheet.getDataRange().getValues();
  const presentToday = [];

  for (let i = 1; i < attendanceData.length; i++) {
    const recordDate = Utilities.formatDate(
      new Date(attendanceData[i][0]),
      Session.getScriptTimeZone(),
      'yyyy-MM-dd'
    );

    if (recordDate === today) {
      presentToday.push(attendanceData[i][1]); // Teacher name
    }
  }

  // Mark absent teachers
  for (let i = 1; i < teachers.length; i++) {
    const teacherName = teachers[i][1];

    if (!presentToday.includes(teacherName)) {
      // Teacher is absent, add record
      attendanceSheet.appendRow([
        today,
        teacherName,
        'N/A',
        'N/A',
        'Absent',
        'N/A'
      ]);

      Logger.log('Marked absent: ' + teacherName);
    }
  }
}

/**
 * Test function to verify setup
 */
function testSetup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  Logger.log('Spreadsheet ID: ' + ss.getId());
  Logger.log('Sheet names: ' + ss.getSheets().map(s => s.getName()).join(', '));
  Logger.log('Setup test completed successfully!');
}
```

3. **Deploy the Web App:**
   - Click the **Deploy** button (top right)
   - Select **New deployment**
   - Click the gear icon ⚙️ next to "Select type"
   - Choose **Web app**
   - Fill in these settings:
     - **Description**: "Teacher Attendance API"
     - **Execute as**: "Me"
     - **Who has access**: "Anyone"
   - Click **Deploy**
   - **Copy the Web App URL** (you'll need this!)
   - Click **Done**

4. **Set Up Auto-Absent Trigger:**
   - In Apps Script, click the clock icon ⏰ (Triggers) on the left
   - Click **Add Trigger**
   - Settings:
     - Function: `markAbsentees`
     - Deployment: Head
     - Event source: Time-driven
     - Type: Day timer
     - Time: 9 AM to 10 AM
   - Click **Save**

### Step 3: Configure the Web App

1. **Update Backend URL** in `assets/js/backend-api.js`:
   ```javascript
   const BACKEND_CONFIG = {
       scriptUrl: 'PASTE_YOUR_GOOGLE_APPS_SCRIPT_URL_HERE',
       // ... rest of config
   };
   ```

2. **Update School Location** in `assets/js/location-checker.js`:
   ```javascript
   const SCHOOL_LOCATION = {
       latitude: 28.6139,   // Your school's latitude
       longitude: 77.2090,  // Your school's longitude
       radiusMeters: 50
   };
   ```

   **To find your school's coordinates:**
   - Open Google Maps
   - Right-click on your school building
   - Click on the coordinates shown (they'll be copied)
   - Paste them in the code above

### Step 4: Host the Web App

**Option A: Local Testing (for development)**
1. Install a local web server (e.g., Live Server for VS Code)
2. Open `teacher/mark-attendance.html` through the server
3. Note: Camera and GPS require HTTPS or localhost

**Option B: GitHub Pages (recommended for production)**
1. Create a GitHub account (if you don't have one)
2. Create a new repository named "teacher-attendance"
3. Upload all project files
4. Go to Settings → Pages
5. Enable GitHub Pages from main branch
6. Your app will be live at: `https://yourusername.github.io/teacher-attendance/`

**Option C: Other Free Hosting**
- Netlify (netlify.com)
- Vercel (vercel.com)
- Firebase Hosting

**IMPORTANT:** Your app MUST be served over HTTPS for camera and GPS to work on mobile devices!

---

## 📱 How to Use

### For Administrators:

1. Open `admin/generate-qr.html` each morning
2. Click "Generate Today's QR Code"
3. Display the QR code on staff room screen OR print it
4. QR code automatically contains today's date for verification

### For Teachers:

1. Open the attendance app on your phone (between 8:30-9:00 AM)
2. Ensure you're at school (GPS verification)
3. Click "Start Attendance Process"
4. Scan the QR code displayed in staff room
5. Select your current mood (Happy, Okay, Sad, Tired)
6. Receive personalized, supportive feedback
7. Done! Background color changes based on your mood

---

## 🎨 Mood-Based Features

### Color Themes:
- **Happy** 😊 → Soft Green (#A8E6A3)
- **Okay** 😌 → Calm Blue (#A3D5FF)
- **Sad** 😔 → Lavender (#D4C5E8)
- **Tired** 😴 → Warm Beige (#F5E6D3)

### Supportive Messages:
Each mood has multiple personalized, encouraging messages that rotate randomly. Messages are always respectful and supportive, especially for negative moods.

---

## 🔒 Security Features

1. **Time-Based Access**: Only works 8:30-9:00 AM
2. **Location Verification**: Must be within 50m of school
3. **QR Code Validation**: Must match today's date
4. **Duplicate Prevention**: Can't mark twice per day
5. **Data Validation**: All inputs validated before saving

---

## 🛠️ Troubleshooting

### Camera Not Working
- **Issue**: "Camera permission denied"
- **Solution**:
  - Allow camera access in browser settings
  - Make sure app is served over HTTPS
  - Check if another app is using the camera

### Location Not Working
- **Issue**: "Location unavailable"
- **Solution**:
  - Enable GPS on your phone
  - Allow location access in browser
  - Make sure app is served over HTTPS
  - Wait a few seconds for GPS to acquire signal

### "Outside Time Window" Error
- **Issue**: Can't mark attendance
- **Solution**:
  - Check if it's actually between 8:30-9:00 AM
  - Verify your device's time is correct
  - For testing, you can temporarily modify `time-checker.js`

### Backend Not Responding
- **Issue**: "Failed to connect to server"
- **Solution**:
  - Check internet connection
  - Verify Google Apps Script URL is correct in `backend-api.js`
  - Make sure Apps Script is deployed as "Anyone" can access
  - Check Google Sheets is not deleted

### QR Code Invalid
- **Issue**: "Invalid QR code"
- **Solution**:
  - Generate a fresh QR code for today
  - Make sure QR code is not from yesterday
  - Ensure good lighting when scanning
  - Hold phone steady

---

## 🧪 Testing Tips

### Test Without Camera/GPS:
You can enable test mode to bypass camera and GPS checks during development:

**In `qr-scanner.js`**: Uncomment the test mode at the bottom
**In `location-checker.js`**: Uncomment the test mode at the bottom

### Test Outside Time Window:
Temporarily modify `time-checker.js` to allow all hours:
```javascript
return true; // Allow attendance at any time (for testing only!)
```

### Test Backend Without Apps Script:
Uncomment the test mode in `backend-api.js` to simulate responses

---

## 📊 Viewing Attendance Data

All attendance records are stored in Google Sheets:
- Open your "Teacher Attendance System" Google Sheet
- Check the "Daily_Attendance" sheet for all records
- Data includes: Date, Name, Time, Mood, Status, Location Verified

You can create charts, pivot tables, or export to Excel for analysis.

---

## 🎓 Learning Outcomes

By building this project, you'll learn:
- HTML structure and forms
- CSS styling and animations
- JavaScript functions and async/await
- Browser APIs (Camera, GPS, Fetch)
- Backend communication
- Database concepts
- User experience design
- Error handling
- Security considerations

---

## 🚀 Future Enhancements (Optional)

1. **Teacher Login System** - Add authentication for better security
2. **SMS Notifications** - Text absent teachers
3. **Dashboard** - Visual analytics for admin
4. **Late Marking** - Allow late attendance with different status
5. **Multiple Schools** - Support for different school locations
6. **Offline Support** - Save data locally if internet down
7. **Photo Capture** - Optional selfie with attendance
8. **Export Reports** - Download monthly reports as PDF

---

## 📝 Important Notes

- **HTTPS Required**: Camera and GPS only work on HTTPS or localhost
- **Privacy**: Mood data is confidential - handle with care
- **Testing**: Always test thoroughly before deploying to teachers
- **Backup**: Google Sheets auto-saves, but export backups weekly
- **Updates**: If you modify code, clear browser cache on devices

---

## 🆘 Support

If you encounter issues:
1. Check the browser console (F12) for error messages
2. Review the troubleshooting section above
3. Verify all setup steps were completed
4. Check Google Apps Script logs (in Apps Script, go to Executions)

---

## 📄 License

This project is free to use and modify for educational purposes.

---

## 🙏 Credits

Built as a beginner-friendly learning project for understanding:
- Frontend web development
- Backend APIs
- Cloud storage
- User experience design

**Technologies Used:**
- HTML5, CSS3, JavaScript (ES6+)
- Google Apps Script
- Google Sheets
- html5-qrcode library

---

## 🎯 Quick Start Checklist

- [ ] Create Google Sheet with 3 sheets
- [ ] Add teacher data to Teacher_List
- [ ] Create Google Apps Script
- [ ] Deploy Apps Script as Web App
- [ ] Copy Web App URL
- [ ] Update backend URL in backend-api.js
- [ ] Update school coordinates in location-checker.js
- [ ] Set up auto-absent trigger in Apps Script
- [ ] Host the web app on HTTPS
- [ ] Test admin QR generation
- [ ] Test teacher attendance flow
- [ ] Verify data saves to Google Sheets

---

**Happy coding! 🚀**
