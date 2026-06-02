document.addEventListener("DOMContentLoaded", function() {
    
    // Select elements representing the actual real-world conditions
    const currentTempDisplay = document.getElementById("currentTempDisplay");
    const currentHumDisplay = document.getElementById("currentHumDisplay");
    const currentWindDisplay = document.getElementById("currentWindDisplay");
    const locationSubheading = document.getElementById("weatherLocation");

    /**
     * Fetches current meteorological data from public open API endpoints
     */
    function fetchLiveAtmosphericConditions(lat = 38.9072, lon = -77.0369, locationLabel = "Washington, D.C. (Dataset Hub)") {
        locationSubheading.innerText = `Connecting to telemetry feed for ${locationLabel}...`;
        
        const apiEndpoint = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&wind_speed_unit=kmh`;

        fetch(apiEndpoint)
            .then(response => {
                if (!response.ok) throw new Error("Network status response failure.");
                return response.json();
            })
            .then(data => {
                if (data && data.current) {
                    // Inject true live measurements right into cards
                    currentTempDisplay.innerText = Math.round(data.current.temperature_2m) + "°C";
                    currentHumDisplay.innerText = Math.round(data.current.relative_humidity_2m) + "%";
                    currentWindDisplay.innerText = Math.round(data.current.wind_speed_10m) + " km/h";
                    locationSubheading.innerText = `Station Feed Active: ${locationLabel}`;
                }
            })
            .catch(error => {
                console.error("Critical telemetry download error:", error);
                currentTempDisplay.innerText = "--";
                currentHumDisplay.innerText = "--";
                currentWindDisplay.innerText = "--";
                locationSubheading.innerText = "External weather service offline.";
            });
    }

    // Determine target coordinate geometry based on client device browser capabilities
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                // User approved location access
                fetchLiveAtmosphericConditions(position.coords.latitude, position.coords.longitude, "Local Device Proximity");
            },
            () => {
                // Fallback option if user declines location access
                fetchLiveAtmosphericConditions();
            }
        );
    } else {
        // Fallback option if browser doesn't support geolocation
        fetchLiveAtmosphericConditions();
    }

    // --- ML Inference Pipeline Execution Handlers ---
    const predictBtn = document.getElementById("predictBtn");
    const resultDisplay = document.getElementById("predictionResult");

    predictBtn.addEventListener("click", function() {
        const payload = {
            temp: parseFloat(document.getElementById("temp").value),
            hum: parseFloat(document.getElementById("hum").value),
            windspeed: parseFloat(document.getElementById("windspeed").value),
            season: parseInt(document.getElementById("season").value),
            weathersit: parseInt(document.getElementById("weathersit").value),
            mnth: parseInt(document.getElementById("mnth").value),
            workingday: parseInt(document.getElementById("workingday").value)
        };

        resultDisplay.innerText = "...";

        fetch("/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        })
        .then(res => res.json())
        .then(resData => {
            if (resData.predicted_demand !== undefined) {
                resultDisplay.innerText = resData.predicted_demand.toLocaleString();
            } else {
                resultDisplay.innerText = "Error";
            }
        })
        .catch(err => {
            console.error(err);
            resultDisplay.innerText = "Error";
        });
    });
});