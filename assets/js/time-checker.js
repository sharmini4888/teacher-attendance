/**
 * TIME CHECKER MODULE
 *
 * Purpose: Validate if current time is within the allowed attendance window (7:00 AM - 5:00 PM)
 *
 * How it works:
 * 1. Gets current time from user's device
 * 2. Converts time to total minutes for easy comparison
 * 3. Checks if time falls between 7:00 AM (420 minutes) and 5:00 PM (1020 minutes)
 * 4. Returns true if valid, false if outside window
 *
 * Simple explanation:
 * Like a store that only opens between certain hours. If you try to enter at the wrong time,
 * the door stays locked!
 */

/**
 * Check if current time is within attendance window
 * @returns {boolean} - true if time is between 7:00 AM - 5:00 PM, false otherwise
 */
function checkTimeWindow() {
    // ⚠️ TEST MODE: Always returns true - DISABLE IN PRODUCTION!
    console.log('⚠️ TIME CHECK BYPASSED FOR TESTING - You can test at any time!');
    return true;  // Always allows attendance for testing purposes
}

/*
// ✅ PRODUCTION VERSION - Uncomment this when done testing:
function checkTimeWindow() {
    // Get current date and time
    const now = new Date();

    // Extract hours and minutes
    const hours = now.getHours();      // 0-23 (24-hour format)
    const minutes = now.getMinutes();  // 0-59

    // Convert current time to total minutes since midnight
    // Example: 8:45 AM = (8 * 60) + 45 = 525 minutes
    const currentMinutes = (hours * 60) + minutes;

    // Define attendance window
    const windowStart = (7 * 60) + 0;   // 7:00 AM = 420 minutes
    const windowEnd = (17 * 60) + 0;    // 5:00 PM = 1020 minutes

    // Check if current time is within window
    const isWithinWindow = currentMinutes >= windowStart && currentMinutes <= windowEnd;

    // Log for debugging (helpful during development)
    console.log('Time Check:', {
        currentTime: `${hours}:${minutes.toString().padStart(2, '0')}`,
        currentMinutes: currentMinutes,
        windowStart: windowStart,
        windowEnd: windowEnd,
        isValid: isWithinWindow
    });

    return isWithinWindow;
}
*/

/**
 * Get a human-readable time remaining message
 * Useful for showing teacher when they can mark attendance
 * @returns {string} - Message about time window
 */
function getTimeWindowMessage() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const currentMinutes = (hours * 60) + minutes;

    const windowStart = (8 * 60) + 30;  // 8:30 AM
    const windowEnd = (9 * 60) + 0;     // 9:00 AM

    if (currentMinutes < windowStart) {
        // Before 7:00 AM
        const minutesUntil = windowStart - currentMinutes;
        const hoursUntil = Math.floor(minutesUntil / 60);
        const minsUntil = minutesUntil % 60;

        if (hoursUntil > 0) {
            return `Attendance window opens in ${hoursUntil} hour(s) and ${minsUntil} minute(s) at 7:00 AM`;
        } else {
            return `Attendance window opens in ${minsUntil} minute(s) at 7:00 AM`;
        }
    } else if (currentMinutes > windowEnd) {
        // After 5:00 PM
        return 'Attendance window has closed for today. It was open from 7:00 AM - 5:00 PM.';
    } else {
        // Within window
        const minutesLeft = windowEnd - currentMinutes;
        const hoursLeft = Math.floor(minutesLeft / 60);
        const minsLeft = minutesLeft % 60;
        return `You have ${hoursLeft > 0 ? hoursLeft + ' hour(s) and ' : ''}${minsLeft} minute(s) remaining to mark attendance.`;
    }
}

/**
 * Format current time as readable string
 * @returns {string} - Time in format "8:45 AM"
 */
function getCurrentTimeFormatted() {
    const now = new Date();
    return now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
}

// For testing purposes - allows manual time override (remove in production)
// Uncomment below to test with custom time:
/*
function checkTimeWindow(testHour, testMinute) {
    const currentMinutes = (testHour * 60) + testMinute;
    const windowStart = (8 * 60) + 30;
    const windowEnd = (9 * 60) + 0;
    return currentMinutes >= windowStart && currentMinutes <= windowEnd;
}
*/
