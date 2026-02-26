# 🚀 Quick Start Guide - Teacher Attendance System

This guide will get you up and running in **30 minutes**!

---

## ⚡ Prerequisites

- Google account (for Google Sheets)
- Text editor (VS Code, Notepad++, or any code editor)
- Modern web browser (Chrome, Firefox, Safari)
- Basic understanding of copying/pasting code

---

## 📋 Step-by-Step Setup

### Step 1: Create Google Sheets Database (5 minutes)

1. **Go to Google Sheets**: https://sheets.google.com
2. **Create new sheet**: Click "+ Blank"
3. **Name it**: "Teacher Attendance System"

4. **Create Sheet 1 - Daily_Attendance**:
   - Rename "Sheet1" to "Daily_Attendance"
   - Add headers in row 1:
     ```
     Date | Teacher_Name | Time | Mood | Status | Location_Verified
     ```

5. **Create Sheet 2 - Teacher_List**:
   - Click "+" to add new sheet
   - Name it "Teacher_List"
   - Add headers:
     ```
     Teacher_ID | Name | Department | Phone
     ```
   - Add sample teachers:
     ```
     T001 | Mr. Sharma   | Math    | 9876543210
     T002 | Ms. Gupta    | English | 9876543211
     T003 | Dr. Patel    | Science | 9876543212
     ```

6. **Create Sheet 3 - QR_Codes** (optional):
   - Click "+" to add new sheet
   - Name it "QR_Codes"
   - Add headers:
     ```
     Date | QR_Value | Generated_Time
     ```

---

### Step 2: Set Up Google Apps Script (10 minutes)


1. **Open Apps Script**:
   - In your Google Sheet, go to **Extensions** → **Apps Script**

2. **Copy the Backend Code**:
   - Open the file `GOOGLE_APPS_SCRIPT.js` (in your project folder)
   - Copy ALL the code
   - In Apps Script editor, delete any existing code
   - Paste the copied code

3. **Save**:
   - Click the save icon 💾 or press Ctrl+S (Cmd+S on Mac)
   - Name the project: "Teacher Attendance Backend"

4. **Test the Setup**:
   - At the top, change the function dropdown from "doPost" to "testSetup"
   - Click the Run button ▶️
   - Authorize the script when prompted (click "Review Permissions")
   - Choose your Google account
   - Click "Advanced" → "Go to [project name] (unsafe)" → "Allow"
   - Check execution log (click "Execution log" at bottom)
   - Should see "✅ SETUP TEST PASSED"

5. **Deploy as Web App**:
   - Click **Deploy** button (top right) → **New deployment**
   - Click the gear icon ⚙️ next to "Select type"
   - Choose **Web app**
   - Settings:
     - Description: "Teacher Attendance API v1"
     - Execute as: "Me"
     - Who has access: **"Anyone"**
   - Click **Deploy**
   - **IMPORTANT**: Copy the Web App URL (looks like: https://script.google.com/macros/s/...)
   - Click **Done**

6. **Set Up Auto-Absent Trigger**:
   - Click the clock icon ⏰ on the left sidebar (Triggers)
   - Click **+ Add Trigger** (bottom right)
   - Settings:
     - Function to run: **markAbsentees**
     - Deployment: Head
     - Event source: **Time-driven**
     - Type of time based trigger: **Day timer**
     - Time of day: **9am to 10am**
   - Click **Save**

---

### Step 3: Configure Your Code (5 minutes)

1. **Update Backend URL**:
   - Open `assets/js/backend-api.js`
   - Find line 20-ish (BACKEND_CONFIG)
   - Replace `'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE'` with the URL you copied
   - Should look like:
     ```javascript
     scriptUrl: 'https://script.google.com/macros/s/AKfycbx.../exec',
     ```
   - Save the file

2. **Update School Location**:
   - Open `assets/js/location-checker.js`
   - Find line 25-ish (SCHOOL_LOCATION)
   - **Get your school coordinates**:
     - Open Google Maps
     - Search for your school
     - Right-click on the school building
     - Click on the coordinates shown (they'll be copied)
   - Replace the example coordinates:
     ```javascript
     const SCHOOL_LOCATION = {
         latitude: 28.6139,   // Replace with your school's latitude
         longitude: 77.2090,  // Replace with your school's longitude
         radiusMeters: 50
     };
     ```
   - Save the file

---

### Step 4: Test Locally (5 minutes)

**For VS Code users:**
1. Install "Live Server" extension
2. Right-click on `teacher/mark-attendance.html`
3. Select "Open with Live Server"
4. App opens in browser

**For other editors:**
1. Open `teacher/mark-attendance.html` directly in Chrome/Firefox
2. Note: Camera/GPS might not work without HTTPS

**What to test:**
- Does the page load?
- Can you click "Start Attendance Process"?
- Does it check time/location? (might fail if outside 8:30-9am or not at school)

---

### Step 5: Deploy Online (5 minutes)

**Option A: GitHub Pages (Recommended)**

1. **Create GitHub account**: https://github.com (if you don't have one)

2. **Create new repository**:
   - Click "+" → "New repository"
   - Name: "teacher-attendance"
   - Public
   - Click "Create repository"

3. **Upload files**:
   - Click "uploading an existing file"
   - Drag and drop ALL your project files
   - Click "Commit changes"

4. **Enable GitHub Pages**:
   - Go to Settings → Pages
   - Source: "Deploy from a branch"
   - Branch: "main" or "master"
   - Click "Save"
   - Wait 2-3 minutes

5. **Get your URL**:
   - Your app will be live at: `https://yourusername.github.io/teacher-attendance/teacher/mark-attendance.html`
   - Copy this URL

**Option B: Netlify (Alternative)**

1. Go to https://netlify.com
2. Sign up (free)
3. Drag and drop your project folder
4. Done! Get your URL

---

## 🎯 Testing the Complete Flow

### Test as Admin:

1. Open `admin/generate-qr.html` (use your deployed URL or local server)
2. Click "Generate Today's QR Code"
3. You should see a QR code with today's date
4. Take a screenshot or keep this window open

### Test as Teacher:

1. Open `teacher/mark-attendance.html` on your **phone** (use deployed URL)
2. Click "Start Attendance Process"
3. **Expected results**:
   - ✅ If 8:30-9:00 AM and at school: Proceeds to QR scanner
   - ❌ If wrong time: Shows error message
   - ❌ If wrong location: Shows error message
4. If QR scanner opens, scan the QR code you generated
5. Select a mood (Happy, Okay, Sad, Tired)
6. Watch the background color change!
7. Should show success message

### Verify in Google Sheets:

1. Open your Google Sheet
2. Check "Daily_Attendance" sheet
3. You should see a new row with:
   - Today's date
   - Teacher name
   - Time
   - Selected mood
   - Status: "Present"
   - Location: "Yes"

---

## 🐛 Quick Troubleshooting

### "Backend not configured" error
- **Fix**: Make sure you updated the `scriptUrl` in `backend-api.js`

### Camera not working
- **Fix**:
  - Must use HTTPS (not file://)
  - Allow camera permissions when browser asks
  - Make sure camera isn't being used by another app

### Location not working
- **Fix**:
  - Enable GPS on phone
  - Allow location permissions
  - Wait a few seconds for GPS to lock

### "Outside time window" error
- **For testing only**: In `time-checker.js`, temporarily change the function to:
  ```javascript
  function checkTimeWindow() {
      return true; // Allow any time for testing
  }
  ```
- **Remember to change it back for production!**

### "Too far from school" error
- **For testing only**: In `location-checker.js`, temporarily change:
  ```javascript
  async function checkLocation() {
      return true; // Skip location check for testing
  }
  ```
- **Remember to change it back for production!**

### Backend not receiving data
- Check Google Apps Script is deployed as "Anyone" can access
- Check the Web App URL is correct
- Check Google Apps Script Executions log for errors
- Try redeploying the Web App

---

## ✅ Success Checklist

After setup, verify these:

- [ ] Google Sheet created with 3 sheets
- [ ] Teacher data added to Teacher_List
- [ ] Google Apps Script code pasted and saved
- [ ] testSetup() ran successfully
- [ ] Web App deployed and URL copied
- [ ] Auto-absent trigger set up for 9am daily
- [ ] Backend URL updated in backend-api.js
- [ ] School coordinates updated in location-checker.js
- [ ] App deployed online (GitHub Pages or Netlify)
- [ ] Admin QR generation works
- [ ] Teacher attendance flow works end-to-end
- [ ] Data saves to Google Sheets correctly

---

## 🎓 What to Do Next

1. **Share URLs with staff**:
   - Admin URL: For generating daily QR codes
   - Teacher URL: For marking attendance

2. **Morning routine**:
   - Admin generates QR code at 8:00 AM
   - Display QR code on staff room screen
   - Teachers mark attendance between 8:30-9:00 AM
   - Auto-absent runs at 9:00 AM

3. **Monitor attendance**:
   - Check Google Sheets daily
   - Create charts/graphs for analysis
   - Export data for reports

4. **Collect feedback**:
   - Ask teachers about their experience
   - Note any issues or suggestions
   - Make improvements as needed

---

## 📞 Need Help?

If stuck:
1. Check browser console (F12) for errors
2. Check Google Apps Script execution logs
3. Re-read this guide carefully
4. Review the main README.md for detailed explanations

---

## 🎉 Congratulations!

You've successfully set up a complete teacher attendance system with:
- ✅ Location verification
- ✅ Time restrictions
- ✅ QR code security
- ✅ Mood tracking
- ✅ Auto-absent marking
- ✅ Cloud storage

**Total setup time: ~30 minutes**

Now you can track attendance efficiently and gain insights into teacher wellbeing!

---

## 🔄 Regular Maintenance

**Daily**: Generate new QR code each morning
**Weekly**: Review attendance data, check for patterns
**Monthly**: Export data for reports and analysis
**As needed**: Update teacher list, adjust school coordinates

---

**Happy attendance tracking! 🚀**
