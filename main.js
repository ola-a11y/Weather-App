// --- Define Core Elements ---
const bodyElement = document.body;
let searchinp = document.querySelector('.search input');
let searchBtn = document.querySelector('.search .search-btn'); 
let micBtn = document.querySelector('.search .mic-btn'); 
let langBtn = document.querySelector('.search .lang-btn'); 
let name = document.querySelector('.name');
let temp = document.querySelector('.temp');
let Humidity = document.querySelector('.Humidity');
let Wind = document.querySelector('.Wind');
let weatherIcon = document.querySelector('.weather-icon');

// WARNING: Exposing your API key in client-side code is a security risk.
// See explanation above.
const apiKey = 'e2701235007e6f089b66e2239abb6b9f';

const weatherIcons = { 
    "Clouds": "./assets/cloudy (1).png", 
    "Clear": "./assets/sun.png", 
    "Rain": "./assets/rainy-day.png",
    "Drizzle": "./assets/rainy-day.png", 
    "Thunderstorm": "./assets/storm.png", 
    "Mist": "./assets/cloudy.png",
    "Snow": "./assets/snow.png"
};

// --- Voice Recognition Code (Important Edits) ---
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition; 
let currentLang = 'ar-EG'; // Default language

if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false; 
    recognition.lang = currentLang; 
    
    // --- ⬇️ 4. Add click event for language button ⬇️ ---
    langBtn.addEventListener('click', () => {
        // Toggle language
        if (currentLang === 'ar-EG') {
            currentLang = 'en-US';
            langBtn.textContent = 'EN';
        } else {
            currentLang = 'ar-EG';
            langBtn.textContent = 'AR';
        }
        
        // Update the recognition object's language
        recognition.lang = currentLang;
        console.log(`Speech language changed to: ${currentLang}`);
    });

    // --- (Rest of mic code as is) ---
    micBtn.addEventListener('click', () => {
        try {
            // Before starting, ensure recognition uses the latest language
            recognition.lang = currentLang; 
            recognition.start(); 
        } catch(error) {
            console.error("Error starting voice recognition:", error);
        }
    });

    recognition.onstart = () => { 
        micBtn.classList.add('is-recording'); 
    };
    recognition.onerror = (event) => { 
        console.error(event.error); 
        micBtn.classList.remove('is-recording'); 
    };
    recognition.onend = () => {
        micBtn.classList.remove('is-recording'); 
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript; 
        searchinp.value = transcript; 
        
        setTimeout(() => {
            performSearch();
        }, 300); 
    };
} else {
    console.log("Browser does not support Speech Recognition.");
    micBtn.style.display = 'none'; 
    // ⬇️ 5. Also hide lang button if feature is not supported
    langBtn.style.display = 'none'; 
}
// --- End of Voice Code ---


// --- ⬇️ 6. (Edit) Get Coordinates Function ⬇️ ---
async function getCoordinates(city) {
    let correctedCity = city.trim();

    // Apply (h/t) rule only if current language is Arabic
    if (currentLang === 'ar-EG') {
        correctedCity = correctedCity.replace(/ه$/, 'ة');
    }
    
    // Now the API will handle "Cairo" (if EN) and "القاهرة" (if AR)
    const geocodeUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${correctedCity}&limit=1&appid=${apiKey}`;
    
    try {
        const response = await fetch(geocodeUrl);
        const data = await response.json();
        
        if (data && data.length > 0) {
            const location = data[0];
            return {
                lat: location.lat,
                lon: location.lon,
                name: location.name 
            };
        } else {
            // Fallback search (useful if h/t rule broke an English word)
            // Or if the API understands the colloquial spelling
            return await fallbackSearch(city.trim());
        }
    } catch (error) {
        console.error("Error fetching coordinates:", error);
        return null;
    }
}

// Fallback search function (as is)
async function fallbackSearch(originalCity) {
    const geocodeUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${originalCity}&limit=1&appid=${apiKey}`;
    try {
        const response = await fetch(geocodeUrl);
        const data = await response.json();
        if (data && data.length > 0) {
            const location = data[0];
            return { lat: location.lat, lon: location.lon, name: location.name };
        } else {
            return null; // Final failure
        }
    } catch (error) {
        return null;
    }
}

// --- Get Weather Function (as is) ---
async function checkWeather(lat, lon, officialName) {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    try {
        const response = await fetch(url);
        const data = await response.json();
        if (data.cod === 200) {
            temp.innerHTML = `${Math.round(data.main.temp)}°C`;
            name.innerHTML = officialName; 
            Humidity.innerHTML = data.main.humidity + "%";
            Wind.innerHTML = data.wind.speed + "Km/h";
            const weatherCondition = data.weather[0].main;
            weatherIcon.src = weatherIcons[weatherCondition] || "./assets/cloudy.png";
            document.querySelector(".landing").style.display = "flex";
            document.querySelector(".details").style.display = "flex";
        } else {
            alert("Could not fetch weather data.");
        }
    } catch (error) {
        console.error("Error fetching weather data:", error);
    }
}

// --- Main Search Function (as is) ---
async function performSearch() {
    const cityFromInput = searchinp.value.trim();
    if (cityFromInput === "") {
        alert("Please enter a city name");
        return;
    }
    const locationData = await getCoordinates(cityFromInput);
    if (locationData) {
        checkWeather(locationData.lat, locationData.lon, locationData.name);
    } else {
        alert("City not found!");
    }
}

// --- Search Event Listeners (as is) ---
searchBtn.addEventListener('click', performSearch);
searchinp.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        performSearch();
    }
});