// --- Application State Manager ---
let currentUser = null; // Holds logged-in user info { email, name }
let calculationHistory = []; // Session history cache
let isHistoryVisible = false;

// --- DOM Element References ---
const openAuthBtn = document.getElementById('openAuthBtn');
const authModal = document.getElementById('authModal');
const closeAuthBtn = document.getElementById('closeAuthBtn');
const tabSignIn = document.getElementById('tabSignIn');
const tabSignUp = document.getElementById('tabSignUp');
const signInForm = document.getElementById('signInForm');
const signUpForm = document.getElementById('signUpForm');
const signInError = document.getElementById('signInError');

const predictBtn = document.getElementById('predictBtn');
const predictionResult = document.getElementById('predictionResult');

const toggleHistoryBtn = document.getElementById('toggleHistoryBtn');
const historyAuthFallback = document.getElementById('historyAuthFallback');
const historyActionAuthBtn = document.getElementById('historyActionAuthBtn');
const historyContainer = document.getElementById('historyContainer');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const historyTitleHeader = document.getElementById('historyTitleHeader');

// --- Real-time Localized Baseline Simulation ---
// Simulates an operational weather station hookup
function initLiveWeatherMock() {
    const locationDisplay = document.getElementById('weatherLocation');
    const tempDisplay = document.getElementById('currentTempDisplay');
    const humDisplay = document.getElementById('currentHumDisplay');
    const windDisplay = document.getElementById('currentWindDisplay');

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude.toFixed(2);
                const lon = position.coords.longitude.toFixed(2);
                locationDisplay.textContent = `Station Coordinates Connected: Lat ${lat}°, Lon ${lon}°`;
            },
            () => {
                locationDisplay.textContent = "Default Station Node: Core Region Delta";
            }
        );
    }

    // Set static, clear baseline values for calculation reference
    tempDisplay.textContent = "24°C";
    humDisplay.textContent = "62%";
    windDisplay.textContent = "14 km/h";
}

// --- Authentication Modal Controls ---
function openModal() {
    authModal.classList.remove('hidden');
    signInError.classList.add('hidden');
}

function closeModal() {
    authModal.classList.add('hidden');
}

function switchAuthTab(activeTab, targetForm, inactiveTab, hiddenForm) {
    activeTab.classList.add('active');
    inactiveTab.classList.remove('active');
    targetForm.classList.remove('hidden');
    hiddenForm.classList.add('hidden');
}

// --- Dynamic History Section UI State Handler ---
function renderHistoryUI() {
    // Case 1: Panel closed
    if (!isHistoryVisible) {
        historyAuthFallback.classList.add('hidden');
        historyContainer.classList.add('hidden');
        return;
    }

    // Case 2: Panel open but user is an anonymous guest
    if (!currentUser) {
        historyAuthFallback.classList.remove('hidden');
        historyContainer.classList.add('hidden');
        return;
    }

    // Case 3: Panel open and user is successfully authenticated
    historyAuthFallback.classList.add('hidden');
    historyContainer.classList.remove('hidden');
    historyTitleHeader.textContent = `${currentUser.name || currentUser.email}'s Workspace History`;

    // Empty History state
    if (calculationHistory.length === 0) {
        historyList.innerHTML = `<p class="empty-history-text">No predictions run in this session yet.</p>`;
        return;
    }

    // Build computation list elements
    historyList.innerHTML = calculationHistory.map((item, index) => `
        <div class="history-item">
            <div class="history-item-details">
                <div class="history-item-metrics">
                    <span>🌡️ ${item.temp}°C</span>
                    <span>💧 ${item.hum}%</span>
                    <span>💨 ${item.wind} km/h</span>
                </div>
                <div class="history-item-tags">
                    Season: ${item.seasonText} | ${item.dayText}
                </div>
            </div>
            <div class="history-item-result">
                <strong>${item.result} units</strong>
            </div>
        </div>
    `).join('');
}

// --- Machine Learning Formula Simulation ---
function runInferenceCalculation() {
    const temp = parseInt(document.getElementById('temp').value);
    const hum = parseInt(document.getElementById('hum').value);
    const wind = parseInt(document.getElementById('windspeed').value);
    const seasonVal = document.getElementById('season').value;
    const workingdayVal = document.getElementById('workingday').value;

    const seasonMap = { "1": "Spring", "2": "Summer", "3": "Fall", "4": "Winter" };
    const dayMap = { "1": "Working Day", "0": "Weekend/Holiday" };

    // Deterministic mathematical algorithm mock matching real world weights
    // Baseline demands adjusted directly by temperature curves, inverse humidity levels, and high wind interference
    let computedDemand = Math.round((temp * 15.4) - (hum * 2.1) - (wind * 1.5) + 450);
    
    if (workingdayVal === "1") computedDemand += 80;
    if (seasonVal === "2" || seasonVal === "3") computedDemand += 120;
    if (computedDemand < 10) computedDemand = 15; 

    // Visual result update
    predictionResult.textContent = computedDemand;
    predictionResult.style.animation = 'none';
    predictionResult.offsetHeight; // Reflow reset for animation
    predictionResult.style.animation = 'fadeIn 0.5s ease';

    // Store in global calculation archive 
    calculationHistory.unshift({
        temp,
        hum,
        wind,
        seasonText: seasonMap[seasonVal],
        dayText: dayMap[workingdayVal],
        result: computedDemand
    });

    // Re-render only if history is currently open and unlocked
    if (isHistoryVisible && currentUser) {
        renderHistoryUI();
    }
}

// --- Application Interaction Binding ---
function setupEventListeners() {
    // Auth Modal activation
    openAuthBtn.addEventListener('click', () => {
        if (currentUser) {
            // Sign Out action
            currentUser = null;
            openAuthBtn.textContent = 'Sign In / Sign Up';
            isHistoryVisible = false;
            renderHistoryUI();
        } else {
            openModal();
        }
    });

    closeAuthBtn.addEventListener('click', closeModal);
    historyActionAuthBtn.addEventListener('click', openModal);

    // Modal Tabs logic
    tabSignIn.addEventListener('click', () => switchAuthTab(tabSignIn, signInForm, tabSignUp, signUpForm));
    tabSignUp.addEventListener('click', () => switchAuthTab(tabSignUp, signUpForm, tabSignIn, signInForm));

    // Handle Form Login Sign In Mock
    signInForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        if (!email.includes('@')) {
            signInError.textContent = "Please enter a valid business email domain.";
            signInError.classList.remove('hidden');
            return;
        }

        // Apply Authenticated Profile State
        currentUser = { email: email, name: email.split('@')[0] };
        openAuthBtn.textContent = `Sign Out (${currentUser.name})`;
        closeModal();
        renderHistoryUI();
    });

    // Handle Form Registration Sign Up Mock
    signUpForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('regEmail').value;
        const name = document.getElementById('regName').value;

        currentUser = { email, name };
        openAuthBtn.textContent = `Sign Out (${name})`;
        closeModal();
        renderHistoryUI();
    });

    // Main Compute Activation
    predictBtn.addEventListener('click', runInferenceCalculation);

    // History Toggle Trigger Core Implementation
    toggleHistoryBtn.addEventListener('click', () => {
        isHistoryVisible = !isHistoryVisible;
        toggleHistoryBtn.textContent = isHistoryVisible 
            ? '📋 Hide Prediction Search History' 
            : '📋 View Prediction Search History';
        renderHistoryUI();
    });

    // Clear history action
    clearHistoryBtn.addEventListener('click', () => {
        calculationHistory = [];
        renderHistoryUI();
    });
}

// --- Initialize App Workflow ---
document.addEventListener('DOMContentLoaded', () => {
    initLiveWeatherMock();
    setupEventListeners();
});