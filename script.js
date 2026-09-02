const locationButton = document.getElementById("locationButton");

const locationText = document.getElementById("location");
const temperatureText = document.getElementById("temperature");
const conditionText = document.getElementById("condition");
const feelsLikeText = document.getElementById("feelsLike");
const windText = document.getElementById("wind");
const rainRecommendationText =
    document.getElementById("rainRecommendation");
const rainDetailsText =
    document.getElementById("rainDetails");
const outdoorRecommendationText =
    document.getElementById("outdoorRecommendation");
const outdoorDetailsText =
    document.getElementById("outdoorDetails");
const nextHourTemperatureText =
    document.getElementById("nextHourTemperature");
const nextHourConditionText =
    document.getElementById("nextHourCondition");
const nextHourRainText =
    document.getElementById("nextHourRain");

locationButton.addEventListener("click", function () {

    locationText.textContent = "Getting your location...";

    if (!navigator.geolocation) {

        locationText.textContent =
            "Geolocation is not supported by this browser.";

        return;
    }


    navigator.geolocation.getCurrentPosition(

        async function (position) {

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

           locationText.textContent = "Finding your area...";

            try {

                const locationName =
                    await getLocationName(latitude, longitude);

                locationText.textContent =
                    `📍 ${locationName}`;

                await getWeather(latitude, longitude);

            } catch (error) {

                console.error(error);

                locationText.textContent =
                    "Unable to retrieve location.";
            }
        },


        function (error) {

            console.error("Location error:", error);

            locationText.textContent =
                "Unable to get your location.";
        }
    );
});


async function getWeather(latitude, longitude) {

    const url =
        `https://api.open-meteo.com/v1/forecast` +
        `?latitude=${latitude}` +
        `&longitude=${longitude}` +
        `&current=temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m` +
        '&hourly=precipitation_probability,uv_index,temperature_2m,weather_code' +
        `&temperature_unit=fahrenheit` +
        `&wind_speed_unit=mph` +
        `&timezone=auto`;


    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Weather API request failed.");
    }


    const data = await response.json();

    console.log("Weather data:", data);


    displayWeather(data);
}


function displayWeather(data) {

    const current = data.current;
    const hourly = data.hourly;


    // Current temperature

    temperatureText.textContent =
        `${Math.round(current.temperature_2m)}°F`;


    // Feels-like temperature

    feelsLikeText.textContent =
        `${Math.round(current.apparent_temperature)}°F`;


    // Wind

    windText.textContent =
        `Wind: ${Math.round(current.wind_speed_10m)} mph`;


    // Weather condition

    conditionText.textContent =
        getWeatherDescription(current.weather_code);

        // Next hour forecast

    const nextHourTemperature =
        hourly.temperature_2m[1];

    const nextHourRainChance =
        hourly.precipitation_probability[1];

    const nextHourWeatherCode =
        hourly.weather_code[1];

    nextHourTemperatureText.textContent =
        `${Math.round(nextHourTemperature)}°F`;

    nextHourConditionText.textContent =
        getWeatherDescription(nextHourWeatherCode);

    nextHourRainText.textContent =
        `Rain chance: ${nextHourRainChance}%`;
    // Show rain information

    displayRainRecommendation(data);


    // Show outdoor recommendation

    displayOutdoorRecommendation(data);
}


function getWeatherDescription(code) {

    if (code === 0) {
        return "Clear sky";
    }

    if (code === 1 || code === 2) {
        return "Partly cloudy";
    }

    if (code === 3) {
        return "Overcast";
    }

    if (code >= 51 && code <= 67) {
        return "Rain";
    }

    if (code >= 71 && code <= 77) {
        return "Snow";
    }

    if (code >= 80 && code <= 82) {
        return "Rain showers";
    }

    if (code >= 95) {
        return "Thunderstorm";
    }

    return "Unknown conditions";
}


function displayRainRecommendation(data) {

    const probabilities =
        data.hourly.precipitation_probability;


    const nextHours =
        probabilities.slice(0, 4);


    const maximumRainChance =
        Math.max(...nextHours);


    rainDetailsText.textContent =
        `Highest rain chance in the next 4 hours: ${maximumRainChance}%`;


    if (maximumRainChance >= 40) {

        rainRecommendationText.textContent =
            "☂️ Bring an umbrella";

    } else {

        rainRecommendationText.textContent =
            "👍 No umbrella needed";
    }
}


function displayOutdoorRecommendation(data) {

    const current = data.current;

    const feelsLike =
        current.apparent_temperature;

    const windSpeed =
        current.wind_speed_10m;

    const rainChance =
        Math.max(
            ...data.hourly.precipitation_probability.slice(0, 4)
        );

    const uvIndex =
        Math.max(
            ...data.hourly.uv_index.slice(0, 4)
        );


    // Display conditions

    outdoorDetailsText.textContent =
        `Feels like ${Math.round(feelsLike)}°F • ` +
        `Rain chance ${rainChance}% • ` +
        `Wind ${Math.round(windSpeed)} mph • ` +
        `UV index ${uvIndex.toFixed(1)}`;


    // Decide whether it is a good time to go outside

    const comfortableTemperature =
        feelsLike >= 50 &&
        feelsLike <= 85;

    const lowRainChance =
        rainChance < 40;

    const manageableWind =
        windSpeed < 20;

    const manageableUV =
        uvIndex < 8;


    if (
        comfortableTemperature &&
        lowRainChance &&
        manageableWind &&
        manageableUV
    ) {

        outdoorRecommendationText.textContent =
            "👍 Good time to go outside";

    } else {

        outdoorRecommendationText.textContent =
            "⚠️ Consider the weather before going out";
    }
}

async function getLocationName(latitude, longitude) {

    const url =
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Location lookup failed.");
    }

    const data = await response.json();

    const address = data.address;

    return (
        address.city ||
        address.town ||
        address.village ||
        address.suburb ||
        "Your Location"
    );
}