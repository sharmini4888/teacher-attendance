/**
 * MOOD HANDLER MODULE
 *
 * Purpose: Handle mood selection and provide mood-based UI changes and feedback
 *
 * How it works:
 * 1. Teacher selects one of 4 moods: Happy, Okay, Sad, Tired
 * 2. UI background color changes smoothly to match mood
 * 3. Personalized, supportive message is generated based on mood
 * 4. Message is displayed with fade-in animation
 *
 * Simple explanation:
 * Like a kind friend who responds differently based on how you feel. If you're sad,
 * friend is extra supportive. If you're happy, friend celebrates with you!
 */

// ============================================
// MOOD-BASED FEEDBACK MESSAGES
// ============================================
// Each mood has multiple messages - one is randomly selected

const MOOD_MESSAGES = {
    happy: [
        "Wonderful to see you in great spirits today! Your positive energy brightens our school. ✨",
        "Your smile makes a difference! Have an amazing day ahead! 🌟",
        "So glad you're feeling happy today! Your enthusiasm is contagious. Keep shining! 🌞",
        "What a joy to have you here in such great spirits! Have a fantastic day! 💛"
    ],
    okay: [
        "Great to have you here! Wishing you a productive and peaceful day. 🌿",
        "Thank you for being here. Hope today brings you good moments! 🌸",
        "Steady and strong - that's wonderful! Have a pleasant day ahead. 🌱",
        "We appreciate you being here today. Wishing you all the best! 💙"
    ],
    sad: [
        "We're here for you. Remember, you're valued and appreciated. Take care today. 💙",
        "Some days are tough, but you're not alone. We hope your day gets better. 🌈",
        "Thank you for being here even when things feel hard. You're doing great. 🤗",
        "We see you and we care. Sending you warm thoughts for a better day ahead. 💜"
    ],
    tired: [
        "Rest is important! Thank you for showing up despite being tired. Take it easy today. ☕",
        "You're doing great by being here. Remember to care for yourself too. 🌙",
        "We appreciate your dedication, even when you're tired. Be gentle with yourself today. 🍃",
        "Thank you for your commitment. Hope you get some good rest soon! 💤"
    ]
};

// ============================================
// MOOD COLOR THEMES (matching CSS)
// ============================================
const MOOD_THEMES = {
    happy: {
        colorName: 'Fresh Green',
        gradient: 'linear-gradient(135deg, #A8E6A3 0%, #7EC877 100%)',
        className: 'happy-mode'
    },
    okay: {
        colorName: 'Calm Blue',
        gradient: 'linear-gradient(135deg, #A3D5FF 0%, #6BA3D9 100%)',
        className: 'okay-mode'
    },
    sad: {
        colorName: 'Gentle Lavender',
        gradient: 'linear-gradient(135deg, #D4C5E8 0%, #B4A1D3 100%)',
        className: 'sad-mode'
    },
    tired: {
        colorName: 'Warm Beige',
        gradient: 'linear-gradient(135deg, #F5E6D3 0%, #E8D4BB 100%)',
        className: 'tired-mode'
    }
};

/**
 * Change the UI theme based on selected mood
 * Applies a CSS class to body element that changes background color
 *
 * @param {string} mood - The selected mood (happy, okay, sad, tired)
 */
function changeMoodTheme(mood) {
    // Validate mood
    if (!MOOD_THEMES[mood]) {
        console.error('Invalid mood:', mood);
        return;
    }

    // Remove any existing mood classes
    document.body.classList.remove('happy-mode', 'okay-mode', 'sad-mode', 'tired-mode');

    // Add the new mood class
    document.body.classList.add(MOOD_THEMES[mood].className);

    console.log(`Theme changed to: ${MOOD_THEMES[mood].colorName}`);

    // Optional: Add haptic feedback (phone vibration) on supported devices
    if (navigator.vibrate) {
        navigator.vibrate(50); // Gentle 50ms vibration
    }
}

/**
 * Get a random feedback message based on mood
 *
 * @param {string} mood - The selected mood
 * @returns {string} - A supportive, personalized message
 */
function getMoodMessage(mood) {
    // Validate mood
    if (!MOOD_MESSAGES[mood]) {
        console.error('Invalid mood:', mood);
        return 'Thank you for marking your attendance! Have a great day! 🌟';
    }

    // Get array of messages for this mood
    const messages = MOOD_MESSAGES[mood];

    // Select a random message from the array
    const randomIndex = Math.floor(Math.random() * messages.length);
    const message = messages[randomIndex];

    console.log(`Generated ${mood} message:`, message);

    return message;
}

/**
 * Display feedback section with mood-based message and styling
 *
 * @param {string} mood - The selected mood
 */
function showFeedback(mood) {
    // Generate mood-based message
    const message = getMoodMessage(mood);

    // Update feedback section content
    document.getElementById('feedback-icon').textContent = getFeedbackIcon(mood);
    document.getElementById('feedback-title').textContent = 'Attendance Marked!';
    document.getElementById('feedback-message').textContent = message;

    // Show feedback section
    showSection('feedback-section');

    // Optional: Play success sound
    playSuccessSound();

    // Log for analytics (could be sent to backend later)
    console.log('Attendance marked with mood:', mood);
}

/**
 * Get appropriate icon for each mood
 *
 * @param {string} mood - The selected mood
 * @returns {string} - Emoji icon
 */
function getFeedbackIcon(mood) {
    const icons = {
        happy: '✅',
        okay: '✅',
        sad: '💙',
        tired: '✅'
    };

    return icons[mood] || '✅';
}

/**
 * Play a gentle success sound (optional enhancement)
 * Uses HTML5 Audio API
 */
function playSuccessSound() {
    try {
        // Create a gentle "ding" sound using Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        // Configure sound
        oscillator.frequency.value = 800; // Frequency in Hz (higher = higher pitch)
        oscillator.type = 'sine';         // Smooth sine wave

        // Volume envelope (fade out)
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

        // Play sound for 0.5 seconds
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);

    } catch (error) {
        // Audio not supported or blocked - that's okay, not critical
        console.log('Audio not available:', error);
    }
}

/**
 * Get mood statistics message (for future analytics)
 * This could be used on an admin dashboard
 *
 * @param {Array} moodData - Array of mood records
 * @returns {Object} - Mood statistics
 */
function getMoodStatistics(moodData) {
    const stats = {
        total: moodData.length,
        happy: 0,
        okay: 0,
        sad: 0,
        tired: 0
    };

    moodData.forEach(record => {
        if (stats.hasOwnProperty(record.mood)) {
            stats[record.mood]++;
        }
    });

    // Calculate percentages
    const percentages = {};
    Object.keys(stats).forEach(key => {
        if (key !== 'total') {
            percentages[key] = ((stats[key] / stats.total) * 100).toFixed(1) + '%';
        }
    });

    return {
        counts: stats,
        percentages: percentages,
        mostCommon: getMostCommonMood(stats)
    };
}

/**
 * Helper function to find most common mood
 *
 * @param {Object} stats - Mood count statistics
 * @returns {string} - Most common mood
 */
function getMostCommonMood(stats) {
    let maxCount = 0;
    let mostCommon = 'okay';

    Object.keys(stats).forEach(mood => {
        if (mood !== 'total' && stats[mood] > maxCount) {
            maxCount = stats[mood];
            mostCommon = mood;
        }
    });

    return mostCommon;
}

/**
 * Add custom message for specific mood (allows customization)
 *
 * @param {string} mood - The mood to add message to
 * @param {string} message - The custom message
 */
function addCustomMoodMessage(mood, message) {
    if (MOOD_MESSAGES[mood]) {
        MOOD_MESSAGES[mood].push(message);
        console.log(`Added custom message to ${mood} mood`);
    } else {
        console.error('Invalid mood:', mood);
    }
}

/**
 * Get mood description for accessibility
 *
 * @param {string} mood - The mood
 * @returns {string} - Description of the mood
 */
function getMoodDescription(mood) {
    const descriptions = {
        happy: 'Feeling great and energetic',
        okay: 'Feeling steady and calm',
        sad: 'Feeling down or struggling',
        tired: 'Feeling exhausted or weary'
    };

    return descriptions[mood] || 'Mood not specified';
}

/**
 * FOR TESTING: Log mood theme preview
 * Helps visualize different mood themes during development
 */
function previewMoodThemes() {
    console.log('=== MOOD THEME PREVIEW ===');

    Object.keys(MOOD_THEMES).forEach(mood => {
        console.log(`\n${mood.toUpperCase()}:`);
        console.log(`  Color: ${MOOD_THEMES[mood].colorName}`);
        console.log(`  Gradient: ${MOOD_THEMES[mood].gradient}`);
        console.log(`  Sample message: ${MOOD_MESSAGES[mood][0]}`);
    });
}

// Uncomment to preview all mood themes in console:
// previewMoodThemes();
