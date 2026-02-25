// WeatherApp Constructor
function WeatherApp() {
  this.searchInput = document.getElementById('search-input');
  this.searchBtn = document.getElementById('search-btn');
  this.weatherContainer = document.getElementById('weather-container');
  this.forecastContainer = document.getElementById('forecast-container');

  // Part 4 additions
  this.recentButtonsContainer = document.getElementById('recent-buttons');
  this.clearHistoryBtn = document.getElementById('clear-history');
  this.recentSearches = [];
}

// Initialize App
WeatherApp.prototype.init = function() {
  this.searchBtn.addEventListener('click', () => this.handleSearch());
  this.searchInput.addEventListener('keypress', e => {
    if (e.key === 'Enter') this.handleSearch();
  });
  this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

  this.loadRecentSearches();
  this.loadLastCity();
  this.showWelcome();
};

// Show Welcome Message
WeatherApp.prototype.showWelcome = function() {
  this.weatherContainer.innerHTML = `<p>Welcome! Search a city to see its weather.</p>`;
  this.forecastContainer.innerHTML = '';
};

// Handle Search
WeatherApp.prototype.handleSearch = function() {
  const city = this.searchInput.value.trim();
  if (city) this.getWeather(city);
};

// Fetch Weather
WeatherApp.prototype.getWeather = async function(city) {
  const apiKey = '6858afcf3d8834f7ba82e983f7fbd60a'; // Replace with your OpenWeatherMap API key
  try {
    this.showLoading();
    const current = fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`);
    const forecast = fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`);
    const [currentRes, forecastRes] = await Promise.all([current, forecast]);
    const currentData = await currentRes.json();
    const forecastData = await forecastRes.json();
    this.displayWeather(currentData);
    this.processForecastData(forecastData);
    this.saveRecentSearch(city);
  } catch (err) {
    this.showError(err);
  }
};

// Display Current Weather
WeatherApp.prototype.displayWeather = function(data) {
  this.weatherContainer.innerHTML = `
    <h2>${data.name}, ${data.sys.country}</h2>
    <p>${data.weather[0].description}</p>
    <p>Temperature: ${data.main.temp} °C</p>
    <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}.png" alt="weather icon">
  `;
};

// Process Forecast Data
WeatherApp.prototype.processForecastData = function(data) {
  const daily = data.list.filter(item => item.dt_txt.includes('12:00:00'));
  this.displayForecast(daily);
};

// Display Forecast
WeatherApp.prototype.displayForecast = function(daily) {
  this.forecastContainer.innerHTML = '';
  daily.forEach(item => {
    const date = new Date(item.dt_txt);
    const card = document.createElement('div');
    card.classList.add('forecast-card');
    card.innerHTML = `
      <h4>${date.toLocaleDateString('en-US', { weekday: 'short' })}</h4>
      <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png" alt="icon">
      <p>${item.main.temp} °C</p>
      <p>${item.weather[0].description}</p>
    `;
    this.forecastContainer.appendChild(card);
  });
};

// Show Loading
WeatherApp.prototype.showLoading = function() {
  this.weatherContainer.innerHTML = `<p>Loading...</p>`;
  this.forecastContainer.innerHTML = '';
};

// Show Error
WeatherApp.prototype.showError = function(err) {
  this.weatherContainer.innerHTML = `<p>Error fetching weather. Try again.</p>`;
  this.forecastContainer.innerHTML = '';
};

// --- Part 4 localStorage Methods ---

WeatherApp.prototype.loadRecentSearches = function() {
  const stored = localStorage.getItem('recentSearches');
  if (stored) this.recentSearches = JSON.parse(stored);
  this.displayRecentSearches();
};

WeatherApp.prototype.saveRecentSearch = function(city) {
  city = city
    .toLowerCase()
    .split(' ')
    .map(word => word[0].toUpperCase() + word.slice(1))
    .join(' ');

  this.recentSearches = this.recentSearches.filter(c => c !== city);
  this.recentSearches.unshift(city);
  if (this.recentSearches.length > 5) this.recentSearches.pop();

  localStorage.setItem('recentSearches', JSON.stringify(this.recentSearches));
  localStorage.setItem('lastCity', city);
  this.displayRecentSearches();
};

WeatherApp.prototype.displayRecentSearches = function() {
  this.recentButtonsContainer.innerHTML = '';
  this.recentSearches.forEach(city => {
    const btn = document.createElement('button');
    btn.textContent = city;
    btn.addEventListener('click', () => this.getWeather(city));
    this.recentButtonsContainer.appendChild(btn);
  });
};

WeatherApp.prototype.loadLastCity = function() {
  const last = localStorage.getItem('lastCity');
  if (last) this.getWeather(last);
};

WeatherApp.prototype.clearHistory = function() {
  localStorage.removeItem('recentSearches');
  localStorage.removeItem('lastCity');
  this.recentSearches = [];
  this.displayRecentSearches();
};

// --- Initialize App ---
const app = new WeatherApp();
app.init();