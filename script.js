// --- Element Selectors ---
const searchForm = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const weatherInfoBox = document.getElementById('weather-info-box');
const errorMessage = document.getElementById('error-message');

// --- API and Image URLs ---
const API_KEY = "290996f30889e930c948b513f2590bb9"; // IMPORTANT: Add your API key here
const API_URL = "https://api.openweathermap.org/data/2.5/weather";

const HOT_URL = "https://images.unsplash.com/photo-1594315590298-329f49c8dcb9?q=80&w=1974&auto=format&fit=crop";
const COLD_URL = "https://images.unsplash.com/photo-1641672222794-536ad524a929?q=80&w=1935&auto=format&fit=crop";
const RAIN_URL = "https://images.unsplash.com/photo-1635823288719-93f2c8ac7f3f?q=80&w=2127&auto=format&fit=crop";

// --- Functions ---

/**
 * Fetches weather data for a given city.
 * @param {string} city - The name of the city.
 * @returns {Promise<object>} - A promise that resolves to the formatted weather data.
 */
const getWeatherInfo = async (city) => {
    try {
        const response = await fetch(`${API_URL}?q=${city}&appid=${API_KEY}&units=metric`);
        const data = await response.json();

        if (data.cod !== 200) {
            throw new Error(data.message || "City not found");
        }

        return {
            city: data.name,
            temperature: data.main.temp,
            tempMin: data.main.temp_min,
            tempMax: data.main.temp_max,
            humidity: data.main.humidity,
            feelsLike: data.main.feels_like,
            weather: data.weather[0].description,
        };
    } catch (err) {
        throw err; // Re-throw the error to be caught by the caller
    }
};

/**
 * Updates the UI with the provided weather information.
 * @param {object} info - The weather data object.
 */
const updateUI = (info) => {
    // Determine the correct image and icon
    const imageUrl = info.humidity > 80 ? RAIN_URL : info.temperature > 15 ? HOT_URL : COLD_URL;
    const weatherIcon = info.humidity > 80 ? '⛈️' : info.temperature > 15 ? '☀️' : '❄️';

    // Create the HTML for the card
    const cardHTML = `
        <div class="card">
            <div class="card-media" style="background-image: url('${imageUrl}')"></div>
            <div class="card-content">
                <h5>${info.city} ${weatherIcon}</h5>
                <p>Temperature = ${info.temperature}&deg;C</p>
                <p>Feels like = ${info.feelsLike}&deg;C</p>
                <p>Humidity = ${info.humidity}</p>
                <p>Min Temperature = ${info.tempMin}&deg;C</p>
                <p>Max Temperature = ${info.tempMax}&deg;C</p>
                <p>The weather can be described as <i>${info.weather}</i>.</p>
            </div>
        </div>
    `;

    // Update the DOM
    weatherInfoBox.innerHTML = cardHTML;
};

// --- Event Listener ---
searchForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const city = cityInput.value;

    if (city) {
        try {
            errorMessage.textContent = ""; // Clear previous errors
            const newInfo = await getWeatherInfo(city);
            updateUI(newInfo);
            cityInput.value = ""; // Clear the input field
        } catch (err) {
            weatherInfoBox.innerHTML = ""; // Clear the info box on error
            errorMessage.textContent = `Error: ${err.message}. Please try again.`;
        }
    }
});

// --- Initial Load ---
// Load default weather data for Delhi when the page loads
(async () => {
    try {
        const initialInfo = await getWeatherInfo("Delhi");
        updateUI(initialInfo);
    } catch (err) {
        errorMessage.textContent = `Could not load initial data: ${err.message}`;
    }
})();