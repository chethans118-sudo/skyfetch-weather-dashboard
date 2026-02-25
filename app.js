// Replace with your OpenWeatherMap API key
const API_KEY = "6858afcf3d8834f7ba82e983f7fbd60a";

// WeatherApp Constructor
function WeatherApp() {
    this.cityInput = document.getElementById("cityInput");
    this.searchBtn = document.getElementById("searchBtn");
    this.weatherDisplay = document.getElementById("weatherDisplay");
    this.forecastDisplay = document.getElementById("forecastDisplay");
    this.loading = document.getElementById("loading");
    this.error = document.getElementById("error");
}

// Init method
WeatherApp.prototype.init = function() {
    this.searchBtn.addEventListener("click", this.handleSearch.bind(this));
    this.showWelcome();
}

// Show welcome message
WeatherApp.prototype.showWelcome = function() {
    this.weatherDisplay.innerHTML = `<h2>Welcome to SkyFetch Weather Dashboard!</h2>`;
    this.forecastDisplay.innerHTML = "";
}

// Show loading spinner
WeatherApp.prototype.showLoading = function() {
    this.loading.style.display = "block";
    this.error.style.display = "none";
}

// Hide loading spinner
WeatherApp.prototype.hideLoading = function() {
    this.loading.style.display = "none";
}

// Show error
WeatherApp.prototype.showError = function(message) {
    this.error.style.display = "block";
    this.error.textContent = message;
    this.weatherDisplay.innerHTML = "";
    this.forecastDisplay.innerHTML = "";
}

// Handle search
WeatherApp.prototype.handleSearch = function() {
    const city = this.cityInput.value.trim();
    if (!city) return;
    this.getWeather(city);
}

// Fetch current weather & forecast
WeatherApp.prototype.getWeather = async function(city) {
    this.showLoading();
    try {
        const currentWeatherURL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;
        const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`;

        const [weatherRes, forecastRes] = await Promise.all([
            axios.get(currentWeatherURL),
            axios.get(forecastURL)
        ]);

        this.displayWeather(weatherRes.data);
        const processedForecast = this.processForecastData(forecastRes.data.list);
        this.displayForecast(processedForecast);

    } catch (err) {
        this.showError("City not found. Try again!");
    } finally {
        this.hideLoading();
    }
}

// Display current weather
WeatherApp.prototype.displayWeather = function(data) {
    this.weatherDisplay.innerHTML = `
        <h2>${data.name}, ${data.sys.country}</h2>
        <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png" alt="${data.weather[0].description}">
        <p>${data.weather[0].description}</p>
        <p>Temp: ${data.main.temp}°C</p>
        <p>Humidity: ${data.main.humidity}%</p>
    `;
}

// Process forecast data to get one per day (noon)
WeatherApp.prototype.processForecastData = function(list) {
    const daily = list.filter(item => item.dt_txt.includes("12:00:00"));
    return daily.slice(0, 5); // Only 5 days
}

// Display forecast cards
WeatherApp.prototype.displayForecast = function(forecast) {
    this.forecastDisplay.innerHTML = "";
    forecast.forEach(day => {
        const date = new Date(day.dt_txt);
        const dayName = date.toLocaleDateString("en-US", { weekday: "short" });

        const card = document.createElement("div");
        card.className = "forecast-card";
        card.innerHTML = `
            <h3>${dayName}</h3>
            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png" alt="${day.weather[0].description}">
            <p>${day.weather[0].description}</p>
            <p>Temp: ${day.main.temp}°C</p>
        `;
        this.forecastDisplay.appendChild(card);
    });
}

// Create instance
const app = new WeatherApp();
app.init();