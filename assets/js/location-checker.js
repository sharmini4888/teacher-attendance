/**
 * LOCATION CHECKER MODULE
 *
 * Purpose: Verify that the teacher is physically at school using GPS coordinates
 *
 * How it works:
 * 1. Requests user's location permission from browser
 * 2. Gets current GPS coordinates (latitude, longitude)
 * 3. Calculates distance to school using Haversine formula
 * 4. Checks if distance is within allowed radius (50 meters)
 * 5. Returns true if at school, false if too far away
 *
 * Simple explanation:
 * Like a security guard checking if you're actually at the school gate. Uses GPS satellites
 * (invisible signals from space) to know exactly where you are!
 */

// ============================================
// SCHOOL LOCATION CONFIGURATION
// ============================================
// IMPORTANT: Change these coordinates to your actual school location!
// To find your school's coordinates:
// 1. Open Google Maps
// 2. Right-click on your school building
// 3. Click on the coordinates shown (they'll be copied)
// 4. Replace the values below

const SCHOOL_LOCATION = {
    latitude: 11.114119820517178,     // Your school's latitude
    longitude: 76.93806769534166,     // Your school's longitude
    radiusMeters: 100       // Allow attendance within 100 meters of school (accounts for GPS accuracy)
};

/**
 * Main function to check if user is at school location
 * Returns a Promise because GPS lookup takes time
 * @returns {Promise<boolean>} - true if at school, false otherwise
 */
/**
 * Check if the teacher is physically at school.
 * Returns a result object with coordinates for geo-tagging.
 *
 * @returns {Promise<{valid, latitude, longitude, distanceMeters, message}>}
 */
async function checkLocation() {
    // Check if browser supports geolocation
    if (!navigator.geolocation) {
        throw new Error('Your browser does not support location services. Please use Chrome or Firefox.');
    }

    // Get current GPS position
    const position = await getUserLocation();

    const userLat = position.coords.latitude;
    const userLon = position.coords.longitude;

    console.log('User Location:', { latitude: userLat, longitude: userLon });
    console.log('School Location:', SCHOOL_LOCATION);

    // Calculate distance between user and school using Haversine formula
    const distance = calculateDistance(
        userLat, userLon,
        SCHOOL_LOCATION.latitude, SCHOOL_LOCATION.longitude
    );

    const distanceMeters = Math.round(distance);
    const isAtSchool = distance <= SCHOOL_LOCATION.radiusMeters;

    console.log(`Distance to school: ${distanceMeters}m | Allowed: ${SCHOOL_LOCATION.radiusMeters}m | Valid: ${isAtSchool}`);

    return {
        valid: isAtSchool,
        latitude: userLat,
        longitude: userLon,
        distanceMeters: distanceMeters,
        message: getDistanceMessage(distance)
    };
}

/**
 * Get user's current GPS location using browser's Geolocation API
 * @returns {Promise<GeolocationPosition>}
 */
function getUserLocation() {
    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
            // Success callback
            (position) => {
                resolve(position);
            },
            // Error callback
            (error) => {
                let errorMessage = 'Location access denied';

                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = 'Location permission denied. Please enable location access.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = 'Location information unavailable. Please check your GPS.';
                        break;
                    case error.TIMEOUT:
                        errorMessage = 'Location request timed out. Please try again.';
                        break;
                }

                reject(new Error(errorMessage));
            },
            // Options
            {
                enableHighAccuracy: true,  // Use GPS for better accuracy
                timeout: 10000,            // Wait max 10 seconds
                maximumAge: 0              // Don't use cached location
            }
        );
    });
}

/**
 * Calculate distance between two GPS coordinates using Haversine formula
 *
 * The Haversine formula calculates the shortest distance between two points
 * on a sphere (Earth), given their latitude and longitude.
 *
 * Mathematical explanation (simplified):
 * - Earth is approximately a sphere with radius 6,371 km
 * - We convert lat/lon angles to distances using trigonometry
 * - Formula accounts for Earth's curvature
 *
 * @param {number} lat1 - First point latitude
 * @param {number} lon1 - First point longitude
 * @param {number} lat2 - Second point latitude
 * @param {number} lon2 - Second point longitude
 * @returns {number} - Distance in meters
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
    // Earth's radius in meters
    const R = 6371000;

    // Convert degrees to radians
    // (Math functions in JavaScript use radians, not degrees)
    const φ1 = toRadians(lat1);
    const φ2 = toRadians(lat2);
    const Δφ = toRadians(lat2 - lat1);
    const Δλ = toRadians(lon2 - lon1);

    // Haversine formula
    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    // Distance in meters
    const distance = R * c;

    return distance;
}

/**
 * Convert degrees to radians
 * @param {number} degrees
 * @returns {number} radians
 */
function toRadians(degrees) {
    return degrees * (Math.PI / 180);
}

/**
 * Get distance message for user feedback
 * @param {number} distance - Distance in meters
 * @returns {string} - Human-readable distance message
 */
function getDistanceMessage(distance) {
    if (distance < 10) {
        return 'You are at school ✅';
    } else if (distance < 50) {
        return `You are ${Math.round(distance)}m from school - within range ✅`;
    } else if (distance < 100) {
        return `You are ${Math.round(distance)}m from school - too far ❌`;
    } else if (distance < 1000) {
        return `You are ${Math.round(distance)}m from school - please come closer ❌`;
    } else {
        const km = (distance / 1000).toFixed(1);
        return `You are ${km}km from school - must be at school to mark attendance ❌`;
    }
}

/**
 * FOR TESTING: Simulate location (useful during development)
 * Remove or comment out in production
 */
/*
async function checkLocation() {
    // Simulate being at school
    const atSchool = true;
    console.log('TEST MODE: Location check simulated as', atSchool);
    return atSchool;
}
*/
