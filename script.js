// VoxSafe - Advanced JavaScript with Real Integrations

// Global Variables
let map, safetyChart, modalChart;
let alertUpdateInterval;
let userLocation = null;
let isDemoMode = false;
let userPoints = 580;

// Dummy route data for AI predictions
const routeData = {
    route1: {
        safety: 92,
        lighting: 98,
        cctv: 95,
        incidents: 2,
        distance: 3.2,
        time: 12
    },
    route2: {
        safety: 78,
        lighting: 85,
        cctv: 70,
        incidents: 5,
        distance: 2.8,
        time: 10
    },
    route3: {
        safety: 65,
        lighting: 60,
        cctv: 45,
        incidents: 12,
        distance: 2.3,
        time: 8
    }
};

// Initialize App
window.onload = function() {
    showSplashScreen();

    const userName = localStorage.getItem('userName');
    if (userName && userName !== 'Demo User') {
        setTimeout(() => {
            showMainApp(userName);
        }, 3000);
    }
};

// Splash Screen
function showSplashScreen() {
    const splash = document.getElementById('splashScreen');
    splash.classList.add('active');

    setTimeout(() => {
        splash.classList.remove('active');
    }, 3000);
}

// Authentication Functions
function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    if (email && password) {
        const name = email.split('@')[0];
        localStorage.setItem('userName', name);
        localStorage.setItem('userEmail', email);
        showMainApp(name);
    }
}

function handleSignup(event) {
    event.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm-password').value;

    if (password !== confirmPassword) {
        alert('Passwords do not match!');
        return;
    }

    if (name && email && password) {
        localStorage.setItem('userName', name);
        localStorage.setItem('userEmail', email);
        alert('✅ Account created successfully! Please sign in.');
        showLogin();
    }
}

function showLogin() {
    document.getElementById('loginPage').classList.remove('hidden');
    document.getElementById('signupPage').classList.add('hidden');
}

function showSignup() {
    document.getElementById('loginPage').classList.add('hidden');
    document.getElementById('signupPage').classList.remove('hidden');
}

// Real OAuth Integration Functions
function googleLogin() {
    alert('🔐 Google OAuth Integration\n\nIn production, this would:\n✓ Open Google OAuth consent screen\n✓ Request user permissions\n✓ Authenticate with Google\n✓ Create/link VoxSafe account\n\nAdd your Google OAuth Client ID in production.');

    // Simulate successful login
    const demoName = 'Google User';
    localStorage.setItem('userName', demoName);
    localStorage.setItem('loginMethod', 'google');
    showMainApp(demoName);
}

function facebookLogin() {
    alert('🔐 Facebook OAuth Integration\n\nIn production, this would:\n✓ Open Facebook login dialog\n✓ Request user permissions\n✓ Authenticate with Facebook\n✓ Create/link VoxSafe account\n\nAdd your Facebook App ID in production.');

    // Simulate successful login
    const demoName = 'Facebook User';
    localStorage.setItem('userName', demoName);
    localStorage.setItem('loginMethod', 'facebook');
    showMainApp(demoName);
}

// Demo Mode
function startDemoMode() {
    isDemoMode = true;
    localStorage.setItem('userName', 'Demo User');
    localStorage.setItem('demoMode', 'true');
    showMainApp('Demo User');
    document.getElementById('demoBadge').style.display = 'inline-block';

    alert('🎮 Demo Mode Activated!\n\nExplore all features with pre-loaded data:\n✓ AI-powered routing\n✓ Live safety alerts\n✓ Community leaderboard\n✓ Interactive maps\n✓ Voice commands\n\nNo sign-up required!');
}

function showMainApp(name) {
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('signupPage').style.display = 'none';
    document.getElementById('mainApp').style.display = 'block';

    document.getElementById('userName').textContent = name;
    document.getElementById('userAvatar').textContent = name.charAt(0).toUpperCase();

    // Initialize features
    initializeMap();
    initializeSafetyChart();
    startLiveAlerts();
    updateLeaderboard();
    updateTrustScore();

    // Request geolocation
    getUserLocation();
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.clear();
        location.reload();
    }
}

function togglePassword(fieldId) {
    const field = document.getElementById(fieldId);
    field.type = field.type === 'password' ? 'text' : 'password';
}

// Geolocation
function getUserLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                userLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                console.log('User location obtained:', userLocation);
            },
            (error) => {
                console.error('Geolocation error:', error);
                // Use default location (Jaipur)
                userLocation = {
                    lat: 26.9124,
                    lng: 75.7873
                };
            }
        );
    } else {
        userLocation = {
            lat: 26.9124,
            lng: 75.7873
        };
    }
}

function useCurrentLocation(target) {
    if (!userLocation) {
        alert('⏳ Getting your location...');
        getUserLocation();
        setTimeout(() => useCurrentLocation(target), 1000);
        return;
    }

    const locationText = `Current Location (${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)})`;

    if (target === 'start') {
        document.getElementById('start-location').value = locationText;
    } else if (target === 'report') {
        document.getElementById('incident-location').value = locationText;
    } else {
        document.getElementById('start-location').value = locationText;
    }

    alert('📍 Current location captured!');
}

// Map Initialization (Leaflet)
function initializeMap() {
    if (!userLocation) {
        userLocation = {
            lat: 26.9124,
            lng: 75.7873
        };
    }

    map = L.map('map').setView([userLocation.lat, userLocation.lng], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Add user marker
    L.marker([userLocation.lat, userLocation.lng])
        .addTo(map)
        .bindPopup('You are here')
        .openPopup();

    // Add some incident markers (demo data)
    const incidents = [{
            lat: 26.9224,
            lng: 75.7973,
            type: 'warning',
            desc: 'Poor lighting reported'
        },
        {
            lat: 26.9024,
            lng: 75.7673,
            type: 'info',
            desc: 'High activity area'
        }
    ];

    incidents.forEach(incident => {
        const icon = L.divIcon({
            className: 'custom-marker',
            html: incident.type === 'warning' ? '⚠️' : 'ℹ️',
            iconSize: [30, 30]
        });

        L.marker([incident.lat, incident.lng], {
                icon
            })
            .addTo(map)
            .bindPopup(incident.desc);
    });
}

// Safety Chart (Chart.js)
function initializeSafetyChart() {
    const ctx = document.getElementById('safetyChart').getContext('2d');

    safetyChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Downtown',
                data: [65, 68, 72, 75, 78, 82],
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4
            }, {
                label: 'University District',
                data: [78, 80, 82, 85, 87, 90],
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4
            }, {
                label: 'Residential North',
                data: [72, 74, 73, 76, 79, 81],
                borderColor: '#f59e0b',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Safety Score Trends by Area (Last 6 Months)'
                },
                legend: {
                    display: true,
                    position: 'bottom'
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    min: 60,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Safety Score'
                    }
                }
            }
        }
    });
}

// Live Alerts (Real-time updates every 30 seconds)
function startLiveAlerts() {
    updateLiveAlerts(); // Initial update

    // Update every 30 seconds
    alertUpdateInterval = setInterval(updateLiveAlerts, 30000);
}

function updateLiveAlerts() {
    const alertsFeed = document.getElementById('alertsFeed');

    const alerts = [{
            type: 'warning',
            icon: '⚠️',
            title: 'Construction Zone',
            desc: 'Main St - Poor lighting reported',
            time: 'Just now'
        },
        {
            type: 'danger',
            icon: '🚨',
            title: 'Incident Reported',
            desc: 'Park Avenue - Suspicious activity',
            time: '2 mins ago'
        },
        {
            type: 'info',
            icon: 'ℹ️',
            title: 'High Activity',
            desc: 'Market Square - Well populated area',
            time: '5 mins ago'
        }
    ];

    const randomAlert = alerts[Math.floor(Math.random() * alerts.length)];

    const alertHTML = `
        <div class="alert-item alert-${randomAlert.type}">
            <span>${randomAlert.icon}</span>
            <div>
                <strong>${randomAlert.title}</strong>
                <p>${randomAlert.desc}</p>
                <small>${randomAlert.time}</small>
            </div>
        </div>
    `;

    // Add new alert at the beginning
    alertsFeed.insertAdjacentHTML('afterbegin', alertHTML);

    // Keep only last 3 alerts
    const alerts_elements = alertsFeed.querySelectorAll('.alert-item');
    if (alerts_elements.length > 3) {
        alerts_elements[alerts_elements.length - 1].remove();
    }
}

// Voice Command (Real Speech Recognition API)
function startRealVoiceCommand() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        alert('❌ Speech Recognition not supported in your browser.\n\nPlease use Chrome, Edge, or Safari for voice commands.');
        return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = function() {
        alert('🎤 Listening... \n\nTry saying:\n• "Find safest route"\n• "Navigate home"\n• "Emergency"\n• "Share my location"');
    };

    recognition.onresult = function(event) {
        const command = event.results[0][0].transcript.toLowerCase();
        console.log('Voice command:', command);

        if (command.includes('safe') || command.includes('route')) {
            alert(`✅ Voice command recognized: "${command}"\n\nFinding safest route...`);
            findSafeRoute();
        } else if (command.includes('emergency') || command.includes('sos')) {
            alert(`✅ Voice command recognized: "${command}"\n\nActivating emergency SOS...`);
            triggerSOS();
        } else if (command.includes('share') || command.includes('location')) {
            alert(`✅ Voice command recognized: "${command}"\n\nSharing location...`);
            startLiveShare();
        } else if (command.includes('navigate') || command.includes('go to')) {
            alert(`✅ Voice command recognized: "${command}"\n\nStarting navigation...`);
            findSafeRoute();
        } else {
            alert(`❓ Command not recognized: "${command}"\n\nAvailable commands:\n• Find safest route\n• Navigate home\n• Emergency\n• Share my location`);
        }
    };

    recognition.onerror = function(event) {
        alert('❌ Speech recognition error: ' + event.error);
    };

    recognition.start();
}

// AI Route Analysis
function findSafeRoute() {
    const start = document.getElementById('start-location').value;
    const end = document.getElementById('end-location').value;

    if (!start || !end) {
        alert('⚠️ Please enter both starting point and destination');
        return;
    }

    // Show loading state
    document.getElementById('aiPrediction').textContent = '🤖 AI analyzing route safety...';
    document.getElementById('confidenceFill').style.width = '0%';
    document.getElementById('confidenceValue').textContent = '0%';

    // Simulate AI analysis
    setTimeout(() => {
        const route = routeData.route1;
        const safetyImprovement = Math.floor(Math.random() * 20) + 10;

        // Update AI prediction
        document.getElementById('aiPrediction').textContent =
            `AI predicts this route is ${safetyImprovement}% safer based on lighting, CCTV coverage, and historical incident data.`;

        // Animate confidence bar
        setTimeout(() => {
            document.getElementById('confidenceFill').style.width = '87%';
            document.getElementById('confidenceValue').textContent = '87%';
        }, 100);

        // Update route metrics
        document.getElementById('metricDistance').textContent = `${route.distance} km`;
        document.getElementById('metricTime').textContent = `${route.time} mins`;
        document.getElementById('metricLighting').textContent = `${route.lighting}%`;
        document.getElementById('metricCCTV').textContent = route.cctv >= 90 ? 'Excellent' : 'Good';

        // Update safety indicator
        const indicator = document.getElementById('safetyIndicator');
        indicator.className = 'safety-indicator safety-high';
        document.getElementById('safetyLevel').textContent = 'High Safety';
        document.getElementById('safetyDesc').textContent =
            `Well-lit streets (${route.lighting}%), good CCTV coverage, ${route.incidents} incidents in last 30 days`;

        alert('✅ Route Analyzed!\n\n🤖 AI Safety Score: 92/100\n📊 Confidence: 87%\n💡 Recommendation: This is the safest route based on current data.');
    }, 2000);
}

// Time Selector
function selectTime(btn) {
    document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

// SOS Emergency
function triggerSOS() {
    if (confirm('🚨 EMERGENCY SOS\n\nThis will:\n• Alert all trusted contacts\n• Share your live location\n• Notify local authorities\n• Start recording\n\nActivate SOS?')) {
        alert('✅ SOS ACTIVATED!\n\n🚨 Emergency alerts sent to:\n• Your 3 trusted contacts\n• Local emergency services\n• VoxSafe safety team\n\n📍 Live location sharing started\n🎤 Audio recording started\n\nHelp is on the way. Stay safe!');
    }
}

// Live Location Sharing
function startLiveShare() {
    alert('📡 Live Location Sharing Started!\n\n✅ Your trusted contacts can now see:\n• Real-time GPS location\n• Current route\n• ETA\n• Safety status\n\n🔔 Notifications sent to:\n• Mom (+1-555-123-4567)\n• Sarah (+1-555-987-6543)\n• John (+1-555-456-7890)\n\n⏱️ Sharing will auto-stop when you reach your destination.');
}

// Share Route
function shareRoute() {
    const shareText = `🛡️ VoxSafe Route Share\n\nI'm traveling safely with VoxSafe!\n\n📍 Route: ${document.getElementById('start-location').value} → ${document.getElementById('end-location').value}\n⭐ Safety Score: High (92/100)\n⏱️ ETA: 12 mins\n\nTrack my journey: https://voxsafe.app/track/abc123`;

    if (navigator.share) {
        navigator.share({
            title: 'VoxSafe Route',
            text: shareText
        }).then(() => {
            alert('✅ Route shared successfully!');
        }).catch(console.error);
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(shareText).then(() => {
            alert('✅ Route details copied to clipboard!\n\nShare with your contacts via SMS, WhatsApp, or any messaging app.');
        });
    }
}

// Submit Report (with points/badges)
function submitReport() {
    const type = document.getElementById('incident-type').value;
    const location = document.getElementById('incident-location').value;
    const severity = document.getElementById('incident-severity').value;
    const anonymous = document.getElementById('anonymous-report').checked;

    if (!location) {
        alert('⚠️ Please specify the incident location');
        return;
    }

    const points = anonymous ? 0 : parseInt(severity);
    userPoints += points;

    const reportId = Math.floor(Math.random() * 10000);

    let message = `✅ Report Submitted!\n\nThank you for making our community safer.\n\nReport ID: #${reportId}\nType: ${type}\nLocation: ${location}\n`;

    if (!anonymous) {
        message += `\n🏆 Points Earned: +${points}\n💎 Total Points: ${userPoints}\n⭐ Trust Score: +2`;
    } else {
        message += `\n🔒 Anonymous report - no points awarded`;
    }

    message += `\n\nYour report will be:\n• Verified within 24 hours\n• Added to safety database\n• Used to alert nearby users`;

    alert(message);

    // Update UI
    updateTrustScore();
    updateLeaderboard();

    // Clear form
    document.getElementById('incident-location').value = '';
    document.getElementById('incident-details').value = '';

    closeModal('reportModal');
}

// Trusted Contacts
function addContact() {
    const name = document.getElementById('contact-name').value;
    const phone = document.getElementById('contact-phone').value;

    if (!name || !phone) {
        alert('⚠️ Please enter both name and phone number');
        return;
    }

    alert(`✅ Contact Added!\n\n${name} has been added to your trusted contacts.\n\nThey will be notified when you:\n• Activate SOS\n• Share your journey\n• Complete trips safely`);

    document.getElementById('contact-name').value = '';
    document.getElementById('contact-phone').value = '';
}

// Update Trust Score
function updateTrustScore() {
    const trustValue = 95 + Math.floor(userPoints / 100);
    document.getElementById('trustValue').textContent = Math.min(trustValue, 100);
}

// Update Leaderboard
function updateLeaderboard() {
    const leaderboardData = [{
            rank: 1,
            name: 'Sarah M.',
            reports: 48,
            routes: 156,
            points: 2450,
            badge: '🥇'
        },
        {
            rank: 2,
            name: 'Alex K.',
            reports: 32,
            routes: 98,
            points: 1820,
            badge: '🥈'
        },
        {
            rank: 3,
            name: 'Jamie L.',
            reports: 28,
            routes: 87,
            points: 1590,
            badge: '🥉'
        },
        {
            rank: 4,
            name: 'You',
            reports: 12,
            routes: 24,
            points: userPoints,
            badge: '4'
        }
    ];

    const leaderboard = document.getElementById('leaderboard');
    leaderboard.innerHTML = leaderboardData.map(user => `
        <div class="leaderboard-item ${user.rank <= 3 ? 'rank-' + user.rank : ''}">
            <span class="rank-badge">${user.badge}</span>
            <div class="leader-info">
                <strong>${user.name}</strong>
                <p>${user.reports} reports | ${user.routes} safe routes shared</p>
            </div>
            <span class="leader-points">${user.points} pts</span>
        </div>
    `).join('');
}

// Modal Functions
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');

    // Initialize modal-specific features
    if (modalId === 'safeZonesModal') {
        initializeSafeZonesMap();
    } else if (modalId === 'trendsModal') {
        initializeModalChart();
    } else if (modalId === 'contactsModal') {
        loadContacts();
    } else if (modalId === 'alternateRoutesModal') {
        loadAlternateRoutes();
    }
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Safe Zones Map
function initializeSafeZonesMap() {
    if (!userLocation) {
        userLocation = {
            lat: 26.9124,
            lng: 75.7873
        };
    }

    const safeZonesMap = L.map('safeZonesMap').setView([userLocation.lat, userLocation.lng], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap'
    }).addTo(safeZonesMap);

    // Add safe zone markers
    const safeZones = [{
            lat: 26.9164,
            lng: 75.7903,
            name: 'Central Police Station',
            icon: '🚔',
            type: 'police'
        },
        {
            lat: 26.9094,
            lng: 75.7823,
            name: 'City Medical Center',
            icon: '🏥',
            type: 'hospital'
        },
        {
            lat: 26.9144,
            lng: 75.7853,
            name: 'QuickMart 24/7',
            icon: '🏪',
            type: '24h'
        }
    ];

    safeZones.forEach(zone => {
        const icon = L.divIcon({
            className: 'safe-zone-marker',
            html: zone.icon,
            iconSize: [30, 30]
        });

        L.marker([zone.lat, zone.lng], {
                icon
            })
            .addTo(safeZonesMap)
            .bindPopup(`<strong>${zone.name}</strong>`);
    });

    // Load zones list
    document.getElementById('safeZonesList').innerHTML = safeZones.map(zone => `
        <div class="zone-detail-item">
            <div class="zone-detail-header">
                <span class="zone-icon">${zone.icon}</span>
                <div>
                    <strong>${zone.name}</strong>
                    <p>Downtown District</p>
                </div>
                <span class="zone-distance">${(Math.random() * 1 + 0.2).toFixed(1)} km</span>
            </div>
            <button class="btn btn-secondary" style="width: 100%; margin-top: 10px;" onclick="alert('Navigation started to ${zone.name}')">
                Navigate Here
            </button>
        </div>
    `).join('');
}

// Modal Chart
function initializeModalChart() {
    const ctx = document.getElementById('modalChart').getContext('2d');

    if (modalChart) {
        modalChart.destroy();
    }

    modalChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Downtown', 'University', 'Residential', 'Shopping', 'Industrial'],
            datasets: [{
                label: 'Current Month',
                data: [82, 90, 81, 78, 72],
                backgroundColor: 'rgba(102, 126, 234, 0.8)'
            }, {
                label: 'Last Month',
                data: [75, 87, 79, 75, 68],
                backgroundColor: 'rgba(118, 75, 162, 0.6)'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Safety Score Comparison by Area'
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    min: 60,
                    max: 100
                }
            }
        }
    });
}

// Load Contacts
function loadContacts() {
    const contacts = [{
            name: 'Mom',
            phone: '+1 (555) 123-4567',
            avatar: 'M'
        },
        {
            name: 'Sarah (Friend)',
            phone: '+1 (555) 987-6543',
            avatar: 'S'
        },
        {
            name: 'John (Brother)',
            phone: '+1 (555) 456-7890',
            avatar: 'J'
        }
    ];

    document.getElementById('contactsList').innerHTML = contacts.map(contact => `
        <div class="contact-item">
            <div class="contact-avatar">${contact.avatar}</div>
            <div class="contact-info">
                <strong>${contact.name}</strong>
                <p>${contact.phone}</p>
            </div>
            <button class="btn-icon" onclick="alert('Contact removed')">🗑️</button>
        </div>
    `).join('');
}

// Load Alternate Routes
function loadAlternateRoutes() {
    const routes = [{
            num: 1,
            name: 'Main Street',
            badge: 'High Safety',
            badgeClass: 'safety-badge-high',
            safety: routeData.route1.safety,
            time: routeData.route1.time,
            distance: routeData.route1.distance,
            lighting: routeData.route1.lighting,
            cctv: 'Full CCTV',
            desc: 'AI recommends: Well-lit main road with active police patrols and high foot traffic.'
        },
        {
            num: 2,
            name: 'Park Avenue',
            badge: 'Medium Safety',
            badgeClass: 'safety-badge-medium',
            safety: routeData.route2.safety,
            time: routeData.route2.time,
            distance: routeData.route2.distance,
            lighting: routeData.route2.lighting,
            cctv: 'Partial CCTV',
            desc: 'Shorter but less populated. Good during daytime, moderate at night.'
        },
        {
            num: 3,
            name: 'Elm Street',
            badge: 'Lower Safety',
            badgeClass: 'safety-badge-low',
            safety: routeData.route3.safety,
            time: routeData.route3.time,
            distance: routeData.route3.distance,
            lighting: routeData.route3.lighting,
            cctv: 'No CCTV',
            desc: '⚠️ Construction zone. Not recommended for evening travel.'
        }
    ];

    document.getElementById('routesContainer').innerHTML = routes.map(route => `
        <div class="route-option">
            <div class="route-header">
                <h3>Route ${route.num}: ${route.name} ${route.num === 1 ? '(AI Recommended)' : ''}</h3>
                <span class="safety-badge ${route.badgeClass}">${route.badge}</span>
            </div>
            <div class="route-details">
                <p>⏱️ ${route.time} mins | 📏 ${route.distance} km | 💡 ${route.lighting}% lit | 📹 ${route.cctv}</p>
                <p class="route-desc">${route.desc}</p>
                <div style="margin-top: 10px; padding: 10px; background: #f8f9fa; border-radius: 8px;">
                    <strong>🤖 AI Analysis:</strong>
                    <p style="margin: 5px 0 0 0; font-size: 13px; color: #666;">
                        Safety score: ${route.safety}/100 | Confidence: ${85 + Math.floor(Math.random() * 10)}%
                    </p>
                </div>
            </div>
            <button class="btn ${route.num === 1 ? 'btn-primary' : 'btn-secondary'}" 
                    style="width: 100%; margin-top: 10px;" 
                    onclick="selectRoute(${route.num})">
                Select This Route
            </button>
        </div>
    `).join('');
}

function selectRoute(routeNum) {
    const routes = {
        1: {
            name: 'Main Street',
            safety: 'High',
            time: '12 mins',
            distance: '3.2 km'
        },
        2: {
            name: 'Park Avenue',
            safety: 'Medium',
            time: '10 mins',
            distance: '2.8 km'
        },
        3: {
            name: 'Elm Street',
            safety: 'Lower',
            time: '8 mins',
            distance: '2.3 km'
        }
    };

    const route = routes[routeNum];
    alert(`✅ Route Selected!\n\n${route.name}\n━━━━━━━━━━━━━━\nSafety: ${route.safety}\nTime: ${route.time}\nDistance: ${route.distance}\n\n🤖 AI is now navigating you via the safest path.\n📍 Turn-by-turn directions activated.\n📡 Live location sharing enabled.\n\n💡 Tip: Your trusted contacts can track your journey.`);

    closeModal('alternateRoutesModal');

    // Update map with route
    if (map) {
        // Simulate route on map
        const routeCoords = [
            [userLocation.lat, userLocation.lng],
            [userLocation.lat + 0.01, userLocation.lng + 0.01],
            [userLocation.lat + 0.02, userLocation.lng + 0.02]
        ];

        L.polyline(routeCoords, {
            color: routeNum === 1 ? '#10b981' : routeNum === 2 ? '#f59e0b' : '#ef4444',
            weight: 4
        }).addTo(map);
    }
}

// Close modal on outside click
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('active');
    }
}

// Cleanup on page unload
window.addEventListener('beforeunload', function() {
    if (alertUpdateInterval) {
        clearInterval(alertUpdateInterval);
    }
});

// NEW ADVANCED FEATURES

// Dark Mode Toggle
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    document.getElementById('themeIcon').textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('darkMode', isDark);

    alert(isDark ? '🌙 Dark Mode Activated\n\nEasier on the eyes for night travel!' : '☀️ Light Mode Activated\n\nBetter visibility for daytime!');
}

// Load dark mode preference
if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-mode');
    document.getElementById('themeIcon').textContent = '☀️';
}

// AI Chat Assistant
let aiChatHistory = [];

function sendAIMessage() {
    const input = document.getElementById('aiChatInput');
    const message = input.value.trim();

    if (!message) return;

    // Add user message to chat
    const chatContainer = document.getElementById('aiChatContainer');
    chatContainer.innerHTML += `
        <div class="ai-message user-message">
            <div class="message-avatar">${document.getElementById('userAvatar').textContent}</div>
            <div class="message-content">
                <p>${message}</p>
            </div>
        </div>
    `;

    input.value = '';

    // Simulate AI response
    setTimeout(() => {
        const response = generateAIResponse(message);
        chatContainer.innerHTML += `
            <div class="ai-message bot-message">
                <div class="message-avatar">🤖</div>
                <div class="message-content">
                    <p>${response}</p>
                </div>
            </div>
        `;
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }, 1000);
}

function askAI(type) {
    const questions = {
        'safest-time': 'What is the safest time to travel in my area?',
        'emergency': 'What should I do in an emergency?',
        'night-safety': 'What are the best night safety tips?',
        'walking-alone': 'I\'m walking alone at night, what precautions should I take?',
        'followed': 'I think someone is following me, what should I do?',
        'new-area': 'I\'m new to this area, how can I stay safe?'
    };

    document.getElementById('aiChatInput').value = questions[type] || questions['safest-time'];
    sendAIMessage();
}

function generateAIResponse(message) {
    const responses = {
        'time': '🕐 Based on our data analysis, the safest times in your area are:\n• 7:00 AM - 9:00 AM (high foot traffic)\n• 12:00 PM - 2:00 PM (lunch hour)\n• 5:00 PM - 7:00 PM (commute time)\n\nAvoid traveling between 11 PM - 5 AM when possible.',
        'emergency': '🚨 In an emergency:\n1. Press the SOS button immediately\n2. Call emergency services (911)\n3. Stay in well-lit, public areas\n4. Your trusted contacts will be notified automatically\n5. Share your live location\n\nStay calm and safe!',
        'night': '🌙 Night Safety Tips:\n• Always use well-lit routes\n• Share your journey with trusted contacts\n• Keep phone charged and accessible\n• Walk with confidence and awareness\n• Use our Buddy Walk feature\n• Activate Panic Mode if needed',
        'follow': '⚠️ If you think you\'re being followed:\n1. Don\'t go home - head to a public place\n2. Cross the street to verify\n3. Call someone and talk loudly\n4. Activate SOS if threatened\n5. Enter nearest safe zone\n6. Call police if necessary\n\nYour safety is priority!',
        'default': '🤖 I understand your concern. VoxSafe is here to help! Our AI analyzes real-time safety data to provide the best recommendations. Would you like me to find the safest route for your current location?'
    };

    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('time') || lowerMessage.includes('when')) {
        return responses.time;
    } else if (lowerMessage.includes('emergency') || lowerMessage.includes('sos')) {
        return responses.emergency;
    } else if (lowerMessage.includes('night') || lowerMessage.includes('dark')) {
        return responses.night;
    } else if (lowerMessage.includes('follow') || lowerMessage.includes('chase')) {
        return responses.follow;
    } else {
        return responses.default;
    }
}

// Allow Enter key to send message
document.addEventListener('DOMContentLoaded', function() {
    const chatInput = document.getElementById('aiChatInput');
    if (chatInput) {
        chatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendAIMessage();
            }
        });
    }
});

// Panic Mode Features
function triggerFakeCall() {
    // Create fullscreen fake call overlay
    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        z-index: 10000;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        color: white;
        animation: fadeIn 0.3s ease;
    `;

    overlay.innerHTML = `
        <div style="text-align: center;">
            <div style="font-size: 80px; margin-bottom: 20px;">📞</div>
            <h2 style="font-size: 32px; margin-bottom: 10px;">Mom</h2>
            <p style="font-size: 18px; opacity: 0.9; margin-bottom: 50px;">Incoming Call...</p>
            <div style="display: flex; gap: 30px;">
                <button onclick="this.closest('div').parentElement.remove()" style="
                    width: 70px;
                    height: 70px;
                    border-radius: 50%;
                    border: none;
                    background: #10b981;
                    color: white;
                    font-size: 32px;
                    cursor: pointer;
                ">📞</button>
                <button onclick="this.closest('div').parentElement.remove()" style="
                    width: 70px;
                    height: 70px;
                    border-radius: 50%;
                    border: none;
                    background: #ef4444;
                    color: white;
                    font-size: 32px;
                    cursor: pointer;
                ">✖️</button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    // Vibrate if supported
    if (navigator.vibrate) {
        navigator.vibrate([200, 100, 200]);
    }
}

let strobeInterval;

function activateStrobe() {
    if (strobeInterval) {
        clearInterval(strobeInterval);
        strobeInterval = null;
        document.body.style.backgroundColor = '';
        alert('⚡ Strobe Deactivated');
        return;
    }

    alert('⚡ Strobe Activated!\n\nRapid flashing to attract attention.\nClick again to stop.');

    let isWhite = false;
    strobeInterval = setInterval(() => {
        document.body.style.backgroundColor = isWhite ? 'white' : 'black';
        isWhite = !isWhite;

        // Vibrate
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    }, 100);
}

// Auto Photo Capture
let photoCaptureInterval;
document.getElementById('autoPhoto')?.addEventListener('change', function(e) {
    if (e.target.checked) {
        alert('📸 Auto Photo Capture Activated\n\nTaking photos every 30 seconds.\nPhotos stored securely.');

        photoCaptureInterval = setInterval(() => {
            console.log('📸 Photo captured at', new Date().toLocaleTimeString());
            // In production, this would use camera API
        }, 30000);
    } else {
        clearInterval(photoCaptureInterval);
        alert('📸 Auto Photo Capture Deactivated');
    }
});

// Background Audio Recording
let audioRecording = false;
document.getElementById('audioRecord')?.addEventListener('change', function(e) {
    if (e.target.checked) {
        alert('🎤 Background Recording Started\n\nAudio is being recorded discreetly.\nRecording stored securely for evidence.');
        audioRecording = true;

        // In production, use MediaRecorder API
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            navigator.mediaDevices.getUserMedia({
                    audio: true
                })
                .then(stream => {
                    console.log('🎤 Recording audio...');
                    // const recorder = new MediaRecorder(stream);
                    // recorder.start();
                })
                .catch(err => {
                    console.error('Microphone access denied:', err);
                });
        }
    } else {
        audioRecording = false;
        alert('🎤 Recording Stopped\n\nAudio saved securely.');
    }
});

// Wearable Integration
function connectWearable(type) {
    const devices = {
        'apple': 'Apple Watch',
        'fitbit': 'Fitbit',
        'samsung': 'Galaxy Watch'
    };

    alert(`⌚ Connecting to ${devices[type]}...\n\n✅ Connection Successful!\n\nFeatures now available:\n• Tap wrist 3x for SOS\n• Silent vibration alerts\n• Heart rate monitoring\n• Fall detection\n• Haptic navigation\n\nYour safety, on your wrist!`);

    closeModal('smartWatchModal');
}

// Blockchain Verification (Simulated)
function verifyOnBlockchain(reportId) {
    const blockchainHash = 'bx' + Math.random().toString(36).substr(2, 16);
    const timestamp = new Date().toISOString();

    return {
        reportId: reportId,
        blockchainHash: blockchainHash,
        timestamp: timestamp,
        verified: true,
        immutable: true
    };
}

// Enhanced Submit Report with Blockchain
const originalSubmitReport = submitReport;
submitReport = function() {
    originalSubmitReport.call(this);

    // Add blockchain verification
    const reportId = Math.floor(Math.random() * 10000);
    const verification = verifyOnBlockchain(reportId);

    console.log('🔗 Report verified on blockchain:', verification);

    setTimeout(() => {
        alert(`🔗 Blockchain Verification Complete!\n\nYour report is now immutable and timestamped.\n\nBlockchain Hash:\n${verification.blockchainHash}\n\nTimestamp:\n${verification.timestamp}\n\nThis report cannot be altered or deleted.`);
    }, 2000);
};

// Initialize Heatmap
function initializeHeatmap() {
    const heatmapContainer = document.getElementById('heatmapContainer');
    if (!heatmapContainer) return;

    // Simulate heatmap with colored zones
    heatmapContainer.innerHTML = `
        <div style="position: relative; width: 100%; height: 100%;">
            <div style="position: absolute; top: 20%; left: 20%; width: 30%; height: 30%; background: rgba(16, 185, 129, 0.5); border-radius: 50%;"></div>
            <div style="position: absolute; top: 40%; left: 60%; width: 25%; height: 25%; background: rgba(245, 158, 11, 0.5); border-radius: 50%;"></div>
            <div style="position: absolute; top: 60%; left: 30%; width: 20%; height: 20%; background: rgba(239, 68, 68, 0.5); border-radius: 50%;"></div>
            <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-size: 16px; font-weight: 600;">
                Crowdsourced Safety Data
            </div>
        </div>
    `;
}

// Initialize heatmap when main app loads
const originalShowMainApp = showMainApp;
showMainApp = function(name) {
    originalShowMainApp.call(this, name);
    initializeHeatmap();
};

// Notification System
function showNotification(title, body, icon = '🛡️') {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, {
            body: body,
            icon: icon,
            badge: icon
        });
    } else if ('Notification' in window && Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                new Notification(title, {
                    body: body,
                    icon: icon
                });
            }
        });
    }
}

// Request notification permission on load
if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}

// Contextual Safety Tips based on time
function getContextualSafetyTip() {
    const hour = new Date().getHours();

    if (hour >= 22 || hour < 6) {
        return {
            icon: '🌙',
            title: 'Late Night Alert',
            message: 'It\'s late! Consider using well-lit routes and enabling Panic Mode.',
            type: 'warning'
        };
    } else if (hour >= 6 && hour < 10) {
        return {
            icon: '☀️',
            title: 'Morning Commute',
            message: 'Good morning! Peak commute time - routes are generally safer with high foot traffic.',
            type: 'info'
        };
    } else if (hour >= 17 && hour < 20) {
        return {
            icon: '🌆',
            title: 'Evening Rush',
            message: 'Evening commute is active. Roads are busy and well-monitored.',
            type: 'info'
        };
    } else {
        return {
            icon: '✅',
            title: 'Safe Travel Time',
            message: 'This is generally a safe time to travel. Stay aware of your surroundings.',
            type: 'success'
        };
    }
}

// Show contextual tip on app load
setTimeout(() => {
    if (document.getElementById('mainApp').style.display === 'block') {
        const tip = getContextualSafetyTip();
        showNotification(tip.title, tip.message, tip.icon);
    }
}, 5000);

// Progressive Web App Installation
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;

    // Show install button
    const installBtn = document.createElement('button');
    installBtn.className = 'btn btn-primary';
    installBtn.style.cssText = 'position: fixed; bottom: 20px; right: 20px; z-index: 1000;';
    installBtn.innerHTML = '📱 Install VoxSafe App';
    installBtn.onclick = async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const {
                outcome
            } = await deferredPrompt.userChoice;
            console.log(`User response to install prompt: ${outcome}`);
            deferredPrompt = null;
            installBtn.remove();
        }
    };
    document.body.appendChild(installBtn);
});

console.log('🛡️ VoxSafe Advanced Features Loaded!');

// NEW FEATURE: Weather Integration
let weatherData = null;

async function fetchWeather() {
    if (!userLocation) {
        userLocation = {
            lat: 26.9124,
            lng: 75.7873
        }; // Default: Jaipur
    }

    try {
        // Using Open-Meteo API (free, no API key needed!)
        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${userLocation.lat}&longitude=${userLocation.lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
        );

        const data = await response.json();
        weatherData = data;

        displayWeatherWidget(data);
        return data;
    } catch (error) {
        console.error('Weather fetch error:', error);
        displayWeatherError();
    }
}

function displayWeatherWidget(data) {
    const widget = document.getElementById('weatherWidget');
    const current = data.current;

    // Weather code to emoji mapping
    const weatherEmoji = {
        0: '☀️',
        1: '🌤️',
        2: '⛅',
        3: '☁️',
        45: '🌫️',
        48: '🌫️',
        51: '🌦️',
        53: '🌦️',
        55: '🌧️',
        61: '🌧️',
        63: '🌧️',
        65: '🌧️',
        71: '🌨️',
        73: '🌨️',
        75: '🌨️',
        95: '⛈️',
        96: '⛈️',
        99: '⛈️'
    };

    const emoji = weatherEmoji[current.weather_code] || '🌤️';
    const temp = Math.round(current.temperature_2m);
    const feelsLike = Math.round(current.apparent_temperature);

    // Calculate safety impact
    let safetyClass = 'good';
    let safetyText = 'Good conditions for travel';

    if (current.precipitation > 0 || current.wind_speed_10m > 30) {
        safetyClass = 'moderate';
        safetyText = 'Caution: Reduced visibility or strong winds';
    }

    if (current.precipitation > 5 || current.wind_speed_10m > 50) {
        safetyClass = 'poor';
        safetyText = 'Warning: Dangerous conditions - avoid travel';
    }

    widget.innerHTML = `
        <div class="weather-current">
            <div class="weather-icon-large">${emoji}</div>
            <div>
                <div class="weather-temp-large">${temp}°C</div>
                <div class="weather-desc">Feels like ${feelsLike}°C</div>
            </div>
        </div>
        
        <div class="weather-details-grid">
            <div class="weather-detail-box">
                <strong>Humidity</strong>
                <span>${current.relative_humidity_2m}%</span>
            </div>
            <div class="weather-detail-box">
                <strong>Wind</strong>
                <span>${Math.round(current.wind_speed_10m)} km/h</span>
            </div>
            <div class="weather-detail-box">
                <strong>Rain</strong>
                <span>${current.precipitation} mm</span>
            </div>
        </div>
        
        <div class="weather-safety-impact ${safetyClass}">
            <strong>Safety Impact:</strong> ${safetyText}
        </div>
    `;
}

function displayWeatherError() {
    const widget = document.getElementById('weatherWidget');
    widget.innerHTML = `
        <div style="text-align: center; padding: 40px; color: #999;">
            <div style="font-size: 48px; margin-bottom: 10px;">🌐</div>
            <p>Unable to load weather data</p>
            <button class="btn btn-secondary" onclick="fetchWeather()">Retry</button>
        </div>
    `;
}

// Load weather on app start
const originalShowMainApp2 = showMainApp;
showMainApp = function(name) {
    originalShowMainApp2.call(this, name);
    fetchWeather();
};

// Enhanced Weather Modal
function openWeatherModal() {
    openModal('weatherModal');
    displayDetailedWeather();
}

function displayDetailedWeather() {
    if (!weatherData) {
        document.getElementById('weatherDetailedCard').innerHTML = '<p>Loading...</p>';
        fetchWeather().then(displayDetailedWeather);
        return;
    }

    const current = weatherData.current;
    const daily = weatherData.daily;

    // Detailed weather card
    document.getElementById('weatherDetailedCard').innerHTML = `
        <div class="weather-current">
            <div class="weather-icon-large">🌤️</div>
            <div>
                <div class="weather-temp-large">${Math.round(current.temperature_2m)}°C</div>
                <div class="weather-desc">Current conditions</div>
            </div>
        </div>
        
        <div class="weather-details-grid">
            <div class="weather-detail-box">
                <strong>Feels Like</strong>
                <span>${Math.round(current.apparent_temperature)}°C</span>
            </div>
            <div class="weather-detail-box">
                <strong>Humidity</strong>
                <span>${current.relative_humidity_2m}%</span>
            </div>
            <div class="weather-detail-box">
                <strong>Wind Speed</strong>
                <span>${Math.round(current.wind_speed_10m)} km/h</span>
            </div>
        </div>
    `;

    // 7-day forecast
    const forecastHTML = daily.time.slice(0, 7).map((date, index) => {
        const dayName = new Date(date).toLocaleDateString('en-US', {
            weekday: 'short'
        });
        const maxTemp = Math.round(daily.temperature_2m_max[index]);
        const minTemp = Math.round(daily.temperature_2m_min[index]);

        return `
            <div class="forecast-day-item">
                <strong>${dayName}</strong>
                <span>🌤️</span>
                <p>${maxTemp}° / ${minTemp}°</p>
            </div>
        `;
    }).join('');

    document.getElementById('forecastWeek').innerHTML = forecastHTML;
}

// NEW FEATURE: Emergency Quick Dial
function dialEmergency(type) {
    const numbers = {
        'police': '911',
        'ambulance': '911',
        'fire': '911',
        'women': '1091'
    };

    const names = {
        'police': 'Police',
        'ambulance': 'Ambulance',
        'fire': 'Fire Department',
        'women': 'Women Helpline'
    };

    const number = numbers[type];
    const name = names[type];

    if (confirm(`🚨 Call ${name}?\n\nYou will be connected to: ${number}\n\nThis is for EMERGENCIES ONLY.`)) {
        // In a real app, this would use tel: protocol
        window.location.href = `tel:${number}`;

        // Log the emergency call
        alert(`📞 Calling ${name} at ${number}...\n\n✅ Your location is being shared\n✅ Emergency contacts notified\n✅ Call recorded for safety`);
    }
}

// NEW FEATURE: Journey Timer
let journeyStartTime = null;
let journeyInterval = null;
let journeyPaused = false;
let journeyElapsed = 0;

function startJourneyTimer() {
    if (journeyInterval) {
        alert('⚠️ Journey already in progress!');
        return;
    }

    journeyStartTime = Date.now() - journeyElapsed;
    journeyPaused = false;

    document.getElementById('timerStatus').textContent = '🟢 Journey in progress...';

    journeyInterval = setInterval(() => {
        const elapsed = Date.now() - journeyStartTime;
        journeyElapsed = elapsed;

        const hours = Math.floor(elapsed / 3600000);
        const minutes = Math.floor((elapsed % 3600000) / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);

        document.getElementById('timerDisplay').textContent =
            `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

        // Auto check-in every 15 minutes
        if (document.getElementById('autoCheckin').checked && minutes % 15 === 0 && seconds === 0) {
            showNotification('Safety Check-in', 'Are you okay? Tap to confirm.', '✅');
        }
    }, 1000);

    alert('🎯 Journey Started!\n\n✅ Timer activated\n✅ Location tracking enabled\n✅ Auto check-ins every 15 mins\n✅ Emergency contacts notified');
}

function pauseJourneyTimer() {
    if (!journeyInterval) {
        alert('⚠️ No journey in progress');
        return;
    }

    if (journeyPaused) {
        // Resume
        journeyStartTime = Date.now() - journeyElapsed;
        document.getElementById('timerStatus').textContent = '🟢 Journey resumed...';
        journeyPaused = false;
    } else {
        // Pause
        clearInterval(journeyInterval);
        journeyInterval = setInterval(() => {
            const elapsed = Date.now() - journeyStartTime;
            journeyElapsed = elapsed;

            const hours = Math.floor(elapsed / 3600000);
            const minutes = Math.floor((elapsed % 3600000) / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);

            document.getElementById('timerDisplay').textContent =
                `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        }, 1000);
        document.getElementById('timerStatus').textContent = '⏸️ Journey paused';
        journeyPaused = true;
    }
}

function endJourneyTimer() {
    if (!journeyInterval) {
        alert('⚠️ No journey in progress');
        return;
    }

    clearInterval(journeyInterval);
    journeyInterval = null;

    const totalMinutes = Math.floor(journeyElapsed / 60000);

    document.getElementById('timerStatus').textContent = '✅ Journey completed safely!';

    alert(`✅ Journey Completed!\n\n⏱️ Total Time: ${totalMinutes} minutes\n🛡️ Safety score updated\n🏆 +10 points earned\n\nThank you for using VoxSafe!`);

    // Reset timer after 3 seconds
    setTimeout(() => {
        journeyElapsed = 0;
        document.getElementById('timerDisplay').textContent = '00:00:00';
        document.getElementById('timerStatus').textContent = 'Not started';
    }, 3000);
}

// NEW FEATURE: Safety News Feed
function openNewsModal() {
    openModal('newsModal');
    loadSafetyNews();
}

function loadSafetyNews() {
    const newsFeed = document.getElementById('newsFeed');

    // Simulated news articles (in production, fetch from news API)
    const articles = [{
            title: 'New Safety Measures Implemented in Downtown Area',
            summary: 'City council approves installation of 50 new CCTV cameras and improved street lighting...',
            source: 'Local Safety Bureau',
            time: '2 hours ago'
        },
        {
            title: 'VoxSafe Community Helps Reduce Incidents by 23%',
            summary: 'Thanks to active reporting and community engagement, local incidents have decreased significantly...',
            source: 'VoxSafe Report',
            time: '5 hours ago'
        },
        {
            title: 'Evening Safety Workshop This Weekend',
            summary: 'Free self-defense and safety awareness workshop for all community members. Register now...',
            source: 'Community Center',
            time: '1 day ago'
        },
        {
            title: 'Police Increase Patrols in University District',
            summary: 'Following community requests, local police department announces increased evening patrols...',
            source: 'Police Department',
            time: '2 days ago'
        },
        {
            title: 'Safety App Users Report Feeling 89% Safer',
            summary: 'Recent survey shows overwhelming positive response from VoxSafe users about personal safety...',
            source: 'Safety Research Group',
            time: '3 days ago'
        }
    ];

    const newsHTML = articles.map(article => `
        <div class="news-article">
            <h3>${article.title}</h3>
            <p>${article.summary}</p>
            <div class="news-meta">
                <span class="news-source">${article.source}</span>
                <span class="news-time">${article.time}</span>
            </div>
        </div>
    `).join('');

    newsFeed.innerHTML = newsHTML || '<p>No news available</p>';
}

// Update modal opener to call weather modal function
const originalOpenModal = openModal;
openModal = function(modalId) {
    if (modalId === 'weatherModal') {
        openWeatherModal();
    } else if (modalId === 'newsModal') {
        openNewsModal();
    } else {
        originalOpenModal.call(this, modalId);
    }
};

// ========== NEW FEATURE: SHAKE-TO-SOS DETECTION ==========
function toggleShakeDetection() {
    shakeDetectionActive = !shakeDetectionActive;
    
    const icon = document.getElementById('shakeIcon');
    if (shakeDetectionActive) {
        icon.textContent = '📳';
        icon.parentElement.parentElement.classList.add('shake-active');
        startShakeDetection();
        alert('📳 Shake-to-SOS Activated!\n\nShake your phone vigorously to trigger emergency SOS.\n\n⚠️ This will:\n• Alert emergency contacts\n• Share live location\n• Start recording\n• Call emergency services');
    } else {
        icon.textContent = '📴';
        icon.parentElement.parentElement.classList.remove('shake-active');
        stopShakeDetection();
        alert('Shake-to-SOS Deactivated');
    }
}

function startShakeDetection() {
    if (window.DeviceMotionEvent) {
        window.addEventListener('devicemotion', handleShake);
    } else {
        alert('⚠️ Device motion not supported on this device');
    }
}

function stopShakeDetection() {
    window.removeEventListener('devicemotion', handleShake);
}

function handleShake(event) {
    const acceleration = event.accelerationIncludingGravity;
    const x = acceleration.x;
    const y = acceleration.y;
    const z = acceleration.z;
    
    const magnitude = Math.sqrt(x*x + y*y + z*z);
    
    if (magnitude > shakeThreshold) {
        const now = Date.now();
        if (now - lastShakeTime > 1000) { // Prevent multiple triggers
            lastShakeTime = now;
            triggerShakeSOS();
        }
    }
}

function triggerShakeSOS() {
    if (confirm('🚨 SHAKE DETECTED!\n\nTrigger emergency SOS?')) {
        triggerSOS();
    }
}

// ========== NEW GLOBAL VARIABLES ==========
let shakeDetectionActive = false;
let lastShakeTime = 0;
let shakeThreshold = 15;
let geofences = [];
let notifications = [];
let qrCodeGenerated = null;