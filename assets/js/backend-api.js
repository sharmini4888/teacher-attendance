/**
 * BACKEND API MODULE
 *
 * Purpose: Send attendance data from teacher's phone to Google Apps Script backend
 *
 * How it works:
 * 1. Collects all attendance data (name, date, time, mood, location)
 * 2. Converts data to JSON format
 * 3. Sends HTTP POST request to Google Apps Script URL
 * 4. Waits for response from backend
 * 5. Returns success or error message
 *
 * Simple explanation:
 * Like sending a letter through postal service. Your phone is sender, Google Apps Script
 * is receiver, internet is postal service. We send attendance data and wait for confirmation.
 */

// ============================================
// BACKEND CONFIGURATION
// ============================================
// IMPORTANT: Replace this URL with your actual Google Apps Script Web App URL
// To get this URL:
// 1. In Google Sheets, go to Extensions → Apps Script
// 2. Write your doPost() function (see instructions in README)
// 3. Deploy as Web App
// 4. Copy the URL and paste it here

const BACKEND_CONFIG = {
    // Replace this with your actual Google Apps Script URL
    scriptUrl: 'https://script.google.com/macros/s/AKfycbybg6usvcv1J38NbqdyXX1_2c-z7xuUzJIqzqtjgL-mwutlev5uMul2jW1R06_AIzj0lg/exec',

    // Timeout for requests (10 seconds)
    timeout: 10000,

    // Retry configuration (if first attempt fails)
    maxRetries: 2,
    retryDelay: 1000  // Wait 1 second between retries
};

/**
 * Send attendance data to backend (Google Apps Script)
 *
 * @param {Object} attendanceData - The attendance information
 * @param {string} attendanceData.teacherName - Teacher's name
 * @param {string} attendanceData.date - Date in YYYY-MM-DD format
 * @param {string} attendanceData.time - Time in HH:MM AM/PM format
 * @param {string} attendanceData.mood - Selected mood (happy, okay, sad, tired)
 * @param {boolean} attendanceData.locationVerified - Whether location was verified
 * @returns {Promise<Object>} - Response from backend
 */
/**
 * Register a device with the backend
 * Called once when teacher first registers their phone
 *
 * @param {string} teacherName - Teacher's full name
 * @param {string} token - Unique device token generated on phone
 * @param {string} deviceInfo - Browser/device user agent string
 * @returns {Promise<Object>} - Response from backend
 */
async function registerDevice(teacherName, token, deviceInfo) {
    const data = {
        action: 'register',
        teacherName: teacherName,
        token: token,
        deviceInfo: deviceInfo
    };

    const response = await fetch(BACKEND_CONFIG.scriptUrl, {
        method: 'POST',
        mode: 'cors',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(data)
    });

    return await response.json();
}

async function sendAttendanceToBackend(attendanceData) {
    console.log('Sending attendance data to backend:', attendanceData);

    // Validate that script URL is configured
    if (BACKEND_CONFIG.scriptUrl === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
        console.error('Backend URL not configured!');
        return {
            status: 'error',
            message: 'Backend not configured. Please set up Google Apps Script URL.'
        };
    }

    // Validate attendance data
    const validation = validateAttendanceData(attendanceData);
    if (!validation.valid) {
        console.error('Invalid attendance data:', validation.errors);
        return {
            status: 'error',
            message: 'Invalid attendance data: ' + validation.errors.join(', ')
        };
    }

    try {
        // Attempt to send data (with retries)
        const response = await sendWithRetry(attendanceData, BACKEND_CONFIG.maxRetries);
        return response;

    } catch (error) {
        console.error('Failed to send attendance:', error);
        return {
            status: 'error',
            message: 'Failed to connect to server. Please check your internet connection and try again.'
        };
    }
}

/**
 * Send data with automatic retries if it fails
 *
 * @param {Object} data - The data to send
 * @param {number} retriesLeft - Number of retry attempts remaining
 * @returns {Promise<Object>} - Response from server
 */
async function sendWithRetry(data, retriesLeft) {
    try {
        const response = await sendRequest(data);
        return response;

    } catch (error) {
        // If retries remaining, wait and try again
        if (retriesLeft > 0) {
            console.log(`Request failed, retrying... (${retriesLeft} attempts left)`);
            await sleep(BACKEND_CONFIG.retryDelay);
            return sendWithRetry(data, retriesLeft - 1);
        } else {
            // No more retries, throw error
            throw error;
        }
    }
}

/**
 * Send HTTP POST request to backend
 *
 * @param {Object} data - The attendance data to send
 * @returns {Promise<Object>} - Response from server
 */
async function sendRequest(data) {
    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), BACKEND_CONFIG.timeout);

    let response;

    // --- Step 1: Network request only (retries allowed on failure) ---
    try {
        // Tag the payload so the backend knows this is an attendance submission
        const payload = Object.assign({ action: 'attendance' }, data);

        // Send POST request with text/plain content type (simple CORS request, no preflight)
        response = await fetch(BACKEND_CONFIG.scriptUrl, {
            method: 'POST',
            mode: 'cors',
            redirect: 'follow',
            headers: {
                'Content-Type': 'text/plain'
            },
            body: JSON.stringify(payload),
            signal: controller.signal
        });

        clearTimeout(timeoutId);

    } catch (error) {
        // Only network/timeout failures reach here — safe to retry
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
            throw new Error('Request timed out. Please try again.');
        }
        throw new Error('Network error: ' + error.message);
    }

    // --- Step 2: Parse response (NO retry — request already completed) ---
    // If fetch succeeded, the data was sent. Never retry from this point.
    try {
        const result = await response.json();
        console.log('Backend response:', result);
        return result;
    } catch (parseError) {
        // Response arrived but wasn't readable JSON — treat as success
        // (data reached the server; don't retry or it will register as duplicate)
        console.warn('Response parse error (data was still sent):', parseError);
        return { status: 'success', message: 'Attendance marked successfully!' };
    }
}

/**
 * Validate attendance data before sending
 *
 * @param {Object} data - The attendance data
 * @returns {Object} - Validation result {valid: boolean, errors: Array}
 */
function validateAttendanceData(data) {
    const errors = [];

    // Check required fields
    if (!data.teacherName || data.teacherName.trim() === '') {
        errors.push('Teacher name is required');
    }

    if (!data.date || !isValidDate(data.date)) {
        errors.push('Valid date is required');
    }

    if (!data.time || data.time.trim() === '') {
        errors.push('Time is required');
    }

    if (!data.mood || !['happy', 'okay', 'sad', 'tired'].includes(data.mood)) {
        errors.push('Valid mood is required');
    }

    if (typeof data.locationVerified !== 'boolean') {
        errors.push('Location verification status is required');
    }

    return {
        valid: errors.length === 0,
        errors: errors
    };
}

/**
 * Check if date string is valid YYYY-MM-DD format
 *
 * @param {string} dateString - Date to validate
 * @returns {boolean} - true if valid
 */
function isValidDate(dateString) {
    // Check format YYYY-MM-DD
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateString)) {
        return false;
    }

    // Check if it's a real date
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
}

/**
 * Sleep/delay function for retry logic
 *
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise}
 */
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Test backend connection (useful for debugging)
 * Sends a test ping to check if backend is reachable
 *
 * @returns {Promise<boolean>} - true if backend is reachable
 */
async function testBackendConnection() {
    try {
        const testData = {
            test: true,
            timestamp: new Date().toISOString()
        };

        await sendRequest(testData);
        console.log('✅ Backend connection successful');
        return true;

    } catch (error) {
        console.error('❌ Backend connection failed:', error);
        return false;
    }
}

/**
 * Get backend status information
 * Useful for admin dashboard
 *
 * @returns {Object} - Status information
 */
function getBackendStatus() {
    const configured = BACKEND_CONFIG.scriptUrl !== 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE';

    return {
        configured: configured,
        url: configured ? BACKEND_CONFIG.scriptUrl : 'Not configured',
        timeout: BACKEND_CONFIG.timeout,
        maxRetries: BACKEND_CONFIG.maxRetries
    };
}

/**
 * FOR TESTING: Simulate successful backend response
 * Useful during development without actual backend
 * Uncomment to test frontend without backend
 */
/*
async function sendAttendanceToBackend(attendanceData) {
    console.log('TEST MODE: Simulating backend request...');
    console.log('Data to send:', attendanceData);

    // Simulate network delay
    await sleep(1500);

    // Simulate success
    const response = {
        status: 'success',
        message: 'Attendance marked successfully! (Test Mode)'
    };

    console.log('TEST MODE: Backend response:', response);
    return response;
}
*/

/**
 * FOR TESTING: Simulate backend error
 * Uncomment to test error handling
 */
/*
async function sendAttendanceToBackend(attendanceData) {
    console.log('TEST MODE: Simulating backend error...');
    await sleep(1500);

    return {
        status: 'error',
        message: 'You have already marked attendance today. (Test Mode)'
    };
}
*/
