/**
 * QR SCANNER MODULE
 *
 * Purpose: Open phone camera and scan QR codes to verify attendance
 *
 * How it works:
 * 1. Uses html5-qrcode library (already included in HTML)
 * 2. Requests camera permission from browser
 * 3. Shows live camera feed on screen
 * 4. Continuously scans for QR codes
 * 5. When QR detected, extracts the data (date)
 * 6. Calls success callback with QR data
 *
 * Simple explanation:
 * Like using your phone to scan barcodes at a store. Camera looks at QR code,
 * reads the pattern, and tells us what's inside (today's date).
 */

// Global variable to store scanner instance
let html5QrcodeScanner = null;

/**
 * Initialize and start the QR code scanner
 * Opens camera and begins scanning
 */
function startQRScanner() {
    // Get the div element where camera preview will appear
    const qrReaderElement = document.getElementById('qr-reader');

    if (!qrReaderElement) {
        console.error('QR reader element not found');
        return;
    }

    // Configuration for the QR scanner
    const config = {
        fps: 10,                    // Scans per second (10 is good balance of speed/battery)
        qrbox: {                    // Size of scanning box
            width: 250,
            height: 250
        },
        aspectRatio: 1.0,           // Square aspect ratio
        disableFlip: false          // Allow flipping for front/back camera
    };

    // Create new scanner instance
    html5QrcodeScanner = new Html5Qrcode('qr-reader');

    // Start scanning using back camera
    html5QrcodeScanner.start(
        { facingMode: "environment" },  // Use back camera (front camera would be "user")
        config,
        onScanSuccess,                  // Called when QR code detected
        onScanFailure                   // Called continuously when no QR detected
    ).catch(err => {
        // Handle errors (camera permission denied, no camera, etc.)
        console.error('Unable to start QR scanner:', err);
        handleScannerError(err);
    });

    console.log('QR Scanner started');
}

/**
 * Success callback - called when QR code is successfully scanned
 * @param {string} decodedText - The data inside the QR code
 * @param {object} decodedResult - Additional scan information
 */
function onScanSuccess(decodedText, decodedResult) {
    console.log('QR Code detected:', decodedText);

    // Stop the scanner (prevents multiple scans)
    stopQRScanner();

    // Call the global callback function defined in main HTML
    // This function validates the QR data and proceeds with attendance
    if (typeof window.onQRScanSuccess === 'function') {
        window.onQRScanSuccess(decodedText);
    }
}

/**
 * Failure callback - called repeatedly when no QR code is in view
 * This is normal and expected - we don't need to do anything here
 * @param {string} error - Error message (usually "No QR code found")
 */
function onScanFailure(error) {
    // Don't log this - it happens constantly while scanning
    // Only log if it's an actual error (not just "no code found")
    if (!error.includes('No') && !error.includes('NotFoundException')) {
        console.warn('QR Scan warning:', error);
    }
}

/**
 * Stop the QR scanner and release camera
 * Important to call this to free up the camera for other apps
 */
function stopQRScanner() {
    if (html5QrcodeScanner) {
        html5QrcodeScanner.stop()
            .then(() => {
                console.log('QR Scanner stopped successfully');
                // Clear the scanner instance
                html5QrcodeScanner = null;
            })
            .catch(err => {
                console.error('Error stopping scanner:', err);
            });
    }
}

/**
 * Handle camera/scanner errors with user-friendly messages
 * @param {Error} error - The error object
 */
function handleScannerError(error) {
    let userMessage = 'Unable to access camera. ';

    // Check error type and provide specific guidance
    const errorString = error.toString().toLowerCase();

    if (errorString.includes('permission') || errorString.includes('denied')) {
        userMessage += 'Please allow camera permission in your browser settings and try again.';
    } else if (errorString.includes('not found') || errorString.includes('notfound')) {
        userMessage += 'No camera detected on this device.';
    } else if (errorString.includes('insecure') || errorString.includes('https')) {
        userMessage += 'Camera only works on secure connections (HTTPS). Please use a secure URL.';
    } else if (errorString.includes('use') || errorString.includes('busy')) {
        userMessage += 'Camera is being used by another application. Please close other apps and try again.';
    } else {
        userMessage += 'Please check your camera and try again.';
    }

    // Show error to user
    if (typeof showError === 'function') {
        showError(userMessage);
    } else {
        alert(userMessage);
    }
}

/**
 * Check if device has camera support
 * Useful to call before attempting to start scanner
 * @returns {Promise<boolean>}
 */
async function checkCameraSupport() {
    try {
        // Check if mediaDevices API is available
        if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
            console.log('Media devices not supported');
            return false;
        }

        // Get list of available media devices
        const devices = await navigator.mediaDevices.enumerateDevices();

        // Check if any video input devices (cameras) exist
        const hasCamera = devices.some(device => device.kind === 'videoinput');

        console.log('Camera available:', hasCamera);
        return hasCamera;

    } catch (error) {
        console.error('Error checking camera support:', error);
        return false;
    }
}

/**
 * Request camera permission upfront (optional, improves UX)
 * Shows permission prompt before scanner starts
 * @returns {Promise<boolean>} - true if permission granted
 */
async function requestCameraPermission() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });

        // Permission granted! Stop the stream (we'll start it again with QR scanner)
        stream.getTracks().forEach(track => track.stop());

        console.log('Camera permission granted');
        return true;

    } catch (error) {
        console.error('Camera permission denied:', error);
        return false;
    }
}

/**
 * Get list of available cameras (for multi-camera devices)
 * Useful if you want to let user choose between front/back camera
 * @returns {Promise<Array>} - Array of camera devices
 */
async function getAvailableCameras() {
    try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const cameras = devices.filter(device => device.kind === 'videoinput');

        console.log('Available cameras:', cameras);
        return cameras;

    } catch (error) {
        console.error('Error getting cameras:', error);
        return [];
    }
}

/**
 * FOR TESTING: Simulate QR scan (useful during development without camera)
 * Uncomment to test without actual QR code scanning
 */
/*
function startQRScanner() {
    console.log('TEST MODE: Simulating QR scan...');

    // Simulate successful scan after 2 seconds
    setTimeout(() => {
        const today = new Date().toISOString().split('T')[0];
        console.log('TEST MODE: Simulated QR scan:', today);

        if (typeof window.onQRScanSuccess === 'function') {
            window.onQRScanSuccess(today);
        }
    }, 2000);
}
*/
