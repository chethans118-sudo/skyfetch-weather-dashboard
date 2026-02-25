const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherDisplay = document.getElementById("weatherDisplay");

function showLoading() {
    weatherDisplay.innerHTML = `
        <div class="loading">
            <div class="spinner"></div>
            <p>Fetching weather data...</p>
        </div>
    `;
}

function showError(message) {
    weatherDisplay.innerHTML = `
        <div class="error">
            <p>${message}</p>
        </div>
    `;
}

function showWeather(data) {
    weatherDisplay.innerHTML = `
        <h2>${data.name}, ${data.sys.country}</h2>
        <p><strong>Temperature:</strong> ${data.main.temp}°C</p>
        <p><strong>Feels Like:</strong> ${data.main.feels_like}°C</p>
        <p><strong>Weather:</strong> ${data.weather[0].description}</p>
        <p><strong>Humidity:</strong> ${data.main.humidity}%</p>
        <p><strong>Wind Speed:</strong> ${data.wind.speed} m/s</p>
    `;
}

async function getWeather(city) {
    const apiKey = "6858afcf3d8834f7ba82e983f7fbd60a";
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    try {
        searchBtn.disabled = true;
        showLoading();

        const response = await axios.get(url);
        const data = response.data;

        showWeather(data);
    } catch (error) {
        if (error.response && error.response.status === 404) {
            showError("City not found. Please enter a valid city name.");
        } else {
            showError("Something went wrong. Please try again.");
        }
    } finally {
        searchBtn.disabled = false;
    }
}

searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();

    if (city === "") {
        showError("Please enter a city name.");
        return;
    }

    getWeather(city);
    cityInput.value = "";
});

cityInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        searchBtn.click();
    }
});