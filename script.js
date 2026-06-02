const authModal = document.getElementById("authModal");
const openAuthBtn = document.getElementById("openAuthBtn");
const closeAuthBtn = document.getElementById("closeAuthBtn");
const tabSignIn = document.getElementById("tabSignIn");
const tabSignUp = document.getElementById("tabSignUp");
const signInForm = document.getElementById("signInForm");
const signUpForm = document.getElementById("signUpForm");
const signInError = document.getElementById("signInError");

if (openAuthBtn) {
    openAuthBtn.addEventListener("click", () => {
        authModal.classList.remove("hidden");
        signInError.classList.add("hidden");
        signInError.innerText = "";
    });
}

if (closeAuthBtn) {
    closeAuthBtn.addEventListener("click", () => {
        authModal.classList.add("hidden");
    });
}

if (tabSignIn && tabSignUp) {
    tabSignIn.addEventListener("click", () => {
        tabSignIn.classList.add("active");
        tabSignUp.classList.remove("active");
        signInForm.classList.remove("hidden");
        signUpForm.classList.add("hidden");
    });

    tabSignUp.addEventListener("click", () => {
        tabSignUp.classList.add("active");
        tabSignIn.classList.remove("active");
        signUpForm.classList.remove("hidden");
        signInForm.classList.add("hidden");
    });
}

if (signUpForm) {
    signUpForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const registrationPayload = {
            name: document.getElementById("regName").value,
            email: document.getElementById("regEmail").value,
            password: document.getElementById("regPassword").value
        };

        fetch("/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(registrationPayload)
        })
        .then(res => res.json())
        .then(responseData => {
            if (responseData.status === "success") {
                alert(responseData.message);
                document.getElementById("loginEmail").value = registrationPayload.email;
                document.getElementById("regName").value = "";
                document.getElementById("regEmail").value = "";
                document.getElementById("regPassword").value = "";
                tabSignIn.click();
            } else {
                alert(responseData.message || "Registration encountered an error.");
            }
        })
        .catch(() => {
            alert("Unable to reach authentication registry.");
        });
    });
}

function fetchLiveWeather() {
    const locationText = document.getElementById("weatherLocation");
    if (!navigator.geolocation) {
        if (locationText) locationText.innerText = "Geolocation not supported. Using default.";
        fallbackWeather(28.61, 77.20);
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude.toFixed(2);
            const lon = position.coords.longitude.toFixed(2);
            if (locationText) locationText.innerText = `Connected to Station: Lat ${lat}, Lon ${lon}`;
            getWeatherData(lat, lon);
        },
        () => {
            if (locationText) locationText.innerText = "Location access denied. Using default baseline.";
            fallbackWeather(28.61, 77.20); 
        },
        { timeout: 5000 }
    );
}

function getWeatherData(lat, lon) {
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`;

    fetch(weatherUrl)
        .then(res => {
            if (!res.ok) throw new Error();
            return res.json();
        })
        .then(data => {
            const current = data.current;
            const tDisp = document.getElementById("currentTempDisplay");
            const hDisp = document.getElementById("currentHumDisplay");
            const wDisp = document.getElementById("currentWindDisplay");
            
            if (tDisp) tDisp.innerText = `${Math.round(current.temperature_2m)}°C`;
            if (hDisp) hDisp.innerText = `${current.relative_humidity_2m}%`;
            if (wDisp) wDisp.innerText = `${Math.round(current.wind_speed_10m)} km/h`;
        })
        .catch(() => {
            setWeatherError("Error");
        });
}

function fallbackWeather(lat, lon) {
    getWeatherData(lat, lon);
}

function setWeatherError(msg) {
    const tDisp = document.getElementById("currentTempDisplay");
    const hDisp = document.getElementById("currentHumDisplay");
    const wDisp = document.getElementById("currentWindDisplay");
    if (tDisp) tDisp.innerText = msg;
    if (hDisp) hDisp.innerText = msg;
    if (wDisp) wDisp.innerText = msg;
}

document.addEventListener("DOMContentLoaded", () => {
    fetchLiveWeather();
    window.scrollTo(0, 0);
});

if (signInForm) {
    signInForm.addEventListener("submit", (e) => {
        e.preventDefault();
        signInError.classList.add("hidden");
        
        const loginPayload = {
            email: document.getElementById("loginEmail").value,
            password: document.getElementById("loginPassword").value
        };

        fetch("/signin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(loginPayload)
        })
        .then(res => res.json().then(data => { if (!res.ok) throw new Error(data.message); return data; }))
        .then(responseData => {
            if (responseData.status === "success") {
                authModal.classList.add("hidden");
                const headerInner = document.querySelector(".header-inner");
                
                headerInner.innerHTML = `
                    <div class="header-text">
                        <h1>Bike Sharing Demand Prediction Engine</h1>
                        <p>Live Machine Learning Inference Platform & Real-Time Parameter Analysis</p>
                    </div>
                    <div class="user-profile-block" style="text-align: right; display: flex; flex-direction: column; gap: 8px; align-items: flex-end;">
                        <span style="color: #10b981; font-weight: 600; font-size: 0.95rem;">👋 Hello, ${responseData.user_name}</span>
                        <button type="button" id="logoutBtn" class="auth-nav-btn" style="border-color: #ef4444; color: #f87171; padding: 6px 14px; font-size: 0.8rem;">Log Out</button>
                    </div>
                `;
                
                document.getElementById("logoutBtn").addEventListener("click", () => {
                    window.location.reload();
                });

                alert(`Welcome back, ${responseData.user_name}!`);
            }
        })
        .catch(err => {
            signInError.innerText = err.message;
            signInError.classList.remove("hidden");
        });
    });
}

const predictBtn = document.getElementById("predictBtn");
if (predictBtn) {
    predictBtn.addEventListener("click", () => {
        const predictionResult = document.getElementById("predictionResult");
        predictionResult.innerText = "Calculating...";

        const featuresPayload = {
            temp: document.getElementById("temp").value,
            hum: document.getElementById("hum").value,
            windspeed: document.getElementById("windspeed").value,
            season: document.getElementById("season").value,
            weathersit: document.getElementById("weathersit").value,
            mnth: document.getElementById("mnth").value,
            workingday: document.getElementById("workingday").value
        };

        fetch("/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(featuresPayload)
        })
        .then(res => res.json())
        .then(data => {
            if (data.predicted_demand !== undefined) {
                predictionResult.innerText = data.predicted_demand.toLocaleString();
            } else {
                predictionResult.innerText = "Error";
            }
        })
        .catch(() => { predictionResult.innerText = "Error"; });
    });
}