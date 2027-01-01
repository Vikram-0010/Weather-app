
let inpcity = document.querySelector("#cityInput");
let searchbtn = document.querySelector("#searchBtn");

let cityname = document.querySelector("#cityName");
let temperature = document.querySelector("#temperature");
let description = document.querySelector("#description");
let humidity = document.querySelector("#humidity");
let wind = document.querySelector("#wind");
let visibility = document.querySelector("#visibility");
let errorMessage = document.querySelector("#errorMessage");


// API 1: Get city coordinates
async function getCityDetails(city) {

    try {

        let url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en`;

        let response = await fetch(url);

        if (!response.ok) {
            throw new Error("Geocoding API request failed!");
        }

        let data = await response.json();

        if (!data.results || data.results.length === 0) {
            throw new Error("City not found!");
        }

        let latitude = data.results[0].latitude;
        let longitude = data.results[0].longitude;

        cityname.textContent = data.results[0].name;

        // Call second API
        await getWeatherDetails(latitude, longitude);

    }
    catch (error) {
        errorMessage.textContent = error.message;
        console.log("Error:", error.message);
    }
}


// API 2: Get weather information
async function getWeatherDetails(latitude, longitude) {

    try {

        let weatherURL = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=visibility&timezone=auto&forecast_days=1`;

        let response = await fetch(weatherURL);

        if (!response.ok) {
            throw new Error("Weather API request failed!");
        }

        let data = await response.json();

        let current = data.current;

        // Extract current weather information
        let temp = current.temperature_2m;
        let hum = current.relative_humidity_2m;
        let feelsLike = current.apparent_temperature;
        let windSpeed = current.wind_speed_10m;
        let weatherCode = current.weather_code;

        // Find visibility for the current hour
        let currentHour = current.time.slice(0, 13);

        let index = data.hourly.time.findIndex(
            time => time.slice(0, 13) === currentHour
        );

        if (index === -1) {
            throw new Error("Visibility data unavailable");
        }

        let visibilityInKm = data.hourly.visibility[index] / 1000;

        // Display weather information
        temperature.textContent = `${temp} °C`;
        humidity.textContent = `${hum}%`;
        wind.textContent = `${windSpeed} km/h`;
        visibility.textContent = `${visibilityInKm.toFixed(1)} km`;

        description.textContent = getWeatherDescription(weatherCode);

        console.log("Feels like:", feelsLike);
        console.log("Weather data:", data);

    }
    catch (error) {
        errorMessage.textContent = error.message;
        console.log("Error:", error.message);
    }

    errorMessage.textContent = "";
}


// Convert weather codes into descriptions
function getWeatherDescription(weatherCode) {

    switch (weatherCode) {

        case 0:
            return "Clear Sky";

        case 1:
            return "Mainly Clear";

        case 2:
            return "Partly Cloudy";

        case 3:
            return "Overcast";

        case 45:
        case 48:
            return "Foggy";

        case 51:
        case 53:
        case 55:
        case 61:
        case 63:
        case 65:
            return "Rainy";

        case 71:
        case 73:
        case 75:
            return "Snowy";

        case 95:
            return "Thunderstorm";

        default:
            return "Unknown";
    }
}


// Search button event
searchbtn.addEventListener("click", function () {

    let city = inpcity.value.trim();

    if (city === "") {
        errorMessage.textContent = "Please enter a city name";
        return;
    }

    errorMessage.textContent = "Loading weather...";
    getCityDetails(city);

});
